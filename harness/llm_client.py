"""JSON generation with bounded retries over OpenAI-compatible or native Ollama endpoints."""
from __future__ import annotations

import json
import hashlib
import http.client
import time
import urllib.error
import urllib.request
from typing import Any

from pydantic import BaseModel, Field, ValidationError


class Candidate(BaseModel):
    name: str
    family: str
    thesis: str
    rationale: str = ""
    lookback: int = Field(ge=1, le=10000)
    assumptions: list[str] = Field(default_factory=list)
    fields: list[str]
    code: str
    failure_mode: str
    prompt_version: str = ""
    prompt_hash: str = ""
    model_used: str = ""
    review_prompt_hash: str = ""
    reviewer_model_used: str = ""
    mutation_choice: str = ""
    parent_candidate_id: int | None = None
    mutation_history: list[str] = Field(default_factory=list)


class CandidateResponse(BaseModel):
    candidates: list[Candidate] = Field(min_length=1, max_length=1)


class LLMError(RuntimeError):
    pass


def _backend(config: Any) -> str:
    return getattr(config, "backend", "openai")


def _endpoint(config: Any) -> tuple[str, dict[str, str]]:
    """Return (url, headers) for the configured backend."""
    if _backend(config) == "ollama":
        # Accept both http://host:11434 and http://host:11434/v1 style bases.
        base = config.api_base_url.rstrip("/")
        if base.endswith("/v1"):
            base = base[:-3].rstrip("/")
        headers = {"Content-Type": "application/json"}
        if config.api_key:
            headers["Authorization"] = f"Bearer {config.api_key}"
        return base + "/api/chat", headers
    return (config.api_base_url.rstrip("/") + "/chat/completions",
            {"Authorization": f"Bearer {config.api_key}", "Content-Type": "application/json"})


def _payload(config: Any, model: str, prompt: str, version: str) -> dict[str, Any]:
    messages = [{"role": "system", "content": f"Prompt version {version}. Return JSON only; never invent results."},
                {"role": "user", "content": prompt}]
    if _backend(config) == "ollama":
        options: dict[str, Any] = {"temperature": config.temperature, "num_predict": config.max_tokens}
        num_ctx = getattr(config, "num_ctx", 0)
        if num_ctx > 0:
            # Ollama defaults to a 4096-token context; the research prompt alone is ~4700 tokens.
            options["num_ctx"] = num_ctx
        payload: dict[str, Any] = {"model": model, "stream": False, "messages": messages,
                                   "think": False, "options": options}
        if getattr(config, "json_mode", True):
            payload["format"] = "json"
        return payload
    payload = {"model": model, "temperature": config.temperature, "max_tokens": config.max_tokens,
               "messages": messages}
    if getattr(config, "json_mode", True):
        # Some OpenAI-compatible servers reject response_format; disable with LLM_JSON_MODE=0.
        payload["response_format"] = {"type": "json_object"}
    return payload


def _extract(config: Any, raw: dict[str, Any]) -> tuple[str | None, bool]:
    """Return (content, truncated) from a backend response."""
    if _backend(config) == "ollama":
        message = raw.get("message") or {}
        content = message.get("content")
        return (content if isinstance(content, str) else None), raw.get("done_reason") == "length"
    choice = (raw.get("choices") or [{}])[0]
    message = choice.get("message") or {}
    content = message.get("content")
    return (content if isinstance(content, str) else None), choice.get("finish_reason") == "length"


def _parse_candidate(text: str) -> tuple[Candidate | None, str]:
    """Parse an envelope or bare candidate; return (candidate, error detail)."""
    try:
        return CandidateResponse.model_validate_json(text).candidates[0], ""
    except ValidationError as exc:
        detail = "; ".join(f"{'.'.join(str(p) for p in err.get('loc', ()))}: {err.get('msg')}"
                           for err in exc.errors()[:3])
    try:
        # Reviewer models often echo the bare candidate instead of the {"candidates":[...]} envelope.
        return Candidate.model_validate_json(text), detail
    except ValidationError:
        return None, detail


def generate(config: Any, prompt: str, *, model: str | None = None, version: str = "alpha-v1") -> Candidate:
    if _backend(config) != "ollama" and not config.api_key:
        raise LLMError("LLM_API_KEY is not configured")
    url, headers = _endpoint(config)
    payload = _payload(config, model or config.model, prompt, version)
    body = json.dumps(payload).encode()
    request = urllib.request.Request(url, body, headers)
    for attempt in range(config.retries + 1):
        try:
            with urllib.request.urlopen(request, timeout=config.timeout) as response:
                raw = json.loads(response.read())
        except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError, OSError,
                http.client.HTTPException, json.JSONDecodeError) as exc:
            detail = str(exc)
            if isinstance(exc, urllib.error.HTTPError):
                try:
                    detail = exc.read().decode("utf-8", "replace")[:300] or detail
                except OSError:
                    pass
            if attempt == config.retries:
                raise LLMError(f"LLM request failed after {attempt + 1} attempts: "
                               f"{type(exc).__name__}: {detail}") from exc
            time.sleep(min(2 ** attempt, 4))
            continue
        content, truncated = _extract(config, raw)
        if truncated and (not isinstance(content, str) or not content.strip()):
            raise LLMError(f"response truncated at LLM_MAX_TOKENS={config.max_tokens}; "
                           "raise LLM_MAX_TOKENS or use a non-reasoning model")
        if not isinstance(content, str) or not content.strip():
            raise LLMError("model returned no usable content (reasoning-only response or empty output); "
                           "raise LLM_MAX_TOKENS or use a non-reasoning model")
        text = content.strip()
        candidate, detail = _parse_candidate(text)
        if candidate is None and text.find("{") != -1:
            # Salvage JSON surrounded by prose or ```fences, or followed by trailing text.
            start, end = text.find("{"), text.rfind("}")
            if end > start:
                candidate, detail = _parse_candidate(text[start:end + 1])
        if candidate is None:
            if truncated:
                raise LLMError(f"response truncated at LLM_MAX_TOKENS={config.max_tokens}; "
                               "raise LLM_MAX_TOKENS or use a non-reasoning model")
            if attempt == config.retries:
                snippet = content.strip().replace("\n", " ")
                raise LLMError(f"LLM returned invalid candidate JSON after {attempt + 1} attempts "
                               f"({detail}); content head: {snippet[:150]!r} tail: {snippet[-120:]!r}")
            time.sleep(min(2 ** attempt, 4))
            continue
        return candidate.model_copy(update={"prompt_version": version,
                                            "prompt_hash": hashlib.sha256(prompt.encode()).hexdigest(),
                                            "model_used": model or config.model})
    raise AssertionError("unreachable")
