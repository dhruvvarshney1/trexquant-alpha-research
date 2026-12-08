# TrexSim Alpha Harness

## Configure

The batch and revision values are listed in `.env` beside the LLM settings. They override the defaults in `config.py` when present. Edit these `.env` values to control the batch. To make `config.py` control them instead, remove the corresponding `.env` entries.

```python
initial_alpha_count: int = 20 # starting alphas created before any fast runs
min_ir: float | None = 0.071
max_revisions: int = 10       # revisions allowed for each starting alpha
```

The matching `.env` entries are `INITIAL_ALPHA_COUNT=20` and `MAX_REVISIONS=10`.

Put the API and TrexSim login settings in `.env`. Use your current, unrevoked API key; do not commit this file.

```dotenv
LLM_BACKEND=openai
LLM_BASE_URL=https://integrate.api.nvidia.com/v1
LLM_API_KEY=<your-current-api-key>
LLM_MODEL=nvidia/nemotron-3-super-120b-a12b
LLM_REVIEWER_MODEL=nvidia/nemotron-3-super-120b-a12b
TREXSIM_USERNAME=<your-TrexSim-username>
TREXSIM_PASSWORD=<your-TrexSim-password>
```

The loop requires `LLM_BACKEND=openai` and `LLM_API_KEY`. It uses `LLM_BASE_URL` and `LLM_MODEL` for generation; `LLM_REVIEWER_MODEL` enables a separate review call.

`LLM_RETRIES` is only for retrying failed API requests. `MAX_REVISIONS` controls how many alpha formula revisions are generated from fast-run feedback.

## Run the configured loop

From PowerShell:

```powershell
Set-Location C:\Users\dhruv\code\trexquant-alpha\harness
C:\Users\dhruv\anaconda\python.exe .\loop.py
```

The loop creates the full starting batch with the API-key LLM, then fast-runs each alpha. When a run fails or misses the IR goal, it asks the LLM to revise that exact experiment using its recorded feedback. It allows up to `max_revisions` revisions per starting alpha and stops when one passes or all lineages reach their limits.

The loop never runs slow mode or submits an alpha. A passing alpha waits for human review and approval. The browser uses the persistent profile in `TREXSIM_BROWSER_PROFILE`; it can sign in using the `.env` credentials.

On launch, a small **Alpha research** window shows the current step, brief alpha thesis or revision choice, and fast-run result/error. Console output remains available as well. If a desktop window cannot open, use the console output.

## Results and issues

- Experiments are stored in `data/experiments.db`.
- The Markdown export is `data/experiments.md`.
- Formula validation, TrexSim formula errors, and below-target metrics are saved as feedback for targeted revisions.
- Browser, login, or network setup errors stop the loop; fix the setup and launch it again.
- If a formula error does not change after a revision, check the stored rejection and alpha code before spending more revisions.

