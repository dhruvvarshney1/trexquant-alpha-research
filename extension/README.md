# Trexsim Alpha Tracker

A local only Chrome Manifest V3 extension that reads the visible `react-context` simulation state from Trexsim alpha pages at `https://www.trexsim.com/trexsim/pysim/alpha/<id>` and stores completed results in a Markdown file selected by you. It makes no network requests of its own and does not read credentials, cookies, or authenticated requests.

## Install

1. Open `chrome://extensions` and enable **Developer mode**.
2. Choose **Load unpacked** and select this folder.
3. Open Trexsim and the extension popup. Choose **Connect alphas.md** to create/select the database.

## Capture and file access

The content script reads `#react-context` when present. On the current app it also reads the visible CodeMirror editor and result labels from the open `react-app` shadow root, and observes SPA updates there. It accepts only a successful context result or visible completed-result metrics; duplicate UUIDs (or ID plus simulation time when UUID is absent) are checked against the Markdown file before writing. The file handle is held in extension IndexedDB. When permission expires, choose **Reconnect File** and grant access to the saved file. The file is not created until the user selects a destination; existing content is preserved and new entries are appended.

## Search and editing

Search matches all parsed local record fields, including code, metrics, tags and notes. Choose a result to open it, copy only the expression, edit tags/notes, or open Trexsim. Notes and tags are written back into their matching Markdown record.

## CSV export

Choose **Export CSV** for a `alphas.csv` download with one row per parsed record and the requested metadata columns.

## Daily simulation data

The optional checkbox is off by default. When enabled, the page's `simresdata` is embedded in the Markdown record as JSON. This can make the selected file large for long simulations; leave it off for the normal metadata and code workflow.

## Verification

Run `node tests/verify.cjs`. It uses the supplied `trexsim.html` page as the extraction fixture and checks metrics, duplicate prevention, multiple records and notes/tags updates. Chrome file permission prompting itself must be exercised in the extension UI.

## Scrape alpha list (Incremental Scraping)

Open the Trexsim alpha list page (`/trexsim/pysim/alphalist`) and open the extension popup:
1. **Incremental Scraping (Only Newer Alphas):** Checked by default. The scraper verifies against your existing scraped alpha database/file (e.g. `trexsim-alphas-scraped.md` in the project root, containing previously scraped alphas like `#716735`). It stops immediately upon encountering an alpha that has already been scraped, avoiding wasteful re-scraping of historical alphas.
2. **Reference File Selection:** The popup automatically detects the bundled `trexsim-alphas-scraped.md` reference (529 alphas, latest: `#716735`) or any connected database. You can also click **Change** or **Select Scraped Reference File** to pick any updated `.md` or `.json` file.
3. **Filtering:** Optionally check **Only alphas with non-empty IR**.
4. **Execution:** Click **Scrape Alpha List**. The scraper reads pages sequentially until it hits the first already-scraped alpha, then automatically stops pagination and visits detail pages only for the newly created alphas.
5. **Export:** When complete, download **New Alphas (.md)**, **Download JSON**, or **Download Merged (.md)** to combine new alphas with your reference file.

