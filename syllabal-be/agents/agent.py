import os
import logging
from dotenv import load_dotenv
from livekit import agents
from livekit.agents import AgentServer, AgentSession, Agent, cli, AutoSubscribe
from livekit.agents.voice import room_io
from livekit.plugins import anam, deepgram, cartesia, openai, silero, noise_cancellation
from prompts.prompt_selector import get_prompt_and_language

# Load environment variables
load_dotenv()

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)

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

        logger.info("🔧 Creating AgentSession with STT, LLM, TTS...")
        session = AgentSession(
            vad=ctx.proc.userdata["vad"],  # Voice Activity Detection (loaded in prewarm)
            stt=deepgram.STT(
                model="nova-3",
                language=lang_code,  # Dynamic language based on user selection
            ),
            llm=openai.LLM(
                model=os.getenv("DO_MODEL_ID", "meta-llama/llama-3.3-70b-instruct"),
                api_key=os.getenv("DIGITALOCEAN_GENAI_API_KEY"),
                base_url="https://inference.do-ai.run/v1",
                temperature=0.9,  # More creative and natural for casual chat
            ),
            tts=cartesia.TTS(
                model="sonic-3",
                voice="e8a863c6-22c7-4671-86ca-91cacffc038d",  # Friendly, clear voice
                language=lang_code,  # Dynamic language based on user selection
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

    except Exception as e:
        logger.error("=" * 60)
        logger.error(f"❌ ERROR: Agent failed to start: {e}")
        logger.error("=" * 60)
        import traceback
        logger.error(traceback.format_exc())
        raise


if __name__ == "__main__":
    cli.run_app(server)
