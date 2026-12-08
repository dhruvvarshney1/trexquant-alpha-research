"""Ask the same bounded researcher to respond to actual rejection feedback."""
from researcher import research, result_metrics


def latest_rejection_parent(rows: list[dict]) -> dict | None:
    """Return the newest diagnosed candidate even when later rows are unfinished."""
    return next((row for row in reversed(rows)
                 if row.get("rejection") and row.get("status") in {"invalid", "failed", "rejected"}), None)


def optimize(config, history: list[dict], rejection: str, theme: str | None = None, *,
             parent_id: int | None = None, instruction: str | None = None):
    by_id = {item.get("id"): item for item in history}
    parent = by_id.get(parent_id, {})
    chain, node = set(), parent
    while node and node.get("id") not in chain:
        chain.add(node.get("id"))
        node = by_id.get(node.get("parent_id"))
    # Ancestors plus their other children: revisions branch from the best, so failed siblings matter too.
    lineage = [{"id": item.get("id"), "name": item.get("name"), "code": item.get("code"),
                "ir": (result_metrics(item.get("result")) or {}).get("ir"), "rejection": item.get("rejection")}
               for item in history if item.get("id") in chain or item.get("parent_id") in chain]
    feedback = {"parent_candidate_id": parent_id, "parent_code": parent.get("code"),
                "rejection_reason": rejection, "lineage": lineage,
                "mutation_instruction": "Generate a targeted variation that directly addresses this reason. Change one major design choice where possible and name it in mutation_choice. Keep other choices fixed where possible. Avoid changing only numeric constants when that formula family has already been tested, unless explicitly testing parameter sensitivity. Do not add unrelated signals or combine hypotheses without a distinct economic rationale."}
    candidate = research(config, history + [feedback], theme, instruction=instruction)
    history_entry = f"design choice: {candidate.mutation_choice}" if candidate.mutation_choice else "design choice not stated by model"
    return candidate.model_copy(update={"parent_candidate_id": parent_id,
                                        "mutation_history": candidate.mutation_history + [f"rejection: {rejection}", history_entry]})
