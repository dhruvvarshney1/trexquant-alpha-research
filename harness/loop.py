#!/usr/bin/env python3
"""Generate an API-LLM batch, then fast-run and revise only those lineages."""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import queue
import threading
import time
from pathlib import Path

from browser_adapter import is_infra_error
from config import Config

HARNESS = Path(__file__).resolve().parent


class ProgressWindow:
    """Small live log window; console output remains available as a fallback."""
    def __init__(self):
        self.messages = queue.Queue()
        self.thread = threading.Thread(target=self._run, daemon=True)
        self.thread.start()

    def show(self, message: str) -> None:
        self.messages.put(message)

    def _run(self) -> None:
        try:
            import tkinter as tk
            root = tk.Tk()
            root.title("Alpha research")
            root.geometry("440x240")
            root.resizable(False, False)
            output = tk.Text(root, wrap="word", state="disabled", padx=8, pady=8)
            output.pack(fill="both", expand=True)

            def drain():
                while not self.messages.empty():
                    message = self.messages.get_nowait()
                    output.configure(state="normal")
                    output.insert("end", message + "\n\n")
                    lines = int(output.index("end-1c").split(".")[0])
                    if lines > 80:
                        output.delete("1.0", f"{lines - 60}.0")
                    output.configure(state="disabled")
                    output.see("end")
                root.after(200, drain)

            root.after(200, drain)
            root.mainloop()
        except Exception:
            return


def short_candidate(candidate: dict, revision: bool = False) -> str:
    data = candidate.get("candidate") or {}
    label = "Revision" if revision else "Starting alpha"
    detail = data.get("mutation_choice") or data.get("thesis") or data.get("rationale") or ""
    detail = " ".join(str(detail).split())
    if len(detail) > 220:
        detail = detail[:217] + "..."
    return f"{label} #{candidate['id']}: {data.get('name', '')}\n{detail}"


def run_cli(*args: str, min_ir: float | None = None) -> subprocess.CompletedProcess:
    env = dict(os.environ)
    if min_ir is not None:
        env["MIN_IR"] = str(min_ir)
    return subprocess.run([sys.executable, "main.py", *args], capture_output=True,
                          text=True, env=env, cwd=HARNESS)


def parse_json(stdout: str) -> dict | None:
    try:
        parsed = json.loads(stdout)
    except json.JSONDecodeError:
        return None
    return parsed if isinstance(parsed, dict) else None


def qualifies(payload: dict, min_ir: float) -> bool:
    metrics = (payload.get("result") or {}).get("metrics") or {}
    ir = metrics.get("ir")
    return bool(payload.get("eligible")) and isinstance(ir, (int, float)) and not isinstance(ir, bool) and ir >= min_ir


def pick_sources(config, count: int) -> list[int]:
    """Best-IR experiments not yet used as a parent, one per formula family so lineages differ."""
    from researcher import result_metrics
    from store import Store
    from validator import parameter_family_fingerprint
    store = Store(config.database)
    try:
        rows = store.rows()
    finally:
        store.close()
    used = {row["parent_id"] for row in rows if row["parent_id"]}
    scored = []
    for row in rows:
        ir = (result_metrics(row["result"]) or {}).get("ir")
        if isinstance(ir, (int, float)) and not isinstance(ir, bool) and row["id"] not in used:
            scored.append((ir, row))
    picked, families = [], set()
    for _, row in sorted(scored, key=lambda item: -item[0]):
        family = parameter_family_fingerprint(row["code"])
        if family not in families:
            families.add(family)
            picked.append(row["id"])
            if len(picked) == count:
                break
    return picked


def _safe_output() -> None:
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(errors="replace")


def main(argv=None) -> int:
    _safe_output()
    config = Config.load()
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--pause", type=float, default=2.0,
                        help="Seconds to wait between runs (default: 2)")
    parser.add_argument("--prompt", default=None,
                        help="Direction for starting alphas and their revisions")
    parser.add_argument("--fresh", action="store_true",
                        help="Invent starting alphas from scratch instead of varying the best stored formulas")
    args = parser.parse_args(argv)
    if config.backend != "openai" or not config.api_key:
        print("Set LLM_BACKEND=openai and LLM_API_KEY in .env; the loop requires the API-key LLM.",
              file=sys.stderr)
        return 3
    if config.initial_alpha_count < 1 or config.max_revisions < 0:
        parser.error("Config.initial_alpha_count must be >= 1 and Config.max_revisions must be >= 0")

    prompt_args = ["--prompt", args.prompt] if args.prompt else []
    window = ProgressWindow()
    seeds: list[tuple[int, str]] = []
    window.show(f"Creating {config.initial_alpha_count} starting alphas with {config.model}.")
    print(f"Creating {config.initial_alpha_count} starting alphas with {config.model}.", flush=True)
    # Spare sources let a duplicate variant move on to the next proven formula.
    sources = [] if args.fresh else pick_sources(config, config.initial_alpha_count * 3)
    for number in range(1, config.initial_alpha_count + 1):
        window.show(f"Generating starting alpha {number}/{config.initial_alpha_count}...")
        print(f"[create {number}/{config.initial_alpha_count}]", flush=True)
        for _ in range(3):
            source = sources.pop(0) if sources else None
            if source is not None:
                print(f"  varying stored alpha #{source}", flush=True)
            created = run_cli("research", *(["--seed-id", str(source)] if source is not None else ["--fresh"]),
                              *prompt_args)
            if created.returncode == 2:
                continue
            if created.returncode == 3:
                print("LLM generation failed after retries:\n" + created.stderr, file=sys.stderr)
                return 3
            candidate = parse_json(created.stdout)
            if created.returncode != 0 or candidate is None:
                print("Alpha creation failed:\n" + created.stderr, file=sys.stderr)
                return 1
            name = (candidate.get("candidate") or {}).get("name", "")
            seeds.append((candidate["id"], name))
            window.show(short_candidate(candidate))
            print(f"  starting alpha #{candidate['id']} {name!r}", flush=True)
            break
        else:
            print("Could not generate a unique starting alpha after 3 attempts.", file=sys.stderr)
            return 1

    for seed_id, seed_name in seeds:
        current_id, current_name = seed_id, seed_name
        best_id, best_ir = None, None
        for revision in range(config.max_revisions + 1):
            window.show(f"Fast-running alpha #{current_id}; lineage #{seed_id}, revision {revision}/{config.max_revisions}.")
            print(f"[alpha #{seed_id} revision {revision}/{config.max_revisions}] fast run #{current_id}",
                  flush=True)
            simulation = run_cli("simulate", str(current_id), "--mode", "fast", min_ir=config.min_ir)
            if simulation.returncode != 0:
                if is_infra_error(simulation.stderr):
                    print("Browser/Trexsim configuration problem; fix it and rerun the loop:\n"
                          + simulation.stderr, file=sys.stderr)
                    return 1
                lines = simulation.stderr.strip().splitlines()
                reason = lines[-1] if lines else "unknown failure"
                window.show(f"Fast run failed: {reason}")
                print(f"  fast run failed: {reason}", flush=True)
            else:
                payload = parse_json(simulation.stdout) or {}
                metrics = (payload.get("result") or {}).get("metrics") or {}
                reasons = payload.get("reasons") or []
                window.show(f"Fast run result: IR={metrics.get('ir')}; {', '.join(reasons) if reasons else 'no rejection reasons'}")
                print(f"  fast run: IR={metrics.get('ir')} reasons={reasons or ['ok']}", flush=True)
                ir = metrics.get("ir")
                if isinstance(ir, (int, float)) and not isinstance(ir, bool) and (best_ir is None or ir > best_ir):
                    best_id, best_ir = current_id, ir
                if qualifies(payload, config.min_ir):
                    window.show(f"Goal reached by alpha #{current_id}.")
                    print(f"\nREGISTERED: experiment #{current_id} ({current_name!r}) passed IR >= {config.min_ir} and awaits human approval.")
                    print("  status: awaiting_review (approval_status=pending)")
                    print("  next: python main.py queue")
                    print(f'  after review: python main.py queue --approve {current_id} --confirm "SUBMIT {current_id}"')
                    return 0
            if revision == config.max_revisions:
                break
            if args.pause:
                time.sleep(args.pause)
            # Hill-climb: revise the lineage's best result, not a worse latest attempt.
            parent_id = best_id if best_id is not None else current_id
            if parent_id != current_id:
                print(f"  revising best so far #{parent_id} (IR={best_ir})", flush=True)
            window.show(f"Requesting LLM revision of alpha #{parent_id} from its recorded feedback...")
            revised = run_cli("research", "--parent-id", str(parent_id), *prompt_args)
            if revised.returncode == 3:
                print("LLM revision failed after retries:\n" + revised.stderr, file=sys.stderr)
                return 3
            if revised.returncode == 2:
                print("Revision duplicated a recorded formula; ending this alpha lineage.", flush=True)
                break
            candidate = parse_json(revised.stdout)
            if revised.returncode != 0 or candidate is None:
                print("Alpha revision failed:\n" + revised.stderr, file=sys.stderr)
                return 1
            current_id = candidate["id"]
            current_name = (candidate.get("candidate") or {}).get("name", "")
            window.show(short_candidate(candidate, revision=True))
            print(f"  revised alpha #{current_id} {current_name!r}", flush=True)

    print(f"All {len(seeds)} starting alphas exhausted their revision limits without IR >= {config.min_ir}.",
          file=sys.stderr)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
