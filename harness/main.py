"""CLI for generating, simulating, evaluating, exporting and queueing alphas."""
from __future__ import annotations

import argparse
import asyncio
import json
import sys

from alpha_forge import canonical_fingerprint
from browser_adapter import is_infra_error
from config import Config
from correlation import highest_correlation
from evaluator import compare_with_history, evaluate, normalize_result
from exporter import export_candidates, export_csv, export_markdown
from llm_client import LLMError
from logger import event, get_logger
from optimizer import latest_rejection_parent, optimize
from researcher import research
from simulator import simulate
from store import Store
from submission_manager import parameter_sensitivity, queue, submit_approved
from validator import duplicate_match, lookback, parameter_family_fingerprint, reconcile_fields, timing_warnings, validate

log = get_logger()


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    research_cmd = sub.add_parser("research", help="Generate and persist one alpha hypothesis")
    research_cmd.add_argument("--prompt", default=None,
                              help="Extra direction appended to the research prompt, e.g. a family or market to focus on")
    research_source = research_cmd.add_mutually_exclusive_group()
    research_source.add_argument("--fresh", action="store_true", help="Generate a new starting alpha, not a revision")
    research_source.add_argument("--parent-id", type=int, help="Revise this experiment using its recorded feedback")
    research_source.add_argument("--seed-id", type=int, help="Derive a new starting alpha from this proven experiment")
    run = sub.add_parser("simulate", help="Run an experiment in the visible Trexsim browser")
    run.add_argument("id", type=int)
    run.add_argument("--mode", choices=("fast", "slow"), default="fast")
    exp = sub.add_parser("export", help="Export experiment history")
    exp.add_argument("--csv", default="data/experiments.csv")
    exp.add_argument("--markdown", default="data/experiments.md")
    q = sub.add_parser("queue", help="List eligible candidates")
    q.add_argument("--approve", type=int)
    q.add_argument("--confirm", default="")
    args = parser.parse_args(argv)
    config = Config.load()
    store = Store(config.database)
    try:
        rows = store.rows()
        if args.command == "research":
            history = [{"id": r["id"], "name": r["name"], "code": r["code"], "result": r["result"], "rejection": r["rejection"], "parent_id": r["parent_id"]} for r in rows]
            parent_id = args.seed_id if args.seed_id is not None else args.parent_id
            parent = (next((r for r in rows if r["id"] == parent_id), None)
                      if parent_id is not None else
                      None if args.fresh else latest_rejection_parent(rows))
            if parent_id is not None and parent is None:
                raise ValueError(f"revision parent experiment {parent_id} was not found")
            if args.seed_id is not None:
                seed_ir = (json.loads(parent["result"] or "{}").get("metrics") or {}).get("ir")
                reason = (f"seed: this proven formula reached fast IR {seed_ir}, but resubmitting it or a near-copy is "
                          f"useless. Keep its core edge and change one major design choice (signal field, conditioning "
                          f"term, horizon or neutralization) so its daily P&L is not a near-copy; changing only "
                          f"numeric constants is rejected.")
            else:
                reason = parent["rejection"] if parent else ""
            try:
                candidate = (optimize(config, history,
                                      reason or "fast run did not meet the configured goal",
                                      parent_id=parent["id"],
                                      instruction=args.prompt)
                             if parent else research(config, history, instruction=args.prompt))
            except LLMError as exc:
                print(f"Research generation failed: {exc}", file=sys.stderr)
                return 3
            corrected_fields, field_notes = reconcile_fields(candidate.code, candidate.fields)
            if field_notes:
                candidate = candidate.model_copy(update={
                    "fields": corrected_fields,
                    "assumptions": candidate.assumptions + field_notes})
            fingerprint = canonical_fingerprint(candidate.code)
            errors = validate(candidate.code, corrected_fields, config)
            warnings = timing_warnings(candidate.code) + field_notes
            if not errors and candidate.lookback < lookback(candidate.code):
                stated = candidate.lookback
                required = lookback(candidate.code)
                warnings.append(f"stated lookback {stated} raised to {required} to cover the formula window")
                candidate = candidate.model_copy(update={
                    "lookback": required,
                    "assumptions": candidate.assumptions + [
                        f"Stated lookback {stated} was below the formula window {required}; raised automatically."]})
            try:
                ident = store.add(candidate, fingerprint, "invalid" if errors else "generated", "; ".join(errors),
                                  {"errors": errors, "warnings": warnings})
            except ValueError:
                print("Duplicate formula; already recorded.", file=sys.stderr)
                return 2
            alpha_id = next(row["alpha_id"] for row in store.rows() if row["id"] == ident)
            export_candidates([{"id": ident, "alpha_id": alpha_id, "code": candidate.code}])
            event(log, "research_stored", id=ident, alpha_id=alpha_id,
                  status="invalid" if errors else "generated", validation_errors=len(errors))
            print(json.dumps({"id": ident, "alpha_id": alpha_id, "candidate": candidate.model_dump(),
                              "validation_errors": errors, "timing_warnings": warnings}, indent=2))
        elif args.command == "simulate":
            row = next((r for r in rows if r["id"] == args.id), None)
            if not row or row["status"] not in {"generated", "screened", "awaiting_review", "failed",
                                                 "rejected", "simulated", "invalid"}:
                raise ValueError("experiment not found or not eligible to simulate")
            if args.mode == "slow":
                raise PermissionError("Slow Trexsim runs may auto-submit; use queue --approve with exact confirmation")
            duplicate = duplicate_match(row["code"], rows, exclude_id=args.id)
            if duplicate:
                reason = f"duplicate formula of experiment {duplicate['id']}"
                store.update(args.id, "invalid", rejection=reason)
                raise ValueError(reason)
            # ponytail: structural proxy for correlation; stored results carry no daily P&L to correlate.
            family = parameter_family_fingerprint(row["code"])
            archived = next((r for r in rows if r["id"] != args.id and r["family"] == "imported"
                             and parameter_family_fingerprint(r["code"]) == family), None)
            if archived:
                reason = (f"near-copy of archive alpha {archived['id']}: only numeric constants differ; "
                          f"change a structural design choice")
                store.update(args.id, "invalid", rejection=reason)
                raise ValueError(reason)
            errors = validate(row["code"], config=config)
            if errors:
                store.update(args.id, "invalid", rejection="; ".join(errors),
                             validation={"errors": errors, "warnings": timing_warnings(row["code"])})
                raise ValueError("candidate failed validation")
            warnings = timing_warnings(row["code"])
            store.update(args.id, row["status"], validation={"errors": [], "warnings": warnings},
                         simulation_status="running")
            event(log, "simulation_started", id=args.id, mode=args.mode)
            for warning in warnings:
                print(f"Timing warning: {warning}", file=sys.stderr)
            try:
                result = asyncio.run(simulate(config, row["code"], args.mode))
            except Exception as exc:
                message = f"{type(exc).__name__}: {exc}"
                if is_infra_error(message):
                    # Configuration/login problems are not formula feedback: keep any existing
                    # rejection untouched so the next optimization does not target config noise.
                    store.update(args.id, row["status"], simulation_status="failed")
                    event(log, "simulation_failed", id=args.id, mode=args.mode, error=message, infra=True)
                    raise
                store.update(args.id, "failed", getattr(exc, "result", None), rejection=message,
                             simulation_status=getattr(exc, "simulation_status", "failed"))
                event(log, "simulation_failed", id=args.id, mode=args.mode, error=message)
                raise
            prior_rows = [r for r in rows if r["id"] != args.id]
            prior_series = [json.loads(r["result"]) for r in prior_rows if r["result"]]
            corr = highest_correlation(result.get("simresdata"), [r.get("simresdata") for r in prior_series])
            result["metrics"]["maxCorrelation"] = corr
            current = {**row, "result": result}
            result["analysis"] = {"parameter_sensitivity": parameter_sensitivity(current, prior_rows),
                                   "candidate_comparisons": compare_with_history(result, prior_rows, row.get("parent_id"))}
            result = normalize_result(result)
            # Fast screening never requires a slow run; slow runs only happen via queue --approve.
            ok, reasons = evaluate(result, config, require_slow=False)
            result["validation_warnings"] = warnings
            incomplete = any(reason.startswith("missing ") for reason in reasons)
            if incomplete:
                status = "failed"
            elif not ok:
                status = "rejected"
            else:
                status = "awaiting_review" if args.mode == "fast" else "simulated"
            store.update(args.id, status, result, "; ".join(reasons),
                         approval_status="pending" if status == "awaiting_review" else None,
                         clear_rejection=not reasons)
            event(log, "simulation_finished", id=args.id, mode=args.mode, status=status, eligible=ok)
            print(json.dumps({"id": args.id, "eligible": ok, "reasons": reasons, "timing_warnings": warnings, "result": result}, indent=2))
        elif args.command == "export":
            export_candidates(rows)
            export_csv(rows, args.csv)
            export_markdown(rows, args.markdown)
            event(log, "exported", rows=len(rows), csv=args.csv, markdown=args.markdown)
        elif args.command == "queue":
            eligible = queue(rows, config)
            if args.approve is not None:
                result, reasons = asyncio.run(submit_approved(store, config, args.approve, args.confirm))
                event(log, "submission_confirmed", id=args.approve)
                print(json.dumps({"id": args.approve, "status": "submission_confirmed", "metrics": result["metrics"], "qualification_reasons": reasons}, indent=2))
            else:
                for row, metrics in eligible:
                    candidate = json.loads(row["candidate"])
                    print(f"{row['id']}\talpha_id={row.get('alpha_id', 'unknown')}\t{row['name']}\tscore={metrics['researchScore']:.3f} IR={metrics['ir']:.3f}")
                    print("Hypothesis: " + candidate.get("thesis", ""))
                    print("Rationale: " + candidate.get("rationale", ""))
                    stored_result = json.loads(row["result"])
                    print("Actual Trexsim metrics:\n" + json.dumps(stored_result.get("metrics", {}), indent=2))
                    max_corr = stored_result.get("metrics", {}).get("maxCorrelation")
                    print("Formula novelty: unique canonical formula fingerprint in this database")
                    print("Maximum absolute daily P&L correlation with stored candidates: " +
                          (str(max_corr) if max_corr is not None else "unavailable"))
                    validation = json.loads(row.get("validation") or "{}")
                    validation_status = ("not recorded" if "errors" not in validation else
                                         "failed" if validation["errors"] else "passed")
                    print("Validation status: " + validation_status)
                    print("Validation details:\n" + json.dumps(validation, indent=2))
                    print("Full source code:\n" + row["code"])
                    print(f"Approve slow run: python main.py queue --approve {row['id']} --confirm 'SUBMIT {row['id']}'")
    finally:
        store.close()
    return 0


if __name__ == "__main__":
    # LLM output can contain unicode the Windows console encoding cannot map.
    for _stream in (sys.stdout, sys.stderr):
        if hasattr(_stream, "reconfigure"):
            _stream.reconfigure(errors="replace")
    sys.exit(main())
