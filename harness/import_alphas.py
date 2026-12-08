"""Import completed Trexsim runs from trexsim-alphas-new.md into SQLite."""
import argparse
import ast
import json
import re
from datetime import datetime
from pathlib import Path

from alpha_forge import FIELDS, canonical_fingerprint
from config import Config
from llm_client import Candidate
from store import Store


ENTRY = re.compile(
    r"<!-- alpha-tracker:uuid:(?P<uuid>[^>]+) -->\s*"
    r"<!-- alpha-meta:(?P<meta>\{.*?\}) -->\s*"
    r"## Alpha (?P<external_id>\d+)\s*\n\s*"
    r"\| IR \| Ret \| TVR \| DD \| IR/TVR \| Book \| Stocks \| Liq \| LiqN \|\s*\n"
    r"\|[^\n]+\|\s*\n\| (?P<values>[^\n]+) \|.*?"
    r"```python\s*\n(?P<code>.*?)\n```",
    re.DOTALL,
)


def import_file(path: Path, store: Store) -> tuple[int, int]:
    imported = skipped = 0
    text = path.read_text(encoding="utf-8")
    for match in ENTRY.finditer(text):
        meta = json.loads(match["meta"])
        raw = [value.strip() for value in match["values"].split("|")]
        metrics = dict(zip(("ir", "ret", "tvr", "dd", "irTvr", "booksize", "numStocks", "liq", "liqn"), raw))
        for key in ("ir", "ret", "tvr", "dd", "irTvr", "liq", "liqn"):
            metrics[key] = float(metrics[key].replace(",", ""))
        metrics["numStocks"] = metrics["numStocks"].replace(",", "")
        code = match["code"].strip()
        try:
            names = {node.id for node in ast.walk(ast.parse(code)) if isinstance(node, ast.Name)}
        except SyntaxError:
            names = set()
        candidate = Candidate(
            name=f"Trexsim {match['external_id']}", family="imported",
            thesis="Imported from a previously completed Trexsim run.",
            lookback=1, fields=sorted(names & FIELDS.keys()), code=code,
            failure_mode="Not recorded in source file.",
        )
        fingerprint = canonical_fingerprint(code)
        try:
            ident = store.add(candidate, fingerprint, "simulated")
        except ValueError:
            skipped += 1
            continue
        simulated_on = datetime.strptime(meta["simulatedOn"], "%B %d, %Y at %H:%M:%S").isoformat()
        result = {"status": "completed", "mode": meta.get("settings", {}).get("mode"),
                  "settings": meta.get("settings", {}), "metrics": metrics,
                  "external_alpha_id": match["external_id"], "source_uuid": match["uuid"],
                  "simulated_on": simulated_on, "source": str(path)}
        store.update(ident, "simulated", result, simulation_status="completed")
        imported += 1
    return imported, skipped


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", nargs="?", type=Path,
                        default=Path(__file__).resolve().parent.parent / "trexsim-alphas-new.md")
    args = parser.parse_args()
    config = Config.load()
    store = Store(config.database)
    try:
        imported, skipped = import_file(args.file, store)
        print(f"Imported {imported} completed runs; skipped {skipped} duplicate formulas.")
    finally:
        store.close()


if __name__ == "__main__":
    main()
