"""Rank qualified slow-mode experiments and gate every submission explicitly."""
from dataclasses import dataclass
import json


@dataclass(frozen=True)
class ApprovedSubmission:
    row: dict
    _token: object

    def __init__(self, row: dict, *, _token=None):
        if _token is not _APPROVAL_TOKEN:
            raise PermissionError("Only the approval manager can create an approval token")
        object.__setattr__(self, "row", row)
        object.__setattr__(self, "_token", _token)


_APPROVAL_TOKEN = object()


def is_approved_submission(value) -> bool:
    return isinstance(value, ApprovedSubmission) and value._token is _APPROVAL_TOKEN


def parameter_sensitivity(row: dict, rows: list[dict]) -> dict:
    """Summarize observed IR spread across numeric-parameter variants with matching settings.

    variant_count is the number of *other* comparable runs (0 means only this formula
    has been tested); observed_ir_range spans the whole comparable family."""
    from alpha_forge import canonical_fingerprint
    from evaluator import normalize_result
    from validator import parameter_family_fingerprint

    family = parameter_family_fingerprint(row["code"])
    experiments = [prior for prior in rows if prior.get("id") != row.get("id")] + [row]
    target = normalize_result(row["result"] if isinstance(row["result"], dict) else json.loads(row["result"]))
    target_settings = target.get("settings") or {}
    target_fingerprint = row.get("fingerprint") or canonical_fingerprint(row["code"])
    comparable = ("region", "universe", "neutralization", "delay")
    variants = {}
    for prior in experiments:
        if not prior.get("result") or parameter_family_fingerprint(prior["code"]) != family:
            continue
        raw_result = prior["result"] if isinstance(prior["result"], dict) else json.loads(prior["result"])
        result = normalize_result(raw_result)
        settings = result.get("settings") or {}
        if (result.get("mode") != target.get("mode")
                or tuple(settings.get(key) for key in comparable) != tuple(target_settings.get(key) for key in comparable)):
            continue
        fingerprint = prior.get("fingerprint") or canonical_fingerprint(prior["code"])
        ir = result["metrics"].get("ir")
        if ir is not None:
            variants[fingerprint] = ir
    values = list(variants.values())
    other_variants = sum(1 for fingerprint in variants if fingerprint != target_fingerprint)
    return {"variant_count": other_variants,
            "observed_ir_range": max(values) - min(values) if len(values) > 1 else None}


def queue(rows, config):
    from evaluator import candidate_score, evaluate, normalize_result

    if not config.score_weights or not any(key != "ir" for key in config.score_weights):
        raise RuntimeError("Configure SCORE_WEIGHTS_JSON with at least one metric besides in-sample IR")

    eligible = []
    for row in rows:
        # 'screened' is a legacy status kept only so older databases still rank correctly.
        if row["status"] not in {"screened", "awaiting_review", "approved"} or not row.get("result"):
            continue
        result = json.loads(row["result"])
        result = normalize_result(result)
        ok, _ = evaluate(result, config, require_slow=False)
        if ok:
            metrics = dict(result["metrics"])
            sensitivity = parameter_sensitivity(row, rows)
            metrics["parameter_variant_count"] = sensitivity["variant_count"]
            if sensitivity["observed_ir_range"] is not None:
                metrics["parameter_ir_range"] = sensitivity["observed_ir_range"]
            score = candidate_score(metrics, config)
            if score is not None:
                metrics["researchScore"] = score
                eligible.append((row, metrics))
    return sorted(eligible, key=lambda item: item[1]["researchScore"], reverse=True)


def approve(rows, ident: int, phrase: str):
    match = next((row for row, _ in rows if row["id"] == ident), None)
    if not match:
        raise RuntimeError(f"Alpha {ident} is not in the approval queue "
                           f"(needs a stored result, a queue-eligible status, and a passing score)")
    if phrase != f"SUBMIT {ident}":
        raise PermissionError(f"Explicit confirmation required: SUBMIT {ident}")
    return ApprovedSubmission(match, _token=_APPROVAL_TOKEN)


async def submit_approved(store, config, ident: int, phrase: str):
    """Run Trexsim slow mode only after exact human approval."""
    from evaluator import evaluate, normalize_result
    from simulator import simulate

    if config.slow_submit_behavior not in {"auto", "button"}:
        raise RuntimeError("Set TREXSIM_SLOW_SUBMIT_BEHAVIOR after verifying the authenticated page")
    if not config.submitted_selector:
        raise RuntimeError("Configure TREXSIM_SUBMITTED_SELECTOR to confirm submission success")
    if config.slow_submit_behavior == "button" and not config.submit_button_selector:
        raise RuntimeError("Button submission requires TREXSIM_SUBMIT_BUTTON_SELECTOR")
    rows = store.rows()
    decision = approve(queue(rows, config), ident, phrase)
    if not store.approve_submission(ident):
        raise RuntimeError(f"Alpha {ident} is no longer awaiting approval")
    if not store.claim_submission(ident):
        raise RuntimeError(f"Alpha {ident} is no longer available for submission")
    if not store.mark_submission_attempted(ident):
        raise RuntimeError(f"Alpha {ident} could not enter submission-attempted state")
    store.update(ident, "submission_attempted", simulation_status="running")
    try:
        result = await simulate(config, decision.row["code"], "slow", approval=decision)
    except Exception as exc:
        failed_result = getattr(exc, "result", None)
        simulation_status = failed_result.get("simulation_status") if isinstance(failed_result, dict) else None
        simulation_status = simulation_status or getattr(exc, "simulation_status", "failed")
        store.update(ident, "submission_uncertain" if getattr(exc, "result", None) else "awaiting_review",
                     failed_result, f"{type(exc).__name__}: {exc}", simulation_status=simulation_status,
                     submission_status="uncertain", approval_status="pending")
        raise
    result = normalize_result(result)
    _, reasons = evaluate(result, config)
    if result.get("submission_status") != "confirmed":
        store.update(ident, "submission_uncertain", result, "simulation completed without confirmed submission",
                     submission_status="uncertain", approval_status="pending")
        raise RuntimeError("Simulation completed, but Trexsim submission was not confirmed")
    store.update(ident, "submission_confirmed", result, "; ".join(reasons), submission_status="confirmed",
                 clear_rejection=not reasons)
    return result, reasons
