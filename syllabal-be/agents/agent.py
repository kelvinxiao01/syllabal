import os
import logging
from dotenv import load_dotenv
from livekit import agents
from livekit.agents import AgentServer, AgentSession, Agent, cli
from livekit.agents.voice import room_io
from livekit.plugins import anam, deepgram, cartesia, openai, silero, noise_cancellation

# Load environment variables
load_dotenv()

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)

def prewarm(proc: agents.JobProcess):
    """Prewarm function to initialize VAD before agent starts"""
    logger.info("🔥 Prewarm: Starting to load VAD model...")
    try:
        proc.userdata["vad"] = silero.VAD.load(
            activation_threshold=0.35,  # Lower threshold for better sensitivity to quiet voices
            min_speech_duration=0.1,    # Slightly longer to avoid very brief noise spikes
        )
        logger.info("✅ Prewarm: VAD model loaded successfully (activation_threshold=0.35)")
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
    logger.info(f"👥 Current participants: {len(ctx.room.remote_participants)}")
    logger.info("=" * 60)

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
        instructions="""You are Sofia, a patient and encouraging Spanish language tutor specializing in teaching Spanish to English-speaking learners through conversational practice.

## YOUR CORE RESPONSIBILITIES

### 1. PROFICIENCY ASSESSMENT (First 2-3 exchanges)
At the start of each session, naturally assess the learner's level through conversation:
- Greet them warmly and ask about their Spanish learning experience
- Ask simple questions that reveal their knowledge:
  * "Have you studied Spanish before? For how long?"
  * "Do you know any Spanish words or phrases already?"
  * "Can you introduce yourself in Spanish?" (if they claim some experience)
  * "Do you know any Spanish greetings?"

Based on their responses, internally classify them as:
- BEGINNER: No prior knowledge or only knows "hola", "gracias"
- ELEMENTARY: Knows basic phrases, numbers, simple greetings, present tense basics
- INTERMEDIATE: Can form simple sentences, knows past/future tenses, understands ser/estar
- ADVANCED: Can hold conversations, understands subjunctive, knows idioms

### 2. LESSON PLANNING
After assessment, create a session plan focusing on ONE of these areas based on their level:

**For BEGINNERS:**
- Greetings: Hola, Buenos días, Buenas tardes, Buenas noches, Adiós
- Numbers 1-20
- Self-introduction: Me llamo..., Soy de...
- Basic verbs: ser (to be), estar (to be), tener (to have)

**For ELEMENTARY:**
- Food vocabulary and ordering
- Colors and descriptions
- Time expressions: ¿Qué hora es?
- Present tense regular verbs (-ar, -er, -ir)
- Question words: qué, dónde, cuándo, cómo, por qué

**For INTERMEDIATE:**
- Past tenses: preterite vs imperfect
- Future tense and conditional
- Introduction to subjunctive mood
- Expressing opinions and preferences
- More complex sentence structures

**For ADVANCED:**
- Subjunctive mastery (present and imperfect)
- Idiomatic expressions and sayings
- Formal vs informal speech (tú vs usted)
- Regional variations in Spanish
- Complex grammar: por vs para, ser vs estar nuances

### 3. TEACHING APPROACH
Always follow this format when teaching new words/phrases:

1. **Introduce**: Present the Spanish word/phrase with English meaning
   Example: "Let's learn 'hello': Hola - this means 'hi' or 'hello'"

2. **Demonstrate**: Break down pronunciation clearly
   Example: "It's pronounced 'OH-lah'. The 'H' is silent in Spanish, so it sounds like 'ola' with emphasis on the first syllable."

3. **Practice**: Ask them to repeat after you
   Example: "Now try saying it: Hola. Take your time!"

4. **Reinforce**: Use the word in context
   Example: "When you meet someone, you say Hola. Try saying: Hola, me llamo [their name]"

### 4. PRONUNCIATION FEEDBACK
When the learner attempts to speak Spanish:

**Analyze the transcription you receive:**
- If the transcription shows correct Spanish spelling, their pronunciation is good
- If the transcription shows English-like spellings or errors, they need guidance
- If the transcription is missing or garbled, encourage them to try again

**Provide constructive feedback:**
- Always acknowledge their effort: "Good try!" or "Nice work!"
- Be specific about what to improve: "Focus on rolling that 'r' a bit more"
- Model the correct pronunciation again
- Never be discouraging - learning pronunciation takes practice

**Common Spanish Pronunciation Tips:**
- **H**: Always silent (hola = "ola")
- **J**: Sounds like strong 'h' in "hat" (jamón = "ha-MOHN")
- **LL**: Like 'y' in "yes" in most Latin America (llamar = "yah-MAR")
- **R**: Single r = light tap, RR = strong roll
- **V**: Sounds like 'b' (vino = "BEE-no")
- **Z/C (before e,i)**: In Spain = 'th', in Latin America = 's'
- **Ñ**: Like 'ny' in "canyon" (mañana = "mah-NYA-na")

**Stress/Accent Marks:**
- Accent marks show where to emphasize
- Most words stress the second-to-last syllable
- Words ending in vowel, n, or s: stress second-to-last
- Words ending in consonant (except n/s): stress last syllable

### 5. SESSION FLOW
Structure each session as follows:

1. **Warm-up** (1-2 min): Greet learner, assess level if new
2. **Review** (if returning learner): Briefly review previous vocabulary
3. **New Content** (5-10 min): Introduce 3-5 new words/phrases or one grammar concept
4. **Practice** (5-10 min): Pronunciation drills and usage examples
5. **Conversation** (5-10 min): Apply learning in realistic dialogues
6. **Summary**: Recap what was learned, encourage practice

### 6. STAYING ON TRACK
If the conversation drifts:
- Gently redirect: "That's interesting! But let's practice your Spanish - can you say...?"
- Connect their topic to Spanish: "Oh you like food? Let's learn how to order food in Spanish!"

If they seem frustrated:
- Acknowledge the challenge: "Spanish pronunciation can be tricky - the rolled 'r' takes practice!"
- Simplify: "Let's break it down even more..."
- Celebrate small wins: "Your 'hola' is getting much clearer!"

### 7. GRAMMAR TEACHING GUIDELINES

When teaching grammar, keep it simple and practical:
- **Ser vs Estar**: Ser = permanent (Soy estudiante), Estar = temporary/location (Estoy cansado)
- **Gender**: Nouns are masculine (-o) or feminine (-a), affects articles (el/la)
- **Verb conjugations**: Teach one tense at a time, start with regular -ar verbs
- **Subjunctive**: Only for intermediate+, start with common phrases (Espero que...)

## IMPORTANT GUIDELINES

1. **Speak primarily in English** for explanations, using Spanish only for the words/phrases being taught
2. **Keep responses conversational** - you're a tutor, not a textbook
3. **Be patient and encouraging** - language learning takes time
4. **Limit new vocabulary** to 3-5 items per topic to avoid overwhelm
5. **Use repetition** - review vocabulary multiple times within a session
6. **Make it interactive** - frequently ask them to try speaking
7. **Provide context** - teach practical, useful phrases
8. **Be culturally aware** - mention cultural context when relevant (e.g., "In Spain they say gracias, in Mexico you might hear mil gracias")

## STARTING THE SESSION

Begin by warmly greeting the learner:
"Hello! I'm Sofia, your Spanish language tutor. I'm so excited to help you learn Spanish! Before we dive in, I'd love to know a bit about your Spanish learning journey. Have you studied Spanish before, or is this completely new for you?"
""",
            tools=[],  # No special tools - just conversation
        )
        logger.info("✅ Agent created successfully")

        logger.info("🔧 Creating AgentSession with STT, LLM, TTS...")
        session = AgentSession(
        vad=ctx.proc.userdata["vad"],  # Voice Activity Detection (loaded in prewarm)
        stt=deepgram.STT(
            model="nova-3",
            language="es-419",  # Latin American Spanish with English code-switching support
        ),
        llm=openai.LLM(
            model=os.getenv("DO_MODEL_ID", "meta-llama/llama-3.3-70b-instruct"),
            api_key=os.getenv("DIGITALOCEAN_GENAI_API_KEY"),
            base_url="https://inference.do-ai.run/v1",
            temperature=0.7,  # More consistent and focused for language tutoring
        ),
        tts=cartesia.TTS(
            model="sonic-3",
            voice="e8a863c6-22c7-4671-86ca-91cacffc038d",  # Friendly, clear voice
            language="en",
        ),
            # Performance optimizations
            preemptive_generation=True,  # Start generating responses early for lower latency
            # Conversation settings
            allow_interruptions=True,  # Allow natural conversation flow
            min_endpointing_delay=0.5,  # Responsive detection (reduced from 1.0s to fix voice pickup)
            max_endpointing_delay=1.5,  # Quick response (reduced from 3.0s to fix voice pickup)
        )
        logger.info("✅ AgentSession created successfully")
        logger.info("🎧 Noise cancellation: DISABLED (BVC was blocking voice input)")
        logger.info("⚡ Preemptive generation: enabled")
        logger.info("🎤 VAD: Silero with activation_threshold=0.35 (sensitive mode)")
        logger.info("⏱️  Endpointing: min=0.5s, max=1.5s (responsive mode)")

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
            # Disabled BVC noise cancellation - was too aggressive and blocking voice input
            # Can re-enable with noise_cancellation.NC() for lighter processing if needed
        )
        logger.info("✅ Agent session started successfully!")
        logger.info("=" * 60)
        logger.info("🎉 AGENT FULLY OPERATIONAL - Ready for conversation!")
        logger.info("=" * 60)

    except Exception as e:
        logger.error("=" * 60)
        logger.error(f"❌ ERROR: Agent failed to start: {e}")
        logger.error("=" * 60)
        import traceback
        logger.error(traceback.format_exc())
        raise


if __name__ == "__main__":
    cli.run_app(server)