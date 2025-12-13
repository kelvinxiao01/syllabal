import os
import logging
import time
import re
import asyncio
from typing import Dict, List, Set
from dataclasses import dataclass, field
from dotenv import load_dotenv
from supabase import create_client, Client
from livekit import agents
from livekit.agents import AgentServer, AgentSession, Agent, cli, AutoSubscribe, llm, inference
from livekit.agents.voice import room_io
from livekit.plugins import anam, deepgram, cartesia, openai, silero, noise_cancellation
from livekit.plugins.turn_detector.multilingual import MultilingualModel
from prompts.prompt_selector import get_prompt_and_language

# Load environment variables
load_dotenv()

# Initialize Supabase client
supabase_url = os.getenv("SUPABASE_URL")
supabase_key = os.getenv("SUPABASE_SK")
supabase: Client = create_client(supabase_url, supabase_key)

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)


@dataclass
class ConversationMetrics:
    """Tracks comprehensive conversation metrics"""

    # Time-based metrics
    session_start_time: float = 0.0
    session_end_time: float = 0.0
    user_speaking_start: float = 0.0
    user_total_speaking_time: float = 0.0
    agent_finish_speaking_time: float = 0.0
    response_times: List[float] = field(default_factory=list)

    # Turn counting
    user_turn_count: int = 0
    agent_turn_count: int = 0

    # Raw transcript data (stored during conversation)
    user_transcripts: List[Dict[str, any]] = field(default_factory=list)  # Stores {text, confidence}

    # Analyzed metrics (computed at end)
    all_user_words: List[str] = field(default_factory=list)
    unique_user_words: Set[str] = field(default_factory=set)
    transcript_confidences: List[float] = field(default_factory=list)
    clarification_count: int = 0
    proper_answer_count: int = 0
    follow_up_question_count: int = 0

    # Language detection tracking
    detected_languages: List[str] = field(default_factory=list)
    current_language: str = "en"  # Default to English

    # Vocabulary tracking
    target_vocabulary_words: List[str] = field(default_factory=list)  # The 5 target words for the lesson
    vocabulary_words_completed: int = 0  # Number of target words successfully used

    def get_total_conversation_time(self) -> float:
        """Returns total conversation time in seconds"""
        if self.session_end_time == 0:
            return time.time() - self.session_start_time
        return self.session_end_time - self.session_start_time

    def get_average_response_time(self) -> float:
        """Returns average user response time in seconds"""
        if not self.response_times:
            return 0.0
        return sum(self.response_times) / len(self.response_times)

    def get_vocabulary_diversity(self) -> float:
        """Returns vocabulary diversity ratio (unique words / total words)"""
        if not self.all_user_words:
            return 0.0
        return len(self.unique_user_words) / len(self.all_user_words)

    def get_average_transcript_confidence(self) -> float:
        """Returns average transcript confidence as proxy for pronunciation accuracy
        Note: This is per-utterance confidence, not per-word"""
        if not self.transcript_confidences:
            return 0.0
        return sum(self.transcript_confidences) / len(self.transcript_confidences)

    def get_grammar_error_rate(self) -> float:
        """Returns estimated grammar error rate based on low confidence scores
        Note: Uses transcript-level confidence as a proxy"""
        if not self.transcript_confidences:
            return 0.0
        # Consider transcripts with confidence < 0.7 as potential errors
        low_confidence_count = sum(1 for conf in self.transcript_confidences if conf < 0.7)
        return low_confidence_count / len(self.transcript_confidences)

    async def analyze_for_clarification(self, text: str, analysis_llm) -> bool:
        """Uses LLM to detect if user is asking for clarification"""
        prompt = f"""Analyze the following user message and determine if they are asking for clarification, repetition, or indicating they didn't understand something.

        User message: "{text}"

        Respond with only "yes" or "no"."""

        try:
            chat_ctx = llm.ChatContext()
            chat_ctx.add_message(role="user", content=prompt)

            stream = analysis_llm.chat(chat_ctx=chat_ctx)
            response = await stream.aclose()

            result = response.choices[0].message.content.strip().lower()
            return result == "yes"
        except Exception as e:
            logger.warning(f"⚠️ LLM clarification analysis failed: {e}, falling back to pattern matching")
            # Fallback to pattern matching if LLM fails
            clarification_patterns = [
                r"what do you mean",
                r"could you (repeat|clarify|explain)",
                r"i don't understand",
                r"can you say that again",
                r"pardon",
                r"sorry,? (what|i didn't)",
                r"come again",
            ]
            text_lower = text.lower()
            return any(re.search(pattern, text_lower) for pattern in clarification_patterns)

    async def analyze_for_proper_answer(self, text: str, analysis_llm) -> bool:
        """Uses LLM to detect if user gave a substantive response"""
        prompt = f"""Analyze the following user message and determine if it is a substantive, meaningful response or just a filler response (like "yes", "no", "um", "okay", etc.).

        User message: "{text}"

        Respond with only "yes" if it's substantive, or "no" if it's just filler."""

        try:
            chat_ctx = llm.ChatContext()
            chat_ctx.add_message(role="user", content=prompt)

            stream = analysis_llm.chat(chat_ctx=chat_ctx)
            response = await stream.aclose()

            result = response.choices[0].message.content.strip().lower()
            return result == "yes"
        except Exception as e:
            logger.warning(f"⚠️ LLM proper answer analysis failed: {e}, falling back to heuristic")
            # Fallback to heuristic if LLM fails
            text_clean = text.strip().lower()
            if len(text_clean.split()) < 3:
                filler_words = {"yes", "no", "yeah", "nah", "ok", "okay", "um", "uh", "hmm"}
                return text_clean not in filler_words
            return True

    async def analyze_for_follow_up(self, text: str, analysis_llm) -> bool:
        """Uses LLM to detect if user asked a follow-up question"""
        prompt = f"""Analyze the following user message and determine if it contains a question (follow-up question, inquiry, or request for information).

        User message: "{text}"

        Respond with only "yes" if it's a question, or "no" if it's not."""

        try:
            chat_ctx = llm.ChatContext()
            chat_ctx.add_message(role="user", content=prompt)

            stream = analysis_llm.chat(chat_ctx=chat_ctx)
            response = await stream.aclose()

            result = response.choices[0].message.content.strip().lower()
            return result == "yes"
        except Exception as e:
            logger.warning(f"⚠️ LLM follow-up analysis failed: {e}, falling back to heuristic")
            # Fallback to heuristic if LLM fails
            question_words = ["what", "when", "where", "who", "why", "how", "can", "could", "would", "should", "is", "are", "do", "does"]
            text_lower = text.lower()
            has_question_word = any(word in text_lower.split() for word in question_words)
            ends_with_question = "?" in text
            return has_question_word or ends_with_question

    async def analyze_vocabulary_completion(self, analysis_llm) -> int:
        """Uses LLM to analyze the entire transcript and count how many of the 5 target vocabulary words were successfully used"""
        # Build the complete user transcript
        full_transcript = "\n".join([t["text"] for t in self.user_transcripts])

        if not full_transcript.strip():
            logger.info("ℹ️ No user transcript available for vocabulary analysis")
            return 0

        prompt = f"""You are analyzing a language learning conversation transcript to determine vocabulary word mastery.

Here is the complete transcript of what the student said during the conversation:

{full_transcript}

Your task:
1. First, identify what are the 5 target vocabulary words being taught in this lesson (the teacher mentions them in the transcript)
2. Then, analyze how many of these 5 vocabulary words the student successfully used
3. A word counts as "successfully used" if the student:
   - Pronounced it or attempted to say it (even with minor errors)
   - Used it in a sentence or phrase
   - Repeated it after the teacher
   - Demonstrated understanding by using it appropriately

4. Count how many of the 5 target words were successfully completed by the student

IMPORTANT: Your response MUST be a number from 0 to 5 only. Never return a number greater than 5.

Respond with ONLY a single number from 0 to 5, representing how many vocabulary words were successfully completed.

Example responses:
- If the student used all 5 words: 5
- If the student used 3 out of 5 words: 3
- If the student didn't use any words: 0

Your response (just the number):"""

        try:
            chat_ctx = llm.ChatContext()
            chat_ctx.add_message(role="user", content=prompt)

            stream = analysis_llm.chat(chat_ctx=chat_ctx)
            response = await stream.aclose()

            result_text = response.choices[0].message.content.strip()

            # Extract the number from the response
            import re
            numbers = re.findall(r'\d+', result_text)
            if numbers:
                count = int(numbers[0])
                # Ensure it's within valid range (0-5)
                count = max(0, min(5, count))
                logger.info(f"📚 Vocabulary completion analysis: {count}/5 target words successfully used")
                return count
            else:
                logger.warning(f"⚠️ Could not parse vocabulary completion count from LLM response: {result_text}")
                return 0

        except Exception as e:
            logger.error(f"❌ LLM vocabulary completion analysis failed: {e}")
            return 0

    async def analyze_transcript(self, analysis_llm):
        """Analyze the complete transcript at the end of conversation using LLM"""
        logger.info("🔍 Analyzing conversation transcript with LLM...")

        for transcript_data in self.user_transcripts:
            text = transcript_data["text"]
            confidence = transcript_data.get("confidence")

            # Extract words for vocabulary analysis
            words = re.findall(r'\b\w+\b', text.lower())
            self.all_user_words.extend(words)
            self.unique_user_words.update(words)

            # Store confidence if available
            if confidence is not None:
                self.transcript_confidences.append(confidence)

            # Analyze conversation quality using LLM
            if await self.analyze_for_proper_answer(text, analysis_llm):
                self.proper_answer_count += 1

            if await self.analyze_for_follow_up(text, analysis_llm):
                self.follow_up_question_count += 1

            if await self.analyze_for_clarification(text, analysis_llm):
                self.clarification_count += 1

        # Analyze vocabulary word completion across the entire transcript
        self.vocabulary_words_completed = await self.analyze_vocabulary_completion(analysis_llm)

        logger.info(f"✅ Analysis complete: {len(self.user_transcripts)} transcripts processed")

    def print_summary(self):
        """Prints comprehensive metrics summary"""
        logger.info("=" * 80)
        logger.info("📊 CONVERSATION METRICS SUMMARY")
        logger.info("=" * 80)

        logger.info("\n⏱️  TIME METRICS:")
        logger.info(f"  • Total conversation time: {self.get_total_conversation_time():.2f}s")
        logger.info(f"  • User speaking time: {self.user_total_speaking_time:.2f}s")
        logger.info(f"  • Average response time: {self.get_average_response_time():.2f}s")

        logger.info("\n💬 TURN METRICS:")
        logger.info(f"  • User turns: {self.user_turn_count}")
        logger.info(f"  • Agent turns: {self.agent_turn_count}")
        logger.info(f"  • Total turns: {self.user_turn_count + self.agent_turn_count}")

        logger.info("\n📝 LANFGUAGE QUALITY METRICS:")
        logger.info(f"  • Vocabulary diversity: {self.get_vocabulary_diversity():.2%}")
        logger.info(f"  • Unique words used: {len(self.unique_user_words)}")
        logger.info(f"  • Total words spoken: {len(self.all_user_words)}")
        logger.info(f"  • Avg transcript confidence (pronunciation proxy): {self.get_average_transcript_confidence():.2%}")
        logger.info(f"    ℹ️  Note: Per-utterance confidence, not per-word")
        logger.info(f"  • Grammar error rate (estimated): {self.get_grammar_error_rate():.2%}")
        logger.info(f"    ℹ️  Note: Based on low-confidence transcripts (<70%)")

        logger.info("\n🎯 CONVERSATION QUALITY METRICS:")
        logger.info(f"  • Clarifications requested by user: {self.clarification_count}")
        logger.info(f"  • Proper answers given: {self.proper_answer_count}")
        logger.info(f"  • Follow-up questions asked: {self.follow_up_question_count}")

        logger.info("\n📚 VOCABULARY COMPLETION METRICS:")
        logger.info(f"  • Words successfully completed: {self.vocabulary_words_completed}/5")
        completion_percentage = (self.vocabulary_words_completed / 5) * 100
        logger.info(f"  • Completion rate: {completion_percentage:.0f}%")

        logger.info("\n🌐 LANGUAGE METRICS:")
        if self.detected_languages:
            from collections import Counter
            lang_counts = Counter(self.detected_languages)
            logger.info(f"  • Languages detected: {dict(lang_counts)}")
            logger.info(f"  • Current language: {self.current_language}")
        else:
            logger.info(f"  • Language detection: Not available (using default)")

        logger.info("=" * 80)

    def save_to_supabase(self, supabase_client: Client):
        """Save metrics to Supabase database"""
        try:
            data = {
                "total_conversation_time": self.get_total_conversation_time(),
                "user_speaking_time": self.user_total_speaking_time,
                "average_response_time": self.get_average_response_time(),
                "user_turns": self.user_turn_count,
                "agent_turns": self.agent_turn_count,
                "total_turns": self.user_turn_count + self.agent_turn_count,
                "vocabulary_diversity": self.get_vocabulary_diversity(),
                "unique_words": len(self.unique_user_words),
                "total_words": len(self.all_user_words),
                "transcript_confidence": self.get_average_transcript_confidence(),
                "grammar_error_rate": self.get_grammar_error_rate(),
                "clarification_count": self.clarification_count,
                "proper_answer_count": self.proper_answer_count,
                "follow_up_count": self.follow_up_question_count,
                "vocabulary_words_completed": self.vocabulary_words_completed,
                "language": self.current_language,
            }

            logger.info("💾 Saving metrics to Supabase...")
            result = supabase_client.table("syllabal_user_metrics").insert(data).execute()
            logger.info(f"✅ Metrics saved successfully to Supabase: {result.data}")

        except Exception as e:
            logger.error(f"❌ Failed to save metrics to Supabase: {e}")
            import traceback
            logger.error(traceback.format_exc())

def prewarm(proc: agents.JobProcess):
    """Prewarm function to initialize VAD before agent starts"""
    logger.info("🔥 Prewarm: Starting to load VAD model...")
    try:
        proc.userdata["vad"] = silero.VAD.load()
        logger.info("✅ Prewarm: VAD model loaded successfully")
    except Exception as e:
        logger.error(f"❌ Prewarm: Failed to load VAD model: {e}")
        raise


server = AgentServer()
server.setup_fnc = prewarm


@server.rtc_session()
async def my_agent(ctx: agents.JobContext):
    logger.info("=" * 60)
    logger.info("🎬 Agent triggered! New participant detected in room")
    logger.info(f"📍 Room: {ctx.room.name}")
    logger.info("=" * 60)

    # Connect to the room and wait for participant
    await ctx.connect(auto_subscribe=AutoSubscribe.AUDIO_ONLY)
    participant = await ctx.wait_for_participant()

    logger.info(f"👤 Participant connected: {participant.identity}")
    logger.info(f"📋 Participant attributes: {participant.attributes}")

    # Extract session configuration from participant attributes
    language = participant.attributes.get("session.language")
    scenario = participant.attributes.get("session.scenario")

    logger.info(f"🌍 Session config - Language: {language}, Scenario: {scenario}")

    # Get appropriate prompt and language code
    prompt, lang_code = get_prompt_and_language(language, scenario)

    logger.info(f"📝 Using prompt for: {language}/{scenario}")
    logger.info(f"🗣️ STT/TTS language code: {lang_code}")

    # Check API keys
    api_keys_status = {
        "ANAM_API_KEY": "✅" if os.getenv("ANAM_API_KEY") else "❌",
        "DEEPGRAM_API_KEY": "✅" if os.getenv("DEEPGRAM_API_KEY") else "❌",
        "DIGITALOCEAN_GENAI_API_KEY": "✅" if os.getenv("DIGITALOCEAN_GENAI_API_KEY") else "❌",
        "CARTESIA_API_KEY": "✅" if os.getenv("CARTESIA_API_KEY") else "❌",
    }
    logger.info(f"🔑 API Keys status: {api_keys_status}")

    try:
        logger.info("🤖 Creating Agent with instructions...")
        agent = Agent(
            instructions=prompt,
            tools=[],  # No special tools - just conversation
        )
        logger.info("✅ Agent created successfully")

        # Initialize metrics tracker
        metrics = ConversationMetrics()
        metrics.session_start_time = time.time()
        metrics.current_language = language  # Set language from session attributes
        logger.info("📊 Metrics tracking initialized")

        logger.info("🔧 Creating AgentSession with STT, LLM, TTS...")

        # Create LLM instance for both conversation and analysis
        analysis_llm = openai.LLM(
            model=os.getenv("DO_MODEL_ID", "meta-llama/llama-3.3-70b-instruct"),
            api_key=os.getenv("DIGITALOCEAN_GENAI_API_KEY"),
            base_url="https://inference.do-ai.run/v1",
            temperature=0.0,  # Deterministic for analysis
        )

        # Create vocabulary keyterms list based on language and scenario
        vocabulary_keyterms = []
        if language == "french":
            if scenario == "travel":
                vocabulary_keyterms = ["aéroport", "hôtel", "taxi", "valise", "passeport"]
            elif scenario == "family":
                vocabulary_keyterms = ["mère", "père", "frère", "soeur", "fils"]
            elif scenario == "restaurant":
                vocabulary_keyterms = ["table", "menu", "addition", "serveur", "pourboire"]
        elif language == "spanish":
            if scenario == "travel":
                vocabulary_keyterms = ["aeropuerto", "hotel", "taxi", "maleta", "pasaporte"]
            elif scenario == "family":
                vocabulary_keyterms = ["madre", "padre", "hermano", "hermana", "hijo"]
            elif scenario == "restaurant":
                vocabulary_keyterms = ["mesa", "menú", "cuenta", "camarero", "propina"]

        logger.info(f"🎯 Vocabulary keyterms for better recognition: {vocabulary_keyterms}")

        session = AgentSession(
            turn_detection=MultilingualModel(),
            #stt=openai.STT(language="multi"),
            vad=ctx.proc.userdata["vad"],  # Voice Activity Detection (loaded in prewarm)
            stt=deepgram.STT(
                model="nova-3",
                language="multi",  # Auto-detect all languages including en, es, fr
                keyterms=vocabulary_keyterms,  # Boost recognition for lesson vocabulary
            ),
            llm=openai.LLM(
                model=os.getenv("DO_MODEL_ID", "meta-llama/llama-3.3-70b-instruct"),
                api_key=os.getenv("DIGITALOCEAN_GENAI_API_KEY"),
                base_url="https://inference.do-ai.run/v1",
                temperature=0.9,  # More creative and natural for casual chat
            ),
            tts=cartesia.TTS(
                model="sonic-3",
                voice="e3827ec5-697a-4b7c-9704-1a23041bbc51",
                language="en",  # English for prompt compatibility
                speed=float(os.getenv("CARTESIA_TTS_SPEED", "1.0")),
            ),
            # Performance optimizations
            preemptive_generation=True,  # Start generating responses early for lower latency
            # Conversation settings
            allow_interruptions=True,  # Allow natural conversation flow
            min_endpointing_delay=0.8,  # Wait a bit before responding
            max_endpointing_delay=2.0,  # Don't wait too long
        )
        logger.info("✅ AgentSession created successfully")
        logger.info("🎧 Noise cancellation: BVC enabled")
        logger.info("⚡ Preemptive generation: enabled")

        # Event Handlers for Metrics Collection
        @session.on("conversation_item_added")
        def on_conversation_item(event):
            """Collect raw conversation data - no analysis during conversation"""
            item = event.item
            role = item.role
            content = item.text_content

            if role == "user":
                metrics.user_turn_count += 1

                # Store raw transcript data for end-of-conversation analysis
                transcript_data = {
                    "text": content,
                    "confidence": item.transcript_confidence
                }
                metrics.user_transcripts.append(transcript_data)

                if item.transcript_confidence is not None:
                    logger.info(f"📊 Transcript confidence: {item.transcript_confidence:.2%}")

                logger.info(f"💬 User turn #{metrics.user_turn_count}")

            elif role == "assistant":
                metrics.agent_turn_count += 1
                logger.info(f"🤖 Agent turn #{metrics.agent_turn_count}")

        @session.on("user_state_changed")
        def on_user_state_changed(event):
            """Track user speaking time and response timing"""
            if event.new_state == "speaking":
                # User started speaking
                metrics.user_speaking_start = time.time()

                # Calculate response time (time from agent finishing to user starting)
                if metrics.agent_finish_speaking_time > 0:
                    response_time = metrics.user_speaking_start - metrics.agent_finish_speaking_time
                    metrics.response_times.append(response_time)
                    logger.info(f"⏱️  User response time: {response_time:.2f}s")

            elif event.old_state == "speaking":
                # User stopped speaking
                if metrics.user_speaking_start > 0:
                    speaking_duration = time.time() - metrics.user_speaking_start
                    metrics.user_total_speaking_time += speaking_duration
                    logger.info(f"🎤 User spoke for {speaking_duration:.2f}s")

        @session.on("agent_state_changed")
        def on_agent_state_changed(event):
            """Track when agent finishes speaking for response time calculation"""
            if event.old_state == "speaking" and event.new_state != "speaking":
                # Agent finished speaking
                metrics.agent_finish_speaking_time = time.time()

        @session.on("metrics_collected")
        def on_metrics_collected(event):
            """Log built-in LiveKit/Deepgram metrics"""
            # Access STT metrics if available (includes word confidence scores from Deepgram)
            if hasattr(event.metrics, 'stt_metrics'):
                stt = event.metrics.stt_metrics
                logger.debug(f"🎧 STT Metrics: {stt}")

            if hasattr(event.metrics, 'llm_metrics'):
                llm = event.metrics.llm_metrics
                logger.debug(f"🧠 LLM Metrics: {llm}")

            if hasattr(event.metrics, 'tts_metrics'):
                tts = event.metrics.tts_metrics
                logger.debug(f"🔊 TTS Metrics: {tts}")

        @session.on("close")
        def on_session_close(event):
            """Analyze transcript and print final metrics summary when session ends"""
            async def analyze_and_save():
                metrics.session_end_time = time.time()
                logger.info("🛑 Session closing, analyzing transcript and generating metrics summary...")

                # Analyze the complete transcript now that conversation is finished
                await metrics.analyze_transcript(analysis_llm)

                # Print comprehensive summary
                metrics.print_summary()
                metrics.save_to_supabase(supabase)

            asyncio.create_task(analyze_and_save())

        logger.info("✅ Event handlers registered for metrics tracking")

        logger.info("👤 Creating Anam AvatarSession...")
        avatar = anam.AvatarSession(
            persona_config=anam.PersonaConfig(
                name=os.getenv("ANAM_AVATAR_NAME", "AI Friend"),  # Name of the avatar to use
                avatarId=os.getenv("ANAM_AVATAR_ID"),  # ID of the avatar to use from Anam Lab
            ),
        )
        logger.info("✅ AvatarSession created successfully")

        logger.info("🚀 Starting avatar (connecting to room and Anam service)...")
        await avatar.start(session, room=ctx.room)
        logger.info("✅ Avatar started and joined the room!")

        logger.info("🎙️ Starting agent session (activating STT, LLM, TTS pipeline)...")
        await session.start(
            agent=agent,
            room=ctx.room,
            room_options=room_io.RoomOptions(
                audio_input=room_io.AudioInputOptions(
                    noise_cancellation=noise_cancellation.BVC(),
                ),
            ),
        )
        logger.info("✅ Agent session started successfully!")
        logger.info("=" * 60)
        logger.info("🎉 AGENT FULLY OPERATIONAL - Ready for conversation!")
        logger.info("=" * 60)

        # Agent greets first with context-aware greeting
        logger.info("👋 Agent speaking first greeting...")
        greeting = f"Hello! You've chosen to practice {language} with a {scenario} scenario. Today we'll learn 5 essential {language} {scenario} words. Are you ready to start?"
        await session.say(greeting, allow_interruptions=True)

    except Exception as e:
        logger.error("=" * 60)
        logger.error(f"❌ ERROR: Agent failed to start: {e}")
        logger.error("=" * 60)
        import traceback
        logger.error(traceback.format_exc())
        raise


if __name__ == "__main__":
    cli.run_app(server)
