from __future__ import annotations

import os
import json
from dataclasses import dataclass, field as dataclass_field
from pathlib import Path


def _load_env(path: Path = Path(".env")) -> None:
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip().strip("\"'"))


def _optional_float(name: str) -> float | None:
    value = os.getenv(name, "").strip()
    return float(value) if value else None


def _metric_limits(name: str) -> dict[str, float]:
    raw = os.getenv(name, "{}").strip() or "{}"
    try:
        limits = json.loads(raw)
    except json.JSONDecodeError as exc:
        raise ValueError(f"{name} must be valid JSON: {exc}") from exc
    if not isinstance(limits, dict):
        raise ValueError(f"{name} must be a JSON object mapping Trexsim metric keys to numeric limits")
    return {str(key): float(value) for key, value in limits.items()}


def _score_weights(name: str) -> dict[str, float]:
    raw = os.getenv(name, "{}").strip() or "{}"
    try:
        weights = json.loads(raw)
    except json.JSONDecodeError as exc:
        raise ValueError(f"{name} must be valid JSON: {exc}") from exc
    if not isinstance(weights, dict):
        raise ValueError(f"{name} must be a JSON object of metric weights")
    return {str(key): float(value) for key, value in weights.items()}


def _resolve_path(value: str) -> Path:
    """Anchor relative paths to this package so state does not depend on the cwd."""
    if value == ":memory:":
        return Path(":memory:")
    path = Path(value)
    return path if path.is_absolute() else (Path(__file__).resolve().parent / path).resolve()


@dataclass(frozen=True)
class Config:
    api_base_url: str = "https://api.openai.com/v1"
    api_key: str = ""
    backend: str = "openai"
    model: str = "gpt-4o-mini"
    reviewer_model: str = ""
    temperature: float = 0.7
    max_tokens: int = 1600
    num_ctx: int = 8192
    timeout: int = 60
    retries: int = 2
    json_mode: bool = True
    themes: tuple[str, ...] = ("momentum-reversal", "volatility", "liquidity", "fundamental", "event", "intraday")
    database: Path = Path("data/experiments.db")
    browser_profile: Path = Path(".trexsim-browser")
    headless_fast: bool = True
    trexsim_url: str = "https://www.trexsim.com/trexsim/pysim/alpha/"
    editor_selector: str = ""
    simulate_button_selector: str = ""
    mode_control_selector: str = ""
    fast_mode_value: str = "fast"
    slow_mode_value: str = "slow"
    result_selector: str = ""
    error_selector: str = ""
    complete_selector: str = ""
    context_selector: str = ""
    slow_submit_behavior: str = "unknown"
    submit_button_selector: str = ""
    submitted_selector: str = ""
    max_formula_chars: int = 4000
    max_formula_lines: int = 40
    max_ast_nodes: int = 300
    max_ast_depth: int = 24
    max_revisions: int = 10
    initial_alpha_count: int = 20
    min_ir: float | None = 0.071
    min_fitness: float | None = None
    max_drawdown: float | None = None
    max_turnover: float | None = None
    min_ir_tvr: float | None = None
    max_correlation: float | None = None
    metric_minimums: dict[str, float] = dataclass_field(default_factory=dict)
    metric_maximums: dict[str, float] = dataclass_field(default_factory=dict)
    score_weights: dict[str, float] = dataclass_field(default_factory=dict)

    @classmethod
    def load(cls) -> "Config":
        _load_env()
        themes = tuple(x.strip() for x in os.getenv("RESEARCH_THEMES", ",".join(cls.themes)).split(",") if x.strip())
        backend = os.getenv("LLM_BACKEND", "openai").strip().lower() or "openai"
        if backend not in {"openai", "ollama"}:
            raise ValueError("LLM_BACKEND must be 'openai' (any OpenAI-compatible endpoint) or 'ollama'")
        return cls(api_base_url=os.getenv("LLM_BASE_URL", "https://api.openai.com/v1"),
                   api_key=os.getenv("LLM_API_KEY", ""), backend=backend,
                   model=os.getenv("LLM_MODEL", cls.model),
                   reviewer_model=os.getenv("LLM_REVIEWER_MODEL", ""),
                   temperature=float(os.getenv("LLM_TEMPERATURE", "0.7")),
                   max_tokens=int(os.getenv("LLM_MAX_TOKENS", "1600")),
                   num_ctx=int(os.getenv("LLM_NUM_CTX", "8192")),
                   timeout=int(os.getenv("LLM_TIMEOUT", "60")),
                   retries=max(0, min(5, int(os.getenv("LLM_RETRIES", "2")))), themes=themes,
                   json_mode=os.getenv("LLM_JSON_MODE", "1").strip().lower() not in {"0", "false", "no", "off"},
                   database=_resolve_path(os.getenv("RESEARCH_DB", "data/experiments.db")),
                   trexsim_url=os.getenv("TREXSIM_ALPHA_URL", "https://www.trexsim.com/trexsim/pysim/alpha/"),
                   browser_profile=_resolve_path(os.getenv("TREXSIM_BROWSER_PROFILE", ".trexsim-browser")),
                   headless_fast=os.getenv("TREXSIM_HEADLESS_FAST", "1").strip().lower() not in {"0", "false", "no", "off"},
                   editor_selector=os.getenv("TREXSIM_EDITOR_SELECTOR", ""),
                   simulate_button_selector=os.getenv("TREXSIM_SIMULATE_BUTTON_SELECTOR", ""),
                   mode_control_selector=os.getenv("TREXSIM_MODE_CONTROL_SELECTOR", ""),
                   fast_mode_value=os.getenv("TREXSIM_FAST_MODE_VALUE", "fast"),
                   slow_mode_value=os.getenv("TREXSIM_SLOW_MODE_VALUE", "slow"),
                   result_selector=os.getenv("TREXSIM_RESULT_SELECTOR", ""),
                   error_selector=os.getenv("TREXSIM_ERROR_SELECTOR", ""),
                   complete_selector=os.getenv("TREXSIM_COMPLETE_SELECTOR", ""),
                   context_selector=os.getenv("TREXSIM_CONTEXT_SELECTOR", ""),
                   slow_submit_behavior=os.getenv("TREXSIM_SLOW_SUBMIT_BEHAVIOR", "unknown").lower(),
                   submit_button_selector=os.getenv("TREXSIM_SUBMIT_BUTTON_SELECTOR", ""),
                   submitted_selector=os.getenv("TREXSIM_SUBMITTED_SELECTOR", ""),
                   max_formula_chars=int(os.getenv("MAX_FORMULA_CHARS", "4000")),
                   max_formula_lines=int(os.getenv("MAX_FORMULA_LINES", "40")),
                   max_ast_nodes=int(os.getenv("MAX_AST_NODES", "300")),
                   max_ast_depth=int(os.getenv("MAX_AST_DEPTH", "24")),
                   max_revisions=int(os.getenv("MAX_REVISIONS", str(cls.max_revisions))),
                   initial_alpha_count=int(os.getenv("INITIAL_ALPHA_COUNT", str(cls.initial_alpha_count))),
                   min_ir=_optional_float("MIN_IR") if os.getenv("MIN_IR", "").strip() else cls.min_ir,
                   min_fitness=_optional_float("MIN_FITNESS"),
                   max_drawdown=_optional_float("MAX_DRAWDOWN"),
                   max_turnover=_optional_float("MAX_TURNOVER"), min_ir_tvr=_optional_float("MIN_IR_TVR"),
                   max_correlation=_optional_float("MAX_CORRELATION"),
                   metric_minimums=_metric_limits("METRIC_MINIMUMS_JSON"),
                   metric_maximums=_metric_limits("METRIC_MAXIMUMS_JSON"),
                   score_weights=_score_weights("SCORE_WEIGHTS_JSON"))
