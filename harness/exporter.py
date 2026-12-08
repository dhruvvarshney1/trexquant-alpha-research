"""CSV and Markdown exports from persisted experiments."""
import csv
import json
from pathlib import Path

from evaluator import normalize_result


def export_csv(rows, path):
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    columns = ["id", "alpha_id", "created", "name", "family", "status", "simulation_status", "approval_status", "submission_status", "submission_timestamp", "parent_id", "mutation_history", "validation", "rejection", "result", "code"]
    with open(path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=columns, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(rows)


def export_candidates(rows, directory="data/candidates"):
    directory = Path(directory)
    directory.mkdir(parents=True, exist_ok=True)
    for row in rows:
        (directory / f"{row.get('alpha_id', row['id'])}.py").write_text(row["code"], encoding="utf-8")


def _metrics_summary(raw_result) -> str:
    """Render the parsed metric snapshot instead of the raw result blob."""
    if not raw_result:
        return "not simulated"
    result = json.loads(raw_result) if isinstance(raw_result, str) else raw_result
    metrics = {key: value for key, value in normalize_result(result).get("metrics", {}).items() if value is not None}
    return json.dumps(metrics, indent=2) if metrics else "simulated, but no metrics captured"


def export_markdown(rows, path):
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    lines = ["# Trexsim alpha research", ""]
    for row in rows:
        candidate = json.loads(row["candidate"])
        lines += [f"## {row['id']}. {row['name']} — {row['status']}", "", candidate["thesis"], "",
                  f"Family: {row['family']} · Simulation: {row.get('simulation_status', 'not_started')} · Approval: {row.get('approval_status', 'not_requested')} · Submission: {row.get('submission_status', 'not_submitted')} at {row.get('submission_timestamp') or '—'} · Rejection: {row.get('rejection') or '—'}", "",
                  f"Parent candidate: {row.get('parent_id') or 'none'}", f"Mutation history: {row.get('mutation_history') or '[]'}",
                  f"Validation: {row.get('validation') or '{}'}", "",
                  "```python", row["code"], "```", "", "Captured metrics:", "```json", _metrics_summary(row.get("result")), "```", ""]
    with open(path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
