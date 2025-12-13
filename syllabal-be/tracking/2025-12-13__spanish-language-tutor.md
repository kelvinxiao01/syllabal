# Spanish Language Tutor - Backend Transformation

```yaml
tracking_id: 2025-12-13__spanish-language-tutor
status: complete
owner: Claude Code
reviewer:
created: 2025-12-13
updated: 2025-12-13
scope: P0
risk: low
components:
  - backend
tags:
  - language-learning
  - spanish
  - prompt-engineering
  - voice-agent
  - education
  - livekit
  - deepgram
  - llm
```

## 1. Context Snapshot

Problem:
Syllabal was a generic voice chatbot without educational purpose. User wanted to transform it into a Spanish language learning tutor that assesses proficiency, creates lesson plans, and provides pronunciation feedback.

Constraints:
- Backend prompt engineering only (no frontend changes, no database)
- Use existing STT/TTS infrastructure (Deepgram Nova-3, Cartesia Sonic-3)
- No external pronunciation assessment APIs
- Must work with English native speakers learning Spanish
- Keep changes minimal and focused on prompt engineering

Success Criteria:
- Agent identifies as "Sofia" the Spanish language tutor
- Agent assesses learner proficiency through natural conversation in first 2-3 turns
- Agent classifies learners as BEGINNER/ELEMENTARY/INTERMEDIATE/ADVANCED
- Agent creates adaptive lesson plans based on proficiency level
- Agent teaches vocabulary in Spanish + pronunciation + meaning format
- Agent provides constructive pronunciation feedback based on transcription quality
- STT correctly transcribes Spanish words (using Nova-3 es-419 support)
- Agent supports vocabulary introduction, grammar patterns, and conversation practice
- Agent stays focused on language learning objectives

Out of Scope:
- Frontend UI changes for lesson selection or progress tracking
- Database persistence for user progress across sessions
- External pronunciation assessment API integration (Azure, SpeechSuper, etc.)
- Spanish voice for TTS (keeping English voice for explanations)

## 2. User Requests

Primary request:
Transform voice chatbot into Spanish language learning tutor with proficiency assessment, lesson planning, and pronunciation feedback.

Source prompts:
- "right now this app is just a voice chat bot. its not really aligned with the original plan of an ai supported language helper. help me support the backend and create prompts to support the llm / agent to be more aligned with our mission of a language helper."
- "it should gauge proficiency first, then create a lesson plan during the session and align itself with that lesson plan helping the person along the way."
- "how do we make it so the agent actually picks up how good you are at the language. things like considering pronunciation, how fluent, etc. and stay on track with questions"
- Initial request was for Chinese, but changed to Spanish after discovering Nova-3 doesn't support Chinese but has full Spanish (es-419) support

Clarifications that changed the work:
- Switched from Chinese to Spanish based on Deepgram Nova-3 language support
- Confirmed focus on backend prompt engineering only (no frontend, no database)
- Decided on informal proficiency assessment through conversation
- Chose LLM-based pronunciation feedback over external APIs
- Confirmed lesson types: vocabulary introduction, grammar patterns, conversation practice

## 3. Approach

Chosen approach:
Comprehensive system prompt redesign to transform the agent from a "friendly companion" into "Sofia," a structured Spanish language tutor. The prompt includes explicit proficiency assessment protocol, level-based lesson planning frameworks, pronunciation feedback logic, and session flow guidance. Combined with STT language configuration change to es-419 (Latin American Spanish) and session parameter tuning for better learning experience.

Alternatives considered:
- External pronunciation API (Azure Speech Services, SpeechSuper): Rejected due to added complexity and cost; LLM-based transcription analysis sufficient for MVP
- Database-backed progress tracking: Rejected to keep scope minimal; can be added later
- Spanish TTS voice: Deferred to future enhancement; English voice adequate for explanations
- Chinese language tutoring: Rejected due to lack of Nova-3 Chinese support

Key invariants:
- Tutor must speak primarily in English for explanations (target learners are English speakers)
- All vocabulary must be presented in Spanish + pronunciation guide + English meaning format
- Proficiency assessment must happen naturally through conversation (not formal quiz)
- Pronunciation feedback must be encouraging and constructive, never discouraging
- Session must follow structured flow: warm-up → assessment → lesson → practice → conversation → summary
- Lesson content must adapt to assessed proficiency level

## 4. Implementation Delta

Summary:
Replaced generic chatbot system prompt with comprehensive 140-line Spanish tutor prompt containing proficiency assessment protocol, level-based lesson plans (BEGINNER through ADVANCED), teaching methodology, pronunciation feedback logic, session flow structure, and Spanish pronunciation guides. Configured Deepgram STT to use es-419 (Latin American Spanish) with multilingual code-switching support. Lowered LLM temperature from 0.9 to 0.7 for more consistent tutoring responses. Increased endpointing delays to give learners more time to formulate Spanish responses and attempt pronunciations.

Key changes:
- System prompt transformation: Generic companion → structured Spanish language tutor with 7 responsibility sections
- STT language configuration: en → es-419 for native Spanish transcription and pronunciation assessment
- LLM temperature tuning: 0.9 → 0.7 for consistent teaching (less creative variation)
- Endpointing delays: 0.8s/2.0s → 1.0s/3.0s to accommodate language learner response times
- Prompt includes proficiency levels (BEGINNER/ELEMENTARY/INTERMEDIATE/ADVANCED) with specific lesson content for each
- Prompt includes comprehensive Spanish pronunciation guides (silent H, rolled R, Ñ, accent marks)
- Prompt includes grammar teaching guidelines (ser/estar, gender, verb conjugations, subjunctive)

Interfaces added or modified:
None.

Feature flags and config:
None.

## 5. Files Touched

Created:
- `syllabal-be/tracking/2025-12-13__spanish-language-tutor.md` — This tracking document

Modified:
- `syllabal-be/agents/agent.py` — Replaced system prompt (lines 50-186), changed STT language to es-419 (line 196), lowered temperature to 0.7 (line 202), increased endpointing delays to 1.0s/3.0s (lines 213-214)

Deleted:
None.

## 6. Decisions (ADR-lite)

Decision:
Use Spanish instead of Chinese as the target language.

Context:
User initially requested Chinese (Mandarin) language tutor, but Deepgram Nova-3 does not support Chinese for transcription.

Choice:
Switched to Spanish which is fully supported by Nova-3 (both es and es-419 locales) with multilingual code-switching between English and Spanish.

Rationale:
Spanish is natively supported by Deepgram Nova-3, enabling accurate transcription for pronunciation assessment. Nova-3's multilingual code-switching feature allows seamless handling of English explanations and Spanish practice in the same conversation. This provides better pronunciation feedback than attempting to infer Chinese pronunciation from English phonetic approximations.

Consequences:
Better pronunciation assessment accuracy since STT natively recognizes Spanish. More natural learning experience with accurate transcription of Spanish attempts. Simpler implementation (no need to work around STT limitations). Future enhancement could add Spanish TTS voice for native pronunciation modeling. Trade-off: Chinese language tutoring not possible with current STT configuration without switching to different provider or model.

---

Decision:
Use LLM-based pronunciation feedback instead of external pronunciation assessment API.

Context:
Multiple pronunciation assessment APIs exist (Azure Speech Services, SpeechSuper, Speechace) that provide phoneme-level scoring and detailed pronunciation analysis.

Choice:
Rely on Deepgram transcription quality as proxy for pronunciation accuracy, with LLM analyzing transcription patterns to provide feedback.

Rationale:
External APIs add complexity, cost, and dependencies. For MVP, transcription accuracy is sufficient signal: correct Spanish transcription indicates good pronunciation, garbled/English transcription indicates areas for improvement. LLM can provide constructive, contextual feedback based on transcription analysis. Keeps implementation simple and focused on prompt engineering.

Consequences:
Less granular pronunciation feedback (no phoneme-level scores). Cannot measure specific aspects like tone accuracy or accent strength quantitatively. However, qualitative feedback from LLM is pedagogically sound and encourages learners. Can add external API in future if quantitative assessment becomes requirement. Simpler implementation with no additional API keys or service dependencies.

---

Decision:
Lower LLM temperature from 0.9 to 0.7 for language tutoring.

Context:
Original chatbot used temperature=0.9 for creative, varied casual conversation. Language tutoring requires more consistency in teaching methodology.

Choice:
Reduced temperature to 0.7 for more predictable, consistent tutoring responses.

Rationale:
Tutoring benefits from structured, consistent responses following the teaching methodology outlined in the prompt. Too much creativity can lead to inconsistent lesson plans or skipping assessment steps. Temperature 0.7 balances consistency with natural language variation.

Consequences:
More predictable lesson flow and assessment. Responses follow the structured teaching format more reliably. Slightly less conversational variety, but this is acceptable for educational context. Can be tuned further based on user testing.

## 7. Verification

Local verification:
- Build: N/A (Python script, no build step)
- Lint: N/A (no linting configured in project)
- Tests: N/A (no test suite exists)

Manual QA scenarios:
- Scenario 1: New beginner learner joins session
  - Steps: Start agent, user says "I've never studied Spanish before"
  - Expected result: Agent identifies as Sofia, assesses as BEGINNER, proposes basic greetings lesson (Hola, Buenos días, etc.)
  - Verification method: Test in development environment

- Scenario 2: Pronunciation practice and feedback
  - Steps: Agent asks learner to say "Hola", learner attempts pronunciation
  - Expected result: If STT transcribes "hola" correctly, agent provides positive feedback. If garbled, agent gives constructive guidance on silent 'H' and encourages retry
  - Verification method: Test with clear vs unclear pronunciation

- Scenario 3: Intermediate learner progression
  - Steps: User claims 2 years Spanish experience, can form basic sentences
  - Expected result: Agent classifies as INTERMEDIATE, proposes grammar lesson (past/future tenses or subjunctive intro)
  - Verification method: Test conversation flow with different proficiency claims

Observability:
- Logs added/updated: Enhanced logging comments in agent.py to reflect Spanish tutoring context
- Metrics added/updated: None
- Alerts added/updated: None

## 8. Rollout and Backout

Rollout plan:
Simple deployment - changes are entirely in agent.py system prompt and configuration. Deploy updated agent.py to backend server. Restart agent process to load new configuration. No migration or staged rollout needed as there's no database or persistent state. Changes are immediately effective for all new sessions.

Backout plan:
Revert agent.py to previous commit. Restore original system prompt (generic companion), STT language=en, temperature=0.9, endpointing delays 0.8s/2.0s. Restart agent process. No data migration needed as there's no persistence layer.

## 9. Risks and Follow-ups

Risks:
- Deepgram STT with es-419 may have lower accuracy for English portions of conversation: Medium impact, mitigated by Nova-3's multilingual code-switching feature which handles English-Spanish mixing
- Learners with strong accents may get poor transcription: Low-medium impact, mitigated by encouraging LLM feedback and retry prompts in the system prompt
- Without persistence, learners lose progress between sessions: Medium impact, accepted for MVP; future enhancement needed for progress tracking
- English TTS voice may mispronounce Spanish words in responses: Low impact, accepted for MVP; tutor primarily speaks English with Spanish vocabulary included in text form

Follow-ups:
- [ ] Test with real Spanish learners to validate lesson progression and feedback quality
- [ ] Consider adding Spanish TTS voice for native pronunciation modeling (future enhancement)
- [ ] Evaluate need for external pronunciation API if transcription-based feedback proves insufficient
- [ ] Add database layer for progress tracking and lesson history (backend + frontend work)
- [ ] Implement frontend UI for lesson selection and proficiency level display
- [ ] Consider adding conversation history injection into LLM context for better session continuity
- [ ] Test with various Spanish accents (European vs Latin American) to ensure STT accuracy

---

## Phase 2 — 2025-12-13 (Voice Pickup Fix)

Scope of this phase:
Fixed critical voice detection issues where agent was barely picking up user voice (only detected "hello" but nothing else even when speaking loudly).

Delta:
1. **VAD Sensitivity Improved**: Added explicit VAD configuration with `activation_threshold=0.35` (lowered from default 0.5) and `min_speech_duration=0.1s` for better detection of quiet voices and varied speech patterns
2. **Endpointing Delays Reduced**: Changed from 1.0s/3.0s back to 0.5s/1.5s for responsive voice detection - the previous long delays were causing premature speech segment termination
3. **BVC Noise Cancellation Disabled**: Removed aggressive `noise_cancellation.BVC()` which was over-filtering voice input, especially speech onsets and quieter portions of speech

Root cause analysis:
- Combination of aggressive endpointing delays (1.0s-3.0s) + aggressive BVC noise cancellation created a "double filter" that blocked most voice input
- VAD default activation_threshold of 0.5 was too conservative for detecting varied speech patterns
- BVC designed for heavy background noise environments was suppressing normal voice levels

Verification:
- Build: N/A
- Manual QA: User to test voice pickup - should now detect continuous speech, not just initial "hello"
- Expected behavior: Agent responds to normal speaking volume consistently throughout conversation

New risks/follow-ups:
- Lower VAD threshold (0.35) may pick up more background noise: Low risk, acceptable trade-off for better voice detection
- No noise cancellation may allow background sounds through: Low risk, can re-enable with lighter `noise_cancellation.NC()` if needed
- Shorter endpointing delays (0.5s-1.5s) may cause slight interruptions if user pauses mid-sentence: Low risk, more natural for real-time conversation
