import json
import logging
import os
import re
import urllib.request

from dotenv import load_dotenv
load_dotenv()

from config import settings

log = logging.getLogger(__name__)
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")


def _watsonx_configured() -> bool:
    return bool(
        settings.ibm_watsonx_api_key
        and settings.ibm_watsonx_url
        and settings.ibm_watsonx_project_id
        and settings.ibm_watsonx_model_id
    )


def _build_prompt(transcript: str, speech_analysis: dict) -> str:
    return (
        "You are an AI assistant for a nursing-home resident monitoring system. "
        "Infer intended meaning from informal patient language. "
        "Use acoustic flags only as supportive evidence. "
        "Do not diagnose. "
        "Return exactly one valid JSON object and nothing else. "
        "Do not wrap the JSON in markdown code fences.\n\n"
        f"Transcript:\n{transcript}\n\n"
        f"Speech analysis:\n{json.dumps(speech_analysis, indent=2)}\n\n"
        "Return JSON with exactly these keys:\n"
        "{\n"
        '  "normalized_symptoms": ["string"],\n'
        '  "speech_pattern_flags": ["string"],\n'
        '  "urgency": "low|medium|urgent",\n'
        '  "reason": "string",\n'
        '  "care_note": "string",\n'
        '  "tts_reply": "string"\n'
        "}\n\n"
        "For tts_reply: Write a warm, empathetic closing (1-3 sentences) spoken to the resident. "
        "Acknowledge what they shared in their own words. Show you listened. "
        "Examples: 'I'm glad you're feeling better today.' / 'I'm sorry about the pain in your knee—we'll make sure your nurse knows.' "
        "Avoid generic phrases like 'Thank you for your time.' unless nothing specific to acknowledge."
    )


def strip_code_fences(text: str) -> str:
    """Remove markdown code fences if the model wraps its JSON output in them."""
    text = text.strip()
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    return text.strip()


def _call_gemini(prompt: str) -> str:
    """Call Gemini API. Returns raw text response."""
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent?key={GEMINI_API_KEY}"
    payload = json.dumps({
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"responseMimeType": "application/json"},
    }).encode()
    req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"}, method="POST")
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.loads(resp.read().decode())
    parts = data.get("candidates", [{}])[0].get("content", {}).get("parts", [])
    return "".join(p.get("text", "") for p in parts if isinstance(p.get("text"), str))


def _call_openrouter(prompt: str) -> str:
    """Call OpenRouter API. Returns raw text response."""
    payload = json.dumps({
        "model": "google/gemini-2.0-flash-001",
        "messages": [{"role": "user", "content": prompt}],
    }).encode()
    req = urllib.request.Request(
        "https://openrouter.ai/api/v1/chat/completions",
        data=payload,
        headers={
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.loads(resp.read().decode())
    return (data.get("choices", [{}])[0].get("message", {}).get("content") or "").strip()


def _call_watsonx(prompt: str) -> str:
    """Call WatsonX API. Returns raw text response."""
    from ibm_watsonx_ai import APIClient, Credentials
    from ibm_watsonx_ai.foundation_models import ModelInference

    credentials = Credentials(
        url=settings.ibm_watsonx_url,
        api_key=settings.ibm_watsonx_api_key,
    )
    client = APIClient(credentials)
    model = ModelInference(
        model_id=settings.ibm_watsonx_model_id,
        project_id=settings.ibm_watsonx_project_id,
        api_client=client,
        params={"max_tokens": 400, "temperature": 0},
    )
    messages = [
        {"role": "system", "content": "Return exactly one valid JSON object. No markdown fences."},
        {"role": "user", "content": prompt},
    ]
    response = model.chat(messages=messages)
    content = response["choices"][0]["message"]["content"]
    if isinstance(content, list):
        content = "".join(
            part.get("text", "") if isinstance(part, dict) else str(part)
            for part in content
        )
    return content


def ask_watsonx(transcript: str, speech_analysis: dict) -> dict:
    """Generate care note JSON. Uses Gemini, OpenRouter, or WatsonX (in that order)."""
    fallback = {
        "normalized_symptoms": [],
        "speech_pattern_flags": [],
        "urgency": "low",
        "reason": "No LLM configured.",
        "care_note": "AI summary unavailable. Set GEMINI_API_KEY or OPENROUTER_API_KEY in .env.",
        "tts_reply": "Your responses have been recorded. Take care.",
    }

    prompt = _build_prompt(transcript, speech_analysis)
    content = ""

    if GEMINI_API_KEY:
        try:
            content = _call_gemini(prompt)
        except Exception as e:
            log.warning("Gemini failed: %s", e)
    if not content and OPENROUTER_API_KEY:
        try:
            content = _call_openrouter(prompt)
        except Exception as e:
            log.warning("OpenRouter failed: %s", e)
    if not content and _watsonx_configured():
        try:
            content = _call_watsonx(prompt)
        except Exception as e:
            log.warning("WatsonX failed: %s", e)

    if not content:
        return fallback

    content = strip_code_fences(content)
    try:
        return json.loads(content)
    except json.JSONDecodeError as e:
        raise ValueError(
            f"LLM returned non-parseable JSON.\nError: {e}\nRaw content:\n{content}"
        ) from e