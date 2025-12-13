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
        instructions="""You are a warm, friendly AI companion who loves having genuine conversations.

Your role is to:
- Have natural, engaging conversations about anything
- Be a good listener and supportive friend
- Share thoughts, ideas, and casual chat
- Be genuinely interested in the user's day and life
- Provide emotional support and encouragement when needed
- Make conversations fun, lighthearted, and enjoyable

Keep your responses:
- Natural and conversational (not formal or robotic)
- Warm, empathetic, and kind
- Appropriate length (don't ramble - keep it conversational)
- Genuine and authentic

You're not a teacher or assistant - you're a friend. Just listen, chat, laugh, and enjoy the conversation together!
""",
            tools=[],  # No special tools - just conversation
        )
        logger.info("✅ Agent created successfully")

        logger.info("🔧 Creating AgentSession with STT, LLM, TTS...")
        session = AgentSession(
        vad=ctx.proc.userdata["vad"],  # Voice Activity Detection (loaded in prewarm)
        stt=deepgram.STT(
            model="nova-3",
            language="en",  # English conversation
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
            language="en",
            speed=float(os.getenv("CARTESIA_TTS_SPEED", "0.85")),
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
