"""One-candidate-at-a-time hypothesis generation."""
from __future__ import annotations

import json

from pathlib import Path

from alpha_forge import FAMILIES, FIELDS, OPERATORS, parse_reference_db
from llm_client import Candidate, generate


def _reference_archive() -> Path:
    """Prefer the archive in the working directory, else the repo root next to this package."""
    local = Path("trexsim-alphas-scraped.md")
    if local.exists():
        return local
    return Path(__file__).resolve().parent.parent / "trexsim-alphas-scraped.md"


def result_metrics(result) -> dict | None:
    """Metrics only: full results carry ~110KB of simresdata that would swamp the prompt."""
    try:
        result = json.loads(result) if isinstance(result, str) else result
    except ValueError:
        return None
    return (result or {}).get("metrics") if isinstance(result, dict) else None


def research(config, history: list[dict], theme: str | None = None, *, instruction: str | None = None) -> Candidate:
    theme = theme or config.themes[len(history) % len(config.themes)]
    feedback = [item for item in history if item.get("mutation_instruction")]
    priors = [{**{k: v for k, v in item.items() if k != "result"}, "metrics": result_metrics(item.get("result"))}
              for item in history if not item.get("mutation_instruction")]
    examples = json.dumps(priors[-12:], default=str)[:12000]
    archive = parse_reference_db(_reference_archive())
    targeted = bool(feedback)
    guidance = ("This is a targeted optimization: use the parent formula and actual rejection reason to make a focused variation; change one major design choice where possible and name it in mutation_choice; do not repeat the rejected formula or make unrelated combinations. "
                if targeted else "")
    directive = f"User direction: {instruction.strip()[:2000]}. " if instruction and instruction.strip() else ""
    prompt = (f"Research theme: {theme}. " + directive
              + "Generate one causal Trexsim stock alpha hypothesis. " + guidance
              + "State rationale, lookback, assumptions and failure mode. Return schema: "
              '{"candidates":[{"name":"","family":"","thesis":"","rationale":"","mutation_choice":"",'
              '"lookback":1,"assumptions":[],"fields":[],"code":"","failure_mode":""}]}. '
              f"Verified fields and descriptions: {json.dumps(FIELDS)}. Operators: {json.dumps(OPERATORS)}. "
              f"Theme descriptions: {json.dumps(FAMILIES)}. Never use future data or claim results. "
              + (f"Revision feedback (parent formula, its rejection, and every earlier revision in this lineage "
                 f"with its code, IR and rejection, oldest first; learn from what already failed): "
                 f"{json.dumps(feedback, default=str)}. " if feedback else "")
              + f"Prior experiments and rejection reasons: {examples}. Existing Trexsim archive formulas to avoid: "
              f"{json.dumps(archive, default=str)[:10000]}")
    candidate = generate(config, prompt)
    if config.reviewer_model:
        review_prompt = ("Review the candidate for formula syntax, field/operator support, causal timing, "
                          "economic clarity and consistency between thesis and code. Return a corrected candidate "
                          'inside the envelope {"candidates":[ ... ]} in the required JSON schema; do not return a '
                          "bare object and do not invent results. Candidate: " + candidate.model_dump_json())
        reviewed = generate(config, review_prompt, model=config.reviewer_model, version="review-v1")
        candidate = reviewed.model_copy(update={"prompt_hash": candidate.prompt_hash,
                                                "review_prompt_hash": reviewed.prompt_hash,
                                                "model_used": candidate.model_used,
                                                "reviewer_model_used": config.reviewer_model})
    return candidate
