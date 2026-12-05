"""AI-assisted pedestrian accessibility complaint classification service."""

from __future__ import annotations

import base64
import json
import logging
import mimetypes
import os
import re
from pathlib import Path
from typing import Any, BinaryIO, Optional, Union
from urllib import error as urllib_error
from urllib import request as urllib_request

try:
    from dotenv import load_dotenv

    load_dotenv()
except ImportError:
    pass

logger = logging.getLogger(__name__)

VALID_CATEGORIES: tuple[str, ...] = (
    "DAMAGED_FOOTPATH",
    "BLOCKED_FOOTPATH",
    "MISSING_RAMP",
    "BROKEN_RAMP",
    "STAIRS_OR_STEP",
    "INSUFFICIENT_WIDTH",
    "OPEN_DRAIN",
    "OTHER",
)

DEFAULT_GEMINI_MODEL = "gemini-2.5-flash"
GEMINI_ENDPOINT_TEMPLATE = (
    "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
)

# Ordered from more specific issue types to broader ones for deterministic tie-breaking.
_KEYWORD_RULES: tuple[tuple[str, tuple[tuple[re.Pattern[str], float], ...]], ...] = (
    (
        "MISSING_RAMP",
        (
            (
                re.compile(
                    r"\b(no|missing|without|lacks?|absent)\b.{0,20}\b(ramp|curb\s*cut|curb\s*ramp)s?\b",
                    re.IGNORECASE,
                ),
                3.0,
            ),
            (
                re.compile(
                    r"\b(ramp|curb\s*cut|curb\s*ramp)s?\b.{0,15}\b(missing|absent|unavailable|not\s+available|not\s+present|needed|required)\b",
                    re.IGNORECASE,
                ),
                3.0,
            ),
        ),
    ),
    (
        "BROKEN_RAMP",
        (
            (
                re.compile(
                    r"\b(broken|damaged|cracked|collapsed|steep|unsafe|unusable|defective|slippery|faulty)\b.{0,20}\b(ramp|curb\s*cut|curb\s*ramp)s?\b",
                    re.IGNORECASE,
                ),
                3.0,
            ),
            (
                re.compile(
                    r"\b(ramp|curb\s*cut|curb\s*ramp)s?\b.{0,20}\b(broken|damaged|cracked|collapsed|steep|unsafe|unusable|defective|slippery|faulty|in\s+bad\s+condition)\b",
                    re.IGNORECASE,
                ),
                3.0,
            ),
        ),
    ),
    (
        "OPEN_DRAIN",
        (
            (
                re.compile(
                    r"\b(open|uncovered|exposed|broken|missing\s+cover)\b.{0,20}\b(drain|manhole|gutter|sewer|culvert)s?\b",
                    re.IGNORECASE,
                ),
                3.0,
            ),
            (
                re.compile(
                    r"\b(drain|manhole|gutter|sewer)s?\b.{0,20}\b(open|uncovered|exposed|without\s+cover|no\s+cover|missing\s+lid)\b",
                    re.IGNORECASE,
                ),
                3.0,
            ),
            (re.compile(r"\bopen\s+drain\b", re.IGNORECASE), 2.0),
        ),
    ),
    (
        "STAIRS_OR_STEP",
        (
            (
                re.compile(r"\b(only\s+stairs|only\s+steps|staircase|stairway|stairs)\b", re.IGNORECASE),
                2.5,
            ),
            (
                re.compile(
                    r"\b(high\s+step|steep\s+step|high\s+curb|single\s+step|uneven\s+step|stepped\s+(?:access|entrance|path)|steps)\b",
                    re.IGNORECASE,
                ),
                2.0,
            ),
        ),
    ),
    (
        "INSUFFICIENT_WIDTH",
        (
            (
                re.compile(
                    r"\b(too\s+narrow|insufficient\s+width|not\s+wide\s+enough|very\s+narrow|narrow\s+(?:footpath|sidewalk|pavement|path|walkway|passage))\b",
                    re.IGNORECASE,
                ),
                3.0,
            ),
            (
                re.compile(
                    r"\b(narrow|tight\s+passage|wheelchair\s+(?:cannot|can't|won't)\s+fit|cannot\s+pass)\b",
                    re.IGNORECASE,
                ),
                2.0,
            ),
        ),
    ),
    (
        "BLOCKED_FOOTPATH",
        (
            (
                re.compile(
                    r"\b(construction\s+material|blocking|blocked|obstructed|obstruction|encroach(?:ed|ment|ing)|barricade[sd]?)\b",
                    re.IGNORECASE,
                ),
                2.5,
            ),
            (
                re.compile(
                    r"\b(parked\s+(?:car|bike|vehicle|scooter|truck)s?|hawker|vendor|stall|debris|garbage|trash)\b.{0,25}\b(footpath|sidewalk|pavement|walkway|path)\b",
                    re.IGNORECASE,
                ),
                2.5,
            ),
            (
                re.compile(
                    r"\b(footpath|sidewalk|pavement|walkway|path)\b.{0,25}\b(blocked|blocking|obstructed|occupied)\b",
                    re.IGNORECASE,
                ),
                2.5,
            ),
        ),
    ),
    (
        "DAMAGED_FOOTPATH",
        (
            (
                re.compile(
                    r"\b(footpath|sidewalk|pavement|walkway|path)\b.{0,20}\b(broken|damaged|cracked|uneven|collapsed|caved|dilapidated|ruined)\b",
                    re.IGNORECASE,
                ),
                2.5,
            ),
            (
                re.compile(
                    r"\b(broken|damaged|cracked|uneven|collapsed|loose)\b.{0,20}\b(footpath|sidewalk|pavement|walkway|path|tiles?|slabs?)\b",
                    re.IGNORECASE,
                ),
                2.5,
            ),
            (
                re.compile(
                    r"\b(pothole|potholes|cracked\s+surface|uneven\s+surface|broken\s+surface)\b",
                    re.IGNORECASE,
                ),
                2.0,
            ),
            (re.compile(r"\b(broken|damaged|cracked|uneven)\b", re.IGNORECASE), 1.0),
        ),
    ),
)


def _detect_image_mime_type(raw_bytes: bytes, fallback: str = "image/jpeg") -> str:
    """Infer MIME type from common image file signatures."""
    if raw_bytes.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if raw_bytes.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if raw_bytes.startswith(b"GIF87a") or raw_bytes.startswith(b"GIF89a"):
        return "image/gif"
    if len(raw_bytes) >= 12 and raw_bytes[:4] == b"RIFF" and raw_bytes[8:12] == b"WEBP":
        return "image/webp"
    return fallback


def _prepare_image_part(
    image: Optional[Union[bytes, bytearray, str, Path, BinaryIO]],
) -> Optional[dict[str, Any]]:
    """Convert an optional image input into a Gemini inline_data part."""
    if image is None:
        return None

    try:
        if isinstance(image, str):
            stripped = image.strip()
            if not stripped:
                return None
            if stripped.startswith("data:") and ";base64," in stripped:
                header, b64_payload = stripped.split(";base64,", 1)
                mime_type = header[5:] or "image/jpeg"
                return {"inline_data": {"mime_type": mime_type, "data": b64_payload}}
            path = Path(stripped)
            if path.is_file():
                raw_bytes = path.read_bytes()
                guessed_mime, _ = mimetypes.guess_type(str(path))
                mime_type = _detect_image_mime_type(raw_bytes, fallback=guessed_mime or "image/jpeg")
                return {
                    "inline_data": {
                        "mime_type": mime_type,
                        "data": base64.b64encode(raw_bytes).decode("ascii"),
                    }
                }
            return None

        if isinstance(image, Path):
            if not image.is_file():
                return None
            raw_bytes = image.read_bytes()
            guessed_mime, _ = mimetypes.guess_type(str(image))
            mime_type = _detect_image_mime_type(raw_bytes, fallback=guessed_mime or "image/jpeg")
            return {
                "inline_data": {
                    "mime_type": mime_type,
                    "data": base64.b64encode(raw_bytes).decode("ascii"),
                }
            }

        if isinstance(image, (bytes, bytearray)):
            raw_bytes = bytes(image)
        elif hasattr(image, "read"):
            raw_data = image.read()
            raw_bytes = raw_data if isinstance(raw_data, bytes) else bytes(raw_data)
        else:
            return None

        if not raw_bytes:
            return None

        mime_type = _detect_image_mime_type(raw_bytes)
        return {
            "inline_data": {
                "mime_type": mime_type,
                "data": base64.b64encode(raw_bytes).decode("ascii"),
            }
        }
    except Exception as exc:
        logger.warning("Ignoring unreadable image input during classification: %s", exc)
        return None


def _build_gemini_prompt(description: str) -> str:
    """Build the classification prompt for Gemini without making authenticity claims."""
    categories_list = "\n".join(f"- {category}" for category in VALID_CATEGORIES)
    return (
        "You are an accessibility issue classifier for pedestrian infrastructure complaints.\n"
        "Classify the user's complaint (and optional photo) into exactly one of these categories:\n"
        f"{categories_list}\n\n"
        "Rules:\n"
        "- Do not claim or judge whether the complaint is genuine, verified, or resolved.\n"
        "- Base your decision strictly on the described or shown physical accessibility barrier.\n"
        "- Respond with valid JSON only, using this exact schema:\n"
        '{"category": "<CATEGORY>", "confidence": <float between 0.0 and 1.0>}\n\n'
        f"Complaint description: {description or '(none provided)'}"
    )


def _parse_gemini_response(response_data: dict[str, Any]) -> tuple[str, float]:
    """Extract and validate category and confidence from a Gemini API response."""
    candidates = response_data.get("candidates") or []
    if not candidates:
        raise ValueError("Gemini response contained no candidates")

    parts = candidates[0].get("content", {}).get("parts") or []
    text_chunks = [part.get("text", "") for part in parts if isinstance(part, dict) and part.get("text")]
    raw_text = "".join(text_chunks).strip()
    if not raw_text:
        raise ValueError("Gemini response contained no text content")

    # Strip optional markdown fences if returned despite responseMimeType.
    if raw_text.startswith("```"):
        raw_text = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw_text, flags=re.IGNORECASE | re.DOTALL).strip()

    parsed = json.loads(raw_text)
    category = str(parsed.get("category", "")).strip().upper()
    if category not in VALID_CATEGORIES:
        raise ValueError(f"Unsupported category returned by Gemini: {category!r}")

    raw_confidence = parsed.get("confidence", 0.8)
    try:
        confidence = float(raw_confidence)
    except (TypeError, ValueError):
        confidence = 0.8

    confidence = round(max(0.0, min(1.0, confidence)), 2)
    return category, confidence


def _classify_with_gemini(
    description: str,
    image: Optional[Union[bytes, bytearray, str, Path, BinaryIO]],
    api_key: str,
    timeout_seconds: float = 10.0,
) -> dict[str, Any]:
    """Classify a complaint using the Gemini REST API."""
    model = os.getenv("GEMINI_MODEL", DEFAULT_GEMINI_MODEL).strip() or DEFAULT_GEMINI_MODEL
    endpoint = GEMINI_ENDPOINT_TEMPLATE.format(model=model)

    parts: list[dict[str, Any]] = [{"text": _build_gemini_prompt(description)}]
    image_part = _prepare_image_part(image)
    if image_part is not None:
        parts.append(image_part)

    payload = {
        "contents": [{"parts": parts}],
        "generationConfig": {
            "responseMimeType": "application/json",
            "temperature": 0.1,
        },
    }

    req = urllib_request.Request(
        endpoint,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": api_key,
        },
        method="POST",
    )

    with urllib_request.urlopen(req, timeout=timeout_seconds) as resp:
        response_data = json.loads(resp.read().decode("utf-8"))

    category, confidence = _parse_gemini_response(response_data)
    return {
        "category": category,
        "confidence": confidence,
        "method": "gemini",
    }


def _classify_with_keywords(description: str) -> dict[str, Any]:
    """Deterministic keyword-based fallback classifier."""
    text = description.strip()
    if not text:
        return {
            "category": "OTHER",
            "confidence": 0.5,
            "method": "keyword_fallback",
        }

    best_category = "OTHER"
    best_score = 0.0

    for category, patterns in _KEYWORD_RULES:
        score = sum(weight for pattern, weight in patterns if pattern.search(text))
        if score > best_score:
            best_score = score
            best_category = category

    if best_score <= 0.0:
        confidence = 0.5
    else:
        confidence = min(0.95, round(0.6 + 0.1 * min(best_score, 3.5), 2))

    return {
        "category": best_category,
        "confidence": confidence,
        "method": "keyword_fallback",
    }


def classify_complaint(
    description: str,
    image: Optional[Union[bytes, bytearray, str, Path, BinaryIO]] = None,
) -> dict[str, Any]:
    """Classify a pedestrian accessibility complaint into a predefined category.

    Uses Gemini when ``GEMINI_API_KEY`` is configured and reachable; otherwise falls back
    deterministically to keyword matching. Does not assess whether a complaint is genuine
    or resolved.

    Returns:
        Dictionary with ``category``, ``confidence`` (0.0-1.0), and ``method``
        (``"gemini"`` or ``"keyword_fallback"``).
    """
    normalized_description = description.strip() if isinstance(description, str) else ""
    api_key = os.getenv("GEMINI_API_KEY", "").strip()

    if api_key and (normalized_description or image is not None):
        try:
            return _classify_with_gemini(normalized_description, image, api_key)
        except (
            urllib_error.URLError,
            urllib_error.HTTPError,
            TimeoutError,
            json.JSONDecodeError,
            ValueError,
            KeyError,
            OSError,
        ) as exc:
            logger.warning("Gemini classification failed; using keyword fallback: %s", exc)
        except Exception as exc:
            logger.warning("Unexpected Gemini classification error; using keyword fallback: %s", exc)

    return _classify_with_keywords(normalized_description)
