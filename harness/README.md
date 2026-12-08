# Trexsim Alpha Research Harness

A local, hypothesis-driven research loop for generating formulaic equity alphas, simulating them through the **visible Trexsim web UI**, scoring the results, and gating every submission behind explicit human approval.

The harness never simulates anything locally and never invents a metric. Trexsim is the authoritative execution environment; this tool generates formulas, drives a real browser to run them, and records exactly what Trexsim displayed.

- **Platform:** Windows / CMD or PowerShell
- **Style:** API-key LLM batch followed by feedback-driven revisions of those alphas
- **State:** SQLite is the single source of truth
- **Browser:** visible (non-headless) Chromium via Playwright, with a persistent local profile
- **LLM:** any OpenAI-compatible chat-completions endpoint

---

## What it does

- Generates one alpha hypothesis at a time via an LLM, constrained to a curated allowlist of Trexsim data fields and operators (`alpha_forge.FIELDS` / `OPERATORS`).
- Statically validates every formula before it touches the browser: AST allowlist, no imports/loops/comprehensions/function defs, no negative `ts_delay`, size and nesting limits, one assignment per line, final `alpha = ...`.
- Rejects duplicate formulas via a canonical SHA-256 fingerprint that ignores whitespace and local variable names.
- Runs fast-mode simulations in a **visible** Chromium window you sign into manually, then parses the result text/JSON that Trexsim itself renders.
- Normalizes captured metrics, computes daily P&L correlation against previously stored runs, and compares metrics against prior candidates with matching settings.
- Filters candidates against configurable hard constraints, then ranks survivors with a configurable weighted multi-metric score.
- Detects numeric-parameter variants of the same formula structure and reports the observed IR range (parameter-sensitivity penalty).
- Keeps rejection reasons, parent candidate IDs, and mutation history — and feeds them back into the next research prompt for targeted re-variation.
- Persists workflow, simulation, approval, and submission state as four independent tracks.
- Exports everything (CSV, Markdown, per-formula `.py` snapshots) from SQLite.
- Ships a standalone, standard-library-only generator (`alpha_forge.py`) that can also run offline against a curated template pack or against a local Ollama model.

## What it does **not** do

- It does **not** simulate strategies locally or reproduce Trexsim performance metrics (IR, turnover, drawdown, fitness, etc.). Those numbers come only from what Trexsim shows in the browser.
- It does **not** bypass authentication, CAPTCHAs, access controls, or platform limits; sign-in is always manual and done by you in the opened browser.
- It does **not** call undocumented Trexsim endpoints, and it does **not** store Trexsim credentials.
- It does **not** submit anything without an exact human confirmation phrase (`SUBMIT <id>`). Slow mode is fully blocked on the ordinary `simulate` command.
- It does **not** train models. Past experiments and outcomes are reused only as text in later prompts.
- It does **not** compute substitute metrics (no local out-of-sample split, no local return-stability estimate). If Trexsim does not supply a metric, it is simply unavailable.
- The field/operator allowlists are this project's curated reference set derived from local materials — **not** an authoritative Trexsim vendor schema.

---

## Requirements

| Component | Notes |
|---|---|
| Python 3.10+ | Uses `X \| Y` type syntax and `removeprefix` |
| `pydantic>=2.0` | Candidate schema validation (`llm_client.py`) |
| `playwright>=1.40` | Visible-browser automation (`browser_adapter.py`) |
| Chromium | Installed via `playwright install chromium` |
| An LLM API key | Any OpenAI-compatible `/chat/completions` endpoint |
| A Trexsim account | Authenticated manually in the browser window |

Dependencies are pinned loosely in [`../requirements.txt`](../requirements.txt).

## Setup

Run everything from this directory (`harness/`). Stateful paths (`data/experiments.db`, `.trexsim-browser/`) are anchored to this package directory, so they stay stable even if you invoke the CLI from elsewhere. Relative export paths passed on the command line are resolved against your current directory.

```powershell
# from trexquant-alpha\harness
py -m venv .venv
.\.venv\Scripts\Activate.ps1        # CMD: .venv\Scripts\activate.bat
pip install -r ..\requirements.txt
playwright install chromium
```

Create a `.env` file in this directory (there is no `.env.example`; a working `.env` may already exist):

```ini
LLM_BASE_URL=https://api.openai.com/v1
LLM_API_KEY=sk-...
LLM_MODEL=gpt-4o-mini
# optional second-pass reviewer:
LLM_REVIEWER_MODEL=
```

`.env` is git-ignored. The loader is a small local parser (`config._load_env`) that respects `#` comments and quoted values, and never overrides variables already set in the environment.

> **Note:** `researcher.py` looks for the scraped alpha archive at `trexsim-alphas-scraped.md` in the current directory first, then falls back to the repo root next to this package, so the novelty check works from `harness/` out of the box.

---

## How it works

### Architecture

| Module | Responsibility |
|---|---|
| `main.py` | CLI entry point; wires the four subcommands together |
| `config.py` | Loads `.env` into an immutable `Config` dataclass |
| `llm_client.py` | OpenAI-compatible JSON generation with bounded retries; defines the `Candidate` pydantic schema |
| `researcher.py` | Builds the research prompt (theme, field/operator allowlists, history, archive) and returns one candidate |
| `optimizer.py` | Turns the latest rejection into a targeted re-search request (parent + mutation instruction) |
| `alpha_forge.py` | Curated allowlists, AST validator, canonical fingerprinting, reference-archive parser; also a standalone CLI |
| `validator.py` | Size/complexity limits, lookback extraction, duplicate matching, parameter-family fingerprints, timing warnings |
| `browser_adapter.py` | Playwright visible-browser session: manual login, code insertion (Monaco/CodeMirror/textarea), simulate/submit, DOM snapshot |
| `simulator.py` | One simulation run through the browser; slow-mode approval and submission confirmation checks |
| `evaluator.py` | Metric normalization, history comparison, hard-constraint evaluation, weighted scoring |
| `correlation.py` | Pearson correlation of daily P&L series embedded in the Trexsim result |
| `submission_manager.py` | Approval token, queue ranking, parameter-sensitivity summary, the gated slow-mode submission flow |
| `store.py` | SQLite persistence: schema, migrations, status transitions, stable `alpha_id` |
| `exporter.py` | CSV, Markdown, and `data/candidates/<alpha_id>.py` snapshots |
| `logger.py` | Structured JSON lifecycle events on stderr (`research_stored`, `simulation_started`/`_finished`/`_failed`, `submission_confirmed`, `exported`); stdout stays reserved for machine-readable command output, and prompts/credentials are never logged |
| `loop.py` | Subprocess driver that chains `research` → `simulate --mode fast` until IR clears the threshold, then stops for human approval |

### Data flow

```
research ──► LLM (one candidate) ──► AST validate + fingerprint ──► SQLite (status: generated | invalid)
                                                              │
simulate <id> ──► re-validate + dup-check ──► visible Chromium ──► parse Trexsim result
                                                              │
                    correlation vs history ◄──────────────────┘
                    evaluator hard constraints ──► awaiting_review | rejected | failed
                                                              │
queue ──► hard constraints + SCORE_WEIGHTS_JSON ranking ──► approval list
queue --approve <id> --confirm "SUBMIT <id>" ──► slow-mode run + submission confirmation
                                                              │
export ──► CSV + Markdown + data/candidates/*.py
```

### Status tracks

Four independent tracks are stored per experiment, so a candidate can be, for example, `simulated` but `not_submitted`.

| Track | Values | Who changes it |
|---|---|---|
| `status` | `generated`, `invalid`, `awaiting_review`, `rejected`, `failed`, `simulated`, `approved`, `submission_pending`, `submission_attempted`, `submission_confirmed`, `submission_uncertain` (plus legacy `screened`, accepted from older databases) | CLI transitions only |
| `simulation_status` | `not_started` → `running` → `completed` / `failed` / `incomplete` | browser adapter + simulator |
| `approval_status` | `not_requested`, `pending`, `approved` | only `queue --approve` sets `approved` |
| `submission_status` (+ timestamp) | `not_submitted`, `attempted`, `uncertain`, `confirmed` | submission manager |

Rejection reasons (validation errors, simulator exceptions, evaluator cutoffs) are written to the `rejection` column and injected into the next research prompt. Passing `rejection=None` or `""` preserves the previous reason; erasing it requires the explicit `clear_rejection=True` flag, which the CLI uses after a clean re-run or confirmed submission. A row that lands in `invalid`, `failed`, or `rejected` also has its `approval_status` reset to `not_requested`, and a failed submission attempt returns it to `pending`, so stale approvals never linger.

### Identity and deduplication

- Every formula gets a **canonical fingerprint**: comments and whitespace stripped, local variables renamed to `local0, local1, ...`, then SHA-256. Renaming variables does not create a "new" formula.
- The external `alpha_id` is `SHA256("trexsim-alpha-v1:" + fingerprint)` — stable across databases and insertion order. The integer SQLite `id` is only the local CLI key.
- A second fingerprint (`parameter_family_fingerprint`) zeroes out all numeric literals, so window-length tweaks of the same structure are grouped as variants and used for the parameter-sensitivity metric.

### Browser adapter details

- Launches `chromium.launch_persistent_context(profile, headless=False)` under `.trexsim-browser/`, so your login survives across runs.
- Detects a login page and can fill one visible Trexsim username/password form using `TREXSIM_USERNAME` and `TREXSIM_PASSWORD` from `.env`; multi-step or unrecognized login pages keep the manual sign-in fallback.
- Inserts code by targeting Monaco (`monaco.editor.getEditors`), CodeMirror (`.CodeMirror.setValue`), or a plain textarea/contenteditable — then **reads the editor back and verifies it matches**, failing otherwise.
- Waits for a *fresh* completion signature (uuid/id/timestamp/stats/text) rather than trusting a static status string, so stale results are never recorded as new runs.
- All CSS selectors are searched across open shadow roots. Every required selector fails closed with an explicit "Set TREXSIM_..._SELECTOR" error if blank.

---

## Commands

All commands run from `harness/` and print JSON to stdout (errors to stderr).

### 1. Generate a hypothesis

```powershell
python main.py research
python main.py research --prompt "focus on mean-reversion pairs within the same subindustry"
```

Uses the next research theme (rotating through `RESEARCH_THEMES`) unless the most recent rejected experiment makes it a targeted optimization — in which case `optimizer.optimize` is used and the prompt includes the parent code, rejection reason, and a "change one major design choice" instruction. `--prompt` adds a `User direction: ...` clause to either path (capped at 2000 characters), steering the family, universe, or market condition to research.

The candidate is validated, fingerprinted, and inserted into SQLite. On success it is also written to `data/candidates/<alpha_id>.py`. Output JSON includes the candidate, `validation_errors`, and non-blocking `timing_warnings` (zero/non-literal `ts_delay`, earnings-countdown fields). Two metadata mismatches are corrected automatically instead of failing the row: an understated `lookback` is raised to the formula window, and declared `fields` are completed with the fields actually used in the code (names outside the allowlist are dropped) — both recorded as warnings.

If `LLM_REVIEWER_MODEL` is set, a second LLM pass reviews the draft for syntax, field support, causality, and thesis/code consistency before it is stored.

Exit code `2` means the formula was a duplicate and nothing was inserted; exit code `3` means the LLM call failed after retries (message on stderr, no partial row).

### 2. Simulate (fast mode)

```powershell
python main.py simulate <id> --mode fast
```

Eligible statuses: `generated`, `awaiting_review`, `failed`, `rejected`, `simulated`, `invalid` (and legacy `screened`), so a rejected or previously simulated candidate can be re-tested after loosening cutoffs. The command re-validates, checks for duplicate formulas, opens the visible browser, inserts the code, selects fast mode, clicks Simulate, and waits for a fresh completed result. The current experiment is excluded from its own correlation and comparison baselines.

On completion it computes `maxCorrelation` against every stored prior run, attaches parameter-sensitivity and per-candidate comparison records, normalizes metrics, and applies the evaluator. Resulting status:

| Outcome | Status |
|---|---|
| Missing required metrics / incomplete capture | `failed` |
| Passed, fast mode | `awaiting_review` (approval_status → `pending`) |
| Failed a hard constraint | `rejected` |
| Passed, slow mode | `simulated` |

**Slow mode is intentionally blocked here:**

```powershell
python main.py simulate <id> --mode slow
# PermissionError: Slow Trexsim runs may auto-submit; use queue --approve with exact confirmation
```

### 3. Review the approval queue

```powershell
python main.py queue
```

Requires `SCORE_WEIGHTS_JSON` with **at least one non-IR metric** — this is a deliberate guard against ranking on in-sample IR alone. For every eligible candidate the command prints the thesis, rationale, actual Trexsim metrics, correlation, validation details, and full source, plus the exact approval command to copy.

A candidate is listed only if it passes hard constraints **and** every metric named in the scoring weights is present. `parameter_ir_range` (negative weight) penalizes parameter-fragile formulas.

### 4. Approve and submit (slow mode)

```powershell
python main.py queue --approve <id> --confirm "SUBMIT <id>"
```

The confirmation phrase must match exactly. This is the only path to a slow-mode run. It transitions `approved → submission_pending → submission_attempted`, runs the simulation, then requires a **fresh visible submission confirmation** from the page before recording `submission_confirmed`. Any failure leaves the row in `submission_uncertain` (if a result snapshot exists) or back in `awaiting_review`.

`TREXSIM_SLOW_SUBMIT_BEHAVIOR` must be explicitly `auto` (site auto-submits a slow run) or `button` (a separate submit button is clicked); the default `unknown` blocks all slow runs.

### 5. Export

```powershell
python main.py export
python main.py export --csv data/experiments.csv --markdown data/experiments.md
```

Regenerates `data/experiments.csv`, `data/experiments.md`, and the `data/candidates/<alpha_id>.py` snapshots from SQLite. The Markdown report renders a parsed metrics summary per experiment (not the raw result blob). Exports are derived read-only artifacts — never edit them, edit the database or re-run the CLI.

### 6. Standalone generator (`alpha_forge.py`)

A separate, standard-library-only tool (no pydantic, no Playwright, no SQLite). Useful for offline brainstorming or for using a local Ollama model instead of a cloud LLM.

```powershell
# 6 candidates, any family, via local Ollama (falls back to templates if Ollama is down)
python alpha_forge.py --count 6 --family all

# offline curated templates only
python alpha_forge.py --count 4 --family peer-stat-arb --backend templates

# novelty-check against the scraped archive + a persistent ledger
python alpha_forge.py --count 6 --reference-db ..\trexsim-alphas-scraped.md --ledger ..\alpha_ledger.jsonl
```

Outputs a Markdown batch to `alpha_candidates.md` and appends fingerprints to `alpha_ledger.jsonl` (disable with `--no-ledger`). Defaults: model `ornith-1.5:9b`, endpoint `http://localhost:11434/api/generate`.

This tool **does not** simulate or claim IR — every candidate is marked `generated; not simulated`.

Research families: `all`, `peer-stat-arb`, `liquidity`, `intraday`, `residual`, `event`, `fundamental`, `volatility`, `seasonality`, `momentum-reversal`.

### 7. LLM batch and revision loop (`loop.py`)

Chains the whole screen loop without a human in the middle, and **stops before anything is submitted**:

```powershell
python loop.py                          # creates the configured batch, then revises each lineage
python loop.py --pause 5                # optional pacing override
python loop.py --prompt "focus on intraday reversal within an industry"
```

Set `INITIAL_ALPHA_COUNT` and `MAX_REVISIONS` in `.env` to choose batch size and the revision limit per starting alpha; these override the `config.py` defaults. Set `Config.min_ir` in `config.py` to change the target. The loop requires `LLM_BACKEND=openai` and `LLM_API_KEY` in `.env`; it does not fall back to Ollama.
For automatic account login, set `TREXSIM_USERNAME` and `TREXSIM_PASSWORD` in `harness/.env`; credentials are never printed. The adapter only submits them to a `trexsim.com` host.

`--prompt` is forwarded to every `research` call in the loop — including the targeted re-optimizations after rejections — so all iterations stay on your chosen direction.

The loop creates all starting alphas with the configured API-key LLM before running them. It then fast-runs each alpha and revises only that lineage using the exact failed experiment as parent. It does not create unrelated candidates after the starting batch. `max_revisions` applies independently to each starting alpha.

For each starting alpha:

1. `research --fresh` creates it through the configured API-key LLM.
2. `simulate <id> --mode fast` runs it in the visible browser with `MIN_IR` enforced.
3. If it misses the goal, `research --parent-id <id>` makes a targeted revision from its recorded feedback.

Exit codes: `0` = qualifying alpha registered as `awaiting_review` (approval_status `pending`); `1` = starting alpha lineages exhausted or a browser/Trexsim configuration problem; `3` = API-key LLM failure.

The loop never calls `queue --approve`, never runs slow mode, and never submits. Slow runs and submissions stay behind the explicit human confirmation described above. Browser/login/selector problems abort the loop immediately and are **not** stored as the row's rejection — only real formula outcomes (failed runs, weak IR) feed the next optimization prompt.

---

## Configuration reference

Everything is set via `.env` (or real environment variables, which win). Defaults shown in brackets.

### LLM

| Variable | Default | |
|---|---|---|
| `LLM_BACKEND` | `openai` | `openai` = any OpenAI-compatible endpoint (NVIDIA, OpenAI, …); `ollama` = local `/api/chat`. Blank means `openai` |
| `LLM_BASE_URL` | `https://api.openai.com/v1` | For `ollama`: `http://localhost:11434` (a trailing `/v1` is stripped) |
| `LLM_API_KEY` | *(empty)* | Required for `openai` backend; not used by `ollama` |
| `LLM_MODEL` | `gpt-4o-mini` | For `ollama`: a local tag, e.g. `ornith-1.5:9b` |
| `LLM_REVIEWER_MODEL` | *(empty)* | Optional second-pass reviewer (any model on the same backend) |
| `LLM_TEMPERATURE` | `0.7` | |
| `LLM_MAX_TOKENS` | `1600` | Completion budget (`num_predict` on ollama); reasoning models need ≥ 6000 |
| `LLM_NUM_CTX` | `8192` | Ollama only: context window sent as `options.num_ctx` (Ollama's own default of 4096 is too small for the research prompt) |
| `LLM_TIMEOUT` | `60` | Seconds per request; raise it (e.g. `600`) for slow local models |
| `LLM_RETRIES` | `2` | Clamped to 0–5, exponential backoff |
| `LLM_JSON_MODE` | `1` | `openai`: sends `response_format: json_object` (set `0` if your server rejects it). `ollama`: sends `format: "json"` and `think: false` automatically |
| `RESEARCH_THEMES` | momentum-reversal, volatility, liquidity, fundamental, event, intraday | Comma-separated rotation |
| `INITIAL_ALPHA_COUNT` | `20` | Starting alphas generated before fast runs begin |
| `MAX_REVISIONS` | `10` | Feedback-based revisions allowed per starting alpha |

### Local Ollama

```powershell
# in .env
LLM_BACKEND=ollama
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=ornith-1.5:9b
LLM_REVIEWER_MODEL=ornith-1.5:9b   # or blank to skip the review pass
```

The `ollama` backend needs no API key, disables thinking (`think: false`) so models spend tokens on the JSON instead of reasoning, and tolerates fenced/prose-wrapped JSON. The first call after a cold start loads the model (a 9B model can take minutes and may drop the connection — the client retries automatically); allow a larger `LLM_TIMEOUT` for local generation.

### Storage and browser

| Variable | Default | |
|---|---|---|
| `RESEARCH_DB` | `data/experiments.db` | Parent folder auto-created |
| `TREXSIM_BROWSER_PROFILE` | `.trexsim-browser` | Persistent Chromium profile |
| `TREXSIM_ALPHA_URL` | `https://www.trexsim.com/trexsim/pysim/alpha/` | |

### Trexsim page selectors

The adapter searches open shadow roots. The extension's extraction parser is loaded
automatically from `extension/extraction/trexsim-parser.js` when the unpacked
extension is not already present in the browser. It reads `#react-context` first
and falls back to the visible CodeMirror editor and metrics panel, so result,
error, completion, and context selectors are not needed for normal simulation.
You must still inspect the logged-in alpha page and set selectors for the editor,
mode control, and Simulate button.

| Variable | Purpose |
|---|---|
| `TREXSIM_EDITOR_SELECTOR` | Code editor container (Monaco / CodeMirror / textarea) |
| `TREXSIM_SIMULATE_BUTTON_SELECTOR` | The Simulate button |
| `TREXSIM_MODE_CONTROL_SELECTOR` | Fast/slow control. May use `{mode}` and `{value}` placeholders for radios/buttons; for a `<select>`, point at the select itself |
| `TREXSIM_FAST_MODE_VALUE` / `TREXSIM_SLOW_MODE_VALUE` | `fast` / `slow` |
| `TREXSIM_RESULT_SELECTOR` | Legacy fallback for visible result text; optional with the extension parser |
| `TREXSIM_ERROR_SELECTOR` | Legacy fallback for visible error/alert text; optional with the extension parser |
| `TREXSIM_COMPLETE_SELECTOR` | Legacy fallback for completion detection; optional with the extension parser |
| `TREXSIM_CONTEXT_SELECTOR` | Legacy fallback for JSON result context; optional with the extension parser |
| `TREXSIM_SLOW_SUBMIT_BEHAVIOR` | `unknown` (default, blocks slow) \| `auto` \| `button` |
| `TREXSIM_SUBMIT_BUTTON_SELECTOR` | Required when behavior is `button` |
| `TREXSIM_SUBMITTED_SELECTOR` | Fresh visible submission confirmation (always required for slow) |

### Formula limits

| Variable | Default | |
|---|---|---|
| `MAX_FORMULA_CHARS` | `4000` | |
| `MAX_FORMULA_LINES` | `40` | |
| `MAX_AST_NODES` | `300` | |
| `MAX_AST_DEPTH` | `24` | |

### Hard constraints (blank = no cutoff)

| Variable | Direction |
|---|---|
| `MIN_IR` | minimum |
| `MIN_FITNESS` | minimum (only enforced when set; fitness is not otherwise required) |
| `MAX_DRAWDOWN` | maximum |
| `MAX_TURNOVER` | maximum |
| `MIN_IR_TVR` | minimum |
| `MAX_CORRELATION` | maximum, applied to the harness-computed `maxCorrelation` |

`ret` and `ir` are always required; every other metric (`dd`, `tvr`, `irTvr`, `fitness`) is required only when a cutoff for it is configured. Missing required metrics mark a simulation incomplete (status `failed`) so partial captures are never qualified.

### Extra metrics and scoring

```ini
# JSON objects keyed by the EXACT metric names Trexsim shows in your authenticated results
METRIC_MINIMUMS_JSON={"some_verified_metric": 0.5}
METRIC_MAXIMUMS_JSON={"some_other_metric": 100}

# Weighted sum used only to rank hard-constraint survivors.
# Must contain at least one metric besides "ir". Negative weights penalize higher values.
SCORE_WEIGHTS_JSON={"ir": 1.0, "tvr": -0.3, "dd": -0.5, "parameter_ir_range": -0.2}
```

Available synthetic keys computed by the harness (not by Trexsim): `maxCorrelation`, `parameter_variant_count` (number of *other* comparable parameter variants — 0 means only this formula has been tested), `parameter_ir_range` (IR spread across the whole comparable family), and `researchScore`.

Example minimal scoring config that unlocks the queue:

```ini
SCORE_WEIGHTS_JSON={"ir": 1.0, "tvr": -0.5}
```

---

## Formula language

Generated code is a restricted Python subset evaluated by Trexsim, not locally. The validator enforces:

- Only simple assignments, one per physical line, no semicolons.
- Final line must be `alpha = ...`, assigned exactly once.
- Only allowlisted fields (`ret1`, `close`, `volume`, `subindustry`, `trading_days_until_next_earnings_announcement`, first/last-hour intraday fields, …) and operators (`cs_rank`, `cs_zscore`, `cs_indneut`, `ts_mean`, `ts_zscore`, `ts_delay`, `ts_corr_binary`, `at_signlog`, …).
- A small `np` subset only: `where`, `exp`, `log`, `sqrt`, `clip`, `full`, `nan`, `inf`, `zeros`, `maximum`, `minimum`, `isfinite`, `abs`, `sign`, `tanh` — plus `.astype`.
- No imports, loops, comprehensions, lambdas, function definitions, attribute chains, subscripts beyond `.astype`, or any other statement type.
- `ts_delay` with a negative or non-literal offset is rejected outright (forward-looking data).
- Locals must be assigned before use.

Non-blocking **timing warnings** are emitted for `ts_delay(..., 0)` and for earnings-countdown fields (point-in-time availability must be verified by a human). They never block a run.

---

## Tests

The 49-test suite lives in `tests/test_harness.py` and covers validation, causality, deduplication, evaluation/correlation, history comparison, queue scoring, parameter sensitivity, submission gating, browser login/completion detection, export behavior, LLM client behavior (OpenAI and Ollama backends, truncation, JSON salvage, retries), research/loop CLI wiring, infra-vs-formula failure classification, and regressions for the fixed defects. No network, no browser, no real LLM.

```powershell
# from trexquant-alpha\harness — PYTHONPATH must include this directory
$env:PYTHONPATH="."          # CMD: set PYTHONPATH=.
python -m unittest discover -s tests -v
```

Expected: `Ran 49 tests ... OK`.

---

## Typical session

```powershell
# 1. generate a few candidates
python main.py research
python main.py research
python main.py research

# 2. screen each one in fast mode (sign in once in the opened browser)
python main.py simulate 1 --mode fast
python main.py simulate 2 --mode fast
python main.py simulate 3 --mode fast

# 3. rank the survivors
python main.py queue

# 4. submit the best one (slow mode + explicit confirmation)
python main.py queue --approve 1 --confirm "SUBMIT 1"

# 5. export a record
python main.py export
```

To iterate on a rejection, just run `research` again — the harness notices the most recent diagnosed failure and requests a focused variation, recording the parent and mutation history.

---

## Repository layout

```
trexquant-alpha/
├── harness/                  ← this package (run everything from here)
│   ├── main.py               CLI: research | simulate | export | queue
│   ├── alpha_forge.py        allowlists, validator, fingerprints + standalone CLI
│   ├── loop.py               autonomous generate → fast-simulate → refine driver
│   ├── browser_adapter.py    visible Playwright session
│   ├── config.py             .env → Config
│   ├── correlation.py        daily P&L Pearson correlation
│   ├── evaluator.py          normalization, cutoffs, scoring
│   ├── exporter.py           CSV / Markdown / .py snapshots
│   ├── llm_client.py         OpenAI-compatible client + Candidate schema
│   ├── logger.py             structured JSON logging
│   ├── optimizer.py          rejection-driven re-search
│   ├── researcher.py         prompt construction
│   ├── simulator.py          one browser run
│   ├── store.py              SQLite source of truth
│   ├── submission_manager.py approval token, queue, gated submission
│   ├── validator.py          limits, lookback, duplicates, timing warnings
│   ├── tests/                unit tests (no browser / no network)
│   └── data/                 experiments.db, exports, candidates/
├── extension/                older browser-extension extraction (historical reference)
├── requirements.txt
├── trexsim-alphas-scraped.md scraped alpha archive used for novelty checks
├── data_description.csv      field documentation
└── prompt-guide.md           Trexsim formula language guide
```

---

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| `Set TREXSIM_..._SELECTOR after inspecting the authenticated page` | A required selector is blank. Log in manually, inspect the page, fill in `.env`. The adapter fails closed by design. |
| `Mode selector must match exactly one element` | `TREXSIM_MODE_CONTROL_SELECTOR` is too broad (or too narrow). Use `{mode}`/`{value}` placeholders if needed. |
| `Trexsim editor does not contain the generated code` | The editor selector points at the wrong element or multiple editors match. |
| `Local Ollama generation failed` (alpha_forge) | Ollama isn't running. Start it, or use `--backend templates`. |
| `Configure SCORE_WEIGHTS_JSON with at least one metric besides in-sample IR` | Intentional. Set e.g. `SCORE_WEIGHTS_JSON={"ir": 1.0, "tvr": -0.5}`. |
| `Slow Trexsim runs may auto-submit` | Intentional. Slow runs only go through `queue --approve ... --confirm "SUBMIT <id>"`. |
| `candidate correlation ... exceeds ...` | Raise `MAX_CORRELATION`, or treat it as a genuine redundancy signal. |
| `No new candidates passed deduplication` | The ledger/fingerprint set already contains these formulas. Change family or ledger path. |
| `Duplicate formula; already recorded.` (research) | Exit code 2; a formula-equivalent candidate already exists in SQLite. |
| `Research generation failed: ...` (research) | Exit code 3; the LLM endpoint errored or returned invalid JSON. `response truncated at LLM_MAX_TOKENS=...` / `no usable content` means a reasoning model spent its completion budget on reasoning — raise `LLM_MAX_TOKENS` (1600 is too small for `gpt-oss-20b`-class models; 6000 works) or use a non-reasoning model. Otherwise check `LLM_BASE_URL`/`LLM_API_KEY`, or set `LLM_JSON_MODE=0` if your server rejects `response_format`. |
| `Alpha N is not in the approval queue` (queue --approve) | The id has no stored result, is not in a queue-eligible status, or failed the score. Run `queue` to see current candidates. |
| Tests: `ImportError: Start directory is not importable` | Set `PYTHONPATH=.` in this directory first (see Tests). |

---

## Boundaries and limitations

- **Trexsim is authoritative.** The harness captures and normalizes what Trexsim displays; it never fabricates or back-fills metrics. Failed runs keep their captured snapshot too.
- **Correlation is a redundancy check, not a Trexsim metric.** `maxCorrelation` is computed locally from Trexsim-provided daily P&L series (`simresdata`). Metric deltas against history are only shown when mode, region, universe, neutralization, and delay all match.
- **Selectors are unverified against the live authenticated page.** The URL was only reachable up to the login/terms page. The `extension/` directory and `extension/trexsim.html` describe an older extraction implementation and fixture — they are *not* proof of current selectors. Configure every `TREXSIM_*_SELECTOR` from your own logged-in session.
- **Slow-mode submission behavior is unverified.** Local guide claims about automatic slow-run submission have not been live-verified. Set `TREXSIM_SLOW_SUBMIT_BEHAVIOR=auto` only after you have confirmed the site auto-submits; use `button` otherwise. Both require `TREXSIM_SUBMITTED_SELECTOR` to detect a *fresh* confirmation. Simulation completion and submission confirmation are recorded as separate facts.
- **Allowlists are curated, not official.** They are derived from this project's local materials (`data_description.csv`, scraped alphas). Fields may be missing or mislabelled relative to the real Trexsim schema.
- **Prompt-based learning only.** History and rejection reasons are re-injected into prompts; nothing is fine-tuned, and there is no guarantee the model follows every lesson.
- **No secrets are stored or logged.** Credentials never leave the browser session you signed into; the logger explicitly excludes prompts and keys.
