import os
import logging
from dotenv import load_dotenv
from livekit import agents
from livekit.agents import AgentServer, AgentSession, Agent, cli
from livekit.agents.voice import room_io
from livekit.plugins import anam, deepgram, cartesia, openai, silero, noise_cancellation

from prompts import SOFIA_TUTOR_PROMPT

# Load environment variables
load_dotenv()

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)

def prewarm(proc: agents.JobProcess):
    """Prewarm function to initialize VAD before agent starts"""
    logger.info("🔥 Prewarm: Starting to load VAD model...")
    try:
        vad_activation_threshold = float(os.getenv("VAD_ACTIVATION_THRESHOLD", "0.55"))
        vad_min_speech_duration = float(os.getenv("VAD_MIN_SPEECH_DURATION", "0.2"))
        proc.userdata["vad"] = silero.VAD.load(
            activation_threshold=vad_activation_threshold,  # Higher = less sensitive to background noise
            min_speech_duration=vad_min_speech_duration,    # Higher = ignore very short noise bursts
        )
        logger.info(
            "✅ Prewarm: VAD model loaded successfully "
            f"(activation_threshold={vad_activation_threshold}, min_speech_duration={vad_min_speech_duration})"
        )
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
        instructions=SOFIA_TUTOR_PROMPT,
            tools=[],  # No special tools - just conversation
        )
        logger.info("✅ Agent created successfully")

        logger.info("🔧 Creating AgentSession with STT, LLM, TTS...")
        llm_kwargs = {
            "model": os.getenv("DO_MODEL_ID", "meta-llama/llama-3.3-70b-instruct"),
            "api_key": os.getenv("DIGITALOCEAN_GENAI_API_KEY"),
            "base_url": "https://inference.do-ai.run/v1",
            "temperature": 0.7,  # More consistent and focused for language tutoring
        }
        max_tokens_env = os.getenv("LLM_MAX_COMPLETION_TOKENS")
        if max_tokens_env:
            llm_kwargs["max_completion_tokens"] = int(max_tokens_env)

        session = AgentSession(
        vad=ctx.proc.userdata["vad"],  # Voice Activity Detection (loaded in prewarm)
        stt=deepgram.STT(
            model="nova-3",
            language="es-419",  # Latin American Spanish with English code-switching support
        ),
        llm=openai.LLM(**llm_kwargs),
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
        logger.info("⚡ Preemptive generation: enabled")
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
        noise_mode = os.getenv("NOISE_CANCELLATION", "nc").strip().lower()
        if noise_mode in {"none", "off", "false", "0", ""}:
            room_options = None
            logger.info("🎧 Noise cancellation: disabled (NOISE_CANCELLATION=none)")
        elif noise_mode in {"bvc"}:
            room_options = room_io.RoomOptions(
                audio_input=room_io.AudioInputOptions(
                    noise_cancellation=noise_cancellation.BVC(),
                ),
            )
            logger.info("🎧 Noise cancellation: BVC (aggressive)")
        else:
            room_options = room_io.RoomOptions(
                audio_input=room_io.AudioInputOptions(
                    noise_cancellation=noise_cancellation.NC(),
                ),
            )
            logger.info("🎧 Noise cancellation: NC (light)")

        if room_options is None:
            await session.start(agent=agent, room=ctx.room)
        else:
            await session.start(agent=agent, room=ctx.room, room_options=room_options)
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
