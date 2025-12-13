"""
Prompt selector that maps language + scenario to the appropriate prompt.
"""
from typing import Tuple, Optional

from .spanish_lesson import (
    SPANISH_TUTOR_RESTAURANT,
    SPANISH_TUTOR_FAMILY,
    SPANISH_TUTOR_TRAVEL,
)
from .french_lesson import (
    FRENCH_TUTOR_RESTAURANT,
    FRENCH_TUTOR_FAMILY,
    FRENCH_TUTOR_TRAVEL,
)
from .language_tutor import LANGUAGE_TUTOR_PROMPT_3_0

# Valid languages and scenarios
VALID_LANGUAGES = {"spanish", "french"}
VALID_SCENARIOS = {"restaurant", "family", "travel"}

# Prompt mapping: (language, scenario) -> prompt
PROMPT_MAP = {
    ("spanish", "restaurant"): SPANISH_TUTOR_RESTAURANT,
    ("spanish", "family"): SPANISH_TUTOR_FAMILY,
    ("spanish", "travel"): SPANISH_TUTOR_TRAVEL,
    ("french", "restaurant"): FRENCH_TUTOR_RESTAURANT,
    ("french", "family"): FRENCH_TUTOR_FAMILY,
    ("french", "travel"): FRENCH_TUTOR_TRAVEL,
}

# Language codes for STT/TTS configuration
LANGUAGE_CODES = {
    "spanish": "es",
    "french": "fr",
}


def get_prompt_and_language(
    language: Optional[str],
    scenario: Optional[str]
) -> Tuple[str, str]:
    """
    Returns (prompt, language_code) based on language and scenario.
    Falls back to generic prompt with English if invalid/missing.
    Injects session context to ensure agent maintains awareness of user's selection.

    Args:
        language: The target language (e.g., "spanish", "french")
        scenario: The conversation scenario (e.g., "restaurant", "family", "travel")

    Returns:
        A tuple of (prompt_text, language_code) where language_code is
        the ISO 639-1 code for STT/TTS configuration.
    """
    # Validate inputs
    if not language or language not in VALID_LANGUAGES:
        return LANGUAGE_TUTOR_PROMPT_3_0, "en-US"

    if not scenario or scenario not in VALID_SCENARIOS:
        return LANGUAGE_TUTOR_PROMPT_3_0, "en-US"

    # Get base prompt
    base_prompt = PROMPT_MAP.get((language, scenario), LANGUAGE_TUTOR_PROMPT_3_0)
    lang_code = LANGUAGE_CODES.get(language, "en-US")

    # Inject session context for persistent awareness
    contextualized_prompt = f"""===== SESSION CONFIGURATION =====
USER SELECTION:
- Target Language: {language.upper()}
- Chosen Scenario: {scenario.upper()}

CRITICAL INSTRUCTION:
The user explicitly selected to practice {language.upper()} with the {scenario.upper()} scenario.
This is their deliberate choice. You MUST stay focused on this combination throughout the entire session.
If the user asks to switch topics, languages, or scenarios, politely decline and redirect them back to {language} {scenario} practice.

Reminder: The user chose {language} and {scenario}. Honor their selection by staying strictly on topic.
=================================

{base_prompt}

===== END OF INSTRUCTIONS =====
Remember: User selected {language.upper()} and {scenario.upper()}. Stay focused on this throughout the conversation.
"""

    return contextualized_prompt, lang_code
