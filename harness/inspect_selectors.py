#!/usr/bin/env python3
"""Inspect the authenticated Trexsim page and print candidate selectors for .env.

Launches a visible Chromium using the same persistent profile as the harness,
waits for you to sign in, then walks the live DOM and proposes a value for each
TREXSIM_*_SELECTOR. Nothing is submitted and no simulation is triggered; the
script only reads the page.

    python inspect_selectors.py

RESULT, ERROR and COMPLETE selectors only exist once the page shows a simulation
outcome, so run the probe in diff mode and click "Run Simulation" yourself when
prompted:

    python inspect_selectors.py --diff

After it prints, paste the values into .env and verify each one manually in
DevTools before trusting it - these are suggestions, not verified selectors.
"""
from __future__ import annotations

import argparse
import asyncio
import json
import re
import sys

from config import Config

DUMP = r"""() => {
  const roots = [];
  const walk = r => { roots.push(r); for (const e of r.querySelectorAll('*')) if (e.shadowRoot) walk(e.shadowRoot); };
  walk(document);

  const visible = e => e.getClientRects().length > 0;
  const label = e => (e.innerText || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
  const cssPath = e => {
    if (!e) return null;
    if (e.id) return '#' + CSS.escape(e.id);
    const parts = [];
    for (let n = e; n && n.nodeType === 1 && parts.length < 5; n = n.parentElement) {
      let part = n.tagName.toLowerCase();
      if (n.id) { parts.unshift('#' + CSS.escape(n.id)); break; }
      const parent = n.parentElement;
      if (parent) {
        const sibs = [...parent.children].filter(c => c.tagName === n.tagName);
        if (sibs.length > 1) part += ':nth-of-type(' + (sibs.indexOf(n) + 1) + ')';
      }
      parts.unshift(part);
    }
    return parts.join(' > ');
  };
  const describe = e => {
    const o = { selector: cssPath(e), tag: e.tagName.toLowerCase(), text: label(e), visible: visible(e) };
    for (const a of ['id', 'class', 'name', 'type', 'value', 'role', 'aria-label', 'data-testid']) {
      const v = e.getAttribute && e.getAttribute(a);
      if (v) o[a] = v.slice(0, 80);
    }
    return o;
  };

  const all = sel => roots.flatMap(r => [...r.querySelectorAll(sel)]);

  // 1. Editor: Monaco, CodeMirror, textarea, contenteditable.
  const editors = [];
  for (const sel of ['.monaco-editor', '.CodeMirror', '.cm-content', 'textarea',
                     '[contenteditable="true"]', '.view-lines']) {
    for (const e of all(sel)) editors.push({ ...describe(e), matched: sel });
  }

  // 2. Buttons whose label mentions simulate/run.
  const buttons = all('button, [role="button"], input[type="submit"], a.btn, .btn')
    .filter(e => /simulat|run|calculate|start/i.test(label(e) + ' ' + (e.getAttribute('aria-label') || '')))
    .map(e => ({ ...describe(e), matched: 'button-ish' }));

  // 3. Mode controls: select / radio / checkbox / buttons labelled fast|slow.
  const modes = [
    ...all('select').map(e => ({ ...describe(e), matched: 'select',
      options: [...e.options].map(o => `${o.value}|${o.text.trim()}`) })),
    ...all('input[type="radio"], input[type="checkbox"]').map(e => ({ ...describe(e), matched: 'input' })),
    ...all('button, [role="button"], label, a').filter(e => /^\s*(fast|slow)\b/i.test(label(e)))
      .map(e => ({ ...describe(e), matched: 'mode-label' })),
  ];

  // 4. Alert/error nodes.
  const errors = [
    ...all('.alert, .alert-danger, [role="alert"], .error, .invalid-feedback, .text-danger, .notification')
      .map(e => ({ ...describe(e), matched: 'error-ish' })),
  ];

  // 5. Anything that looks like a metrics panel.
  const panels = all('table, .card, .panel, pre, .stats, .results, .metrics')
    .filter(e => visible(e) && /\b(IR|TVR|DD|Ret)\b/i.test(e.innerText || ''))
    .map(e => ({ ...describe(e), matched: 'panel-ish' }));

  // 6. JSON context script.
  const contexts = all('script[type="application/json"]').map(e => ({
    selector: '#' + CSS.escape(e.id), tag: 'script', id: e.id,
    chars: e.textContent.length,
    head: e.textContent.slice(0, 120),
  }));

  return {
    url: location.href,
    title: document.title,
    loginWall: /login|signin|sign-in/i.test(location.pathname) ||
               !!document.querySelector('input[type="password"]'),
    editors, buttons, modes, errors, panels, contexts,
  };
}"""


SNAPSHOT = r"""() => {
  const roots = [];
  const walk = r => { roots.push(r); for (const e of r.querySelectorAll('*')) if (e.shadowRoot) walk(e.shadowRoot); };
  walk(document);
  const cssPath = e => {
    if (e.id) return '#' + CSS.escape(e.id);
    const parts = [];
    for (let n = e; n && n.nodeType === 1 && parts.length < 5; n = n.parentElement) {
      let part = n.tagName.toLowerCase();
      if (n.id) { parts.unshift('#' + CSS.escape(n.id)); break; }
      const parent = n.parentElement;
      if (parent) {
        const sibs = [...parent.children].filter(c => c.tagName === n.tagName);
        if (sibs.length > 1) part += ':nth-of-type(' + (sibs.indexOf(n) + 1) + ')';
      }
      parts.unshift(part);
    }
    return parts.join(' > ');
  };
  const out = [];
  for (const root of roots) {
    for (const e of root.querySelectorAll('*')) {
      if (!e.getClientRects().length) continue;
      const text = (e.innerText || e.textContent || '').trim().replace(/\s+/g, ' ');
      if (!text || text.length > 400) continue;
      const cls = (e.getAttribute('class') || '').slice(0, 100);
      out.push({ key: cssPath(e), tag: e.tagName.toLowerCase(), cls, text: text.slice(0, 300),
                 hasId: !!e.id });
    }
  }
  return out;
}"""


def _new_elements(before: list, after: list) -> list:
    """Elements whose selector or text appeared only after the run."""
    seen = {(e["key"], e["text"]) for e in before}
    fresh = [e for e in after if (e["key"], e["text"]) not in seen]
    # Drop duplicates by selector, keeping the richest text.
    best: dict[str, dict] = {}
    for e in fresh:
        cur = best.get(e["key"])
        if cur is None or len(e["text"]) > len(cur["text"]):
            best[e["key"]] = e
    return sorted(best.values(), key=lambda e: -len(e["text"]))


def _interesting(rows: list) -> list:
    """Rank candidates for result / error / completion elements."""
    metric = re.compile(r"\b(IR|TVR|DD|Ret|Fitness|Sharpe|Drawdown|turnover)\b", re.I)
    bad = re.compile(r"\b(error|failed|invalid|exception|traceback|syntax)\b", re.I)
    return sorted(rows, key=lambda e: -(len(bad.findall(e["text"])) * 2 + len(metric.findall(e["text"]))))


async def probe(config: Config, diff: bool) -> dict:
    from playwright.async_api import async_playwright

    async with async_playwright() as pw:
        context = await pw.chromium.launch_persistent_context(
            str(config.browser_profile), headless=False)
        page = context.pages[0] if context.pages else await context.new_page()
        await page.goto(config.trexsim_url, wait_until="domcontentloaded")

        print(f"Opened {config.trexsim_url}")
        print("Sign in if needed and load an alpha page, then press Enter here.")
        try:
            await asyncio.to_thread(input)
        except EOFError:
            print("stdin is not interactive - rerun in a real terminal.", file=sys.stderr)
            await context.close()
            raise SystemExit(1)

        data = await page.evaluate(DUMP)
        baseline = await page.evaluate(SNAPSHOT) if diff else []
        data["fresh"] = []

        if diff:
            print("\nBaseline captured. Now click \"Run Simulation\" in the browser.")
            print("Wait for the result/error to render, then press Enter here.")
            try:
                await asyncio.to_thread(input)
            except EOFError:
                await context.close()
                raise SystemExit(1)
            data["fresh"] = _new_elements(baseline, await page.evaluate(SNAPSHOT))

        await context.close()
        return data


def show(title: str, rows: list, limit: int = 12) -> None:
    print(f"\n=== {title} ({len(rows)}) ===")
    if not rows:
        print("  (none found)")
        return
    for row in rows[:limit]:
        bits = [f"{k}={row[k]}" for k in ("id", "class", "type", "name", "value", "role", "aria-label")
                if row.get(k)]
        print(f"  sel: {row.get('selector')}")
        print(f"      tag={row['tag']} visible={row.get('visible')} matched={row.get('matched')}")
        print(f"      text={row.get('text')!r}")
        if bits:
            print(f"      {' '.join(bits)}")
        if row.get("options"):
            print(f"      options={row['options']}")


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description=__doc__,
                                     formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--json", action="store_true", help="print the raw dump as JSON")
    parser.add_argument("--diff", action="store_true",
                        help="snapshot before/after you click Run Simulation, to find "
                             "RESULT, ERROR and COMPLETE selectors")
    args = parser.parse_args(argv)

    config = Config.load()
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(errors="replace")

    data = asyncio.run(probe(config, args.diff))

    if args.json:
        print(json.dumps(data, indent=2))
        return 0

    print(f"\nurl={data['url']}\ntitle={data['title']}")
    if data["loginWall"]:
        print("!! Looks like a login wall - log in first or results will be empty.")

    show("EDITOR candidates", data["editors"])
    show("SIMULATE BUTTON candidates", data["buttons"])
    show("MODE control candidates", data["modes"])
    show("ERROR candidates", data["errors"])
    show("RESULT panel candidates", data["panels"])

    if data["fresh"]:
        rows = _interesting(data["fresh"])
        show(f"NEW elements after Run Simulation ({len(data['fresh'])})", rows, limit=20)

    print(f"\n=== JSON CONTEXT ({len(data['contexts'])}) ===")
    for c in data["contexts"]:
        print(f"  #{c['id']}  chars={c['chars']}  head={c['head'][:100]!r}")
    if not data["contexts"]:
        print("  (none found)")

    print("\nPick ONE selector per role, verify it in DevTools, then write it to .env.")
    print("Suggested .env lines:")
    print("TREXSIM_EDITOR_SELECTOR=")
    print("TREXSIM_SIMULATE_BUTTON_SELECTOR=")
    print("TREXSIM_MODE_CONTROL_SELECTOR=")
    print("TREXSIM_RESULT_SELECTOR=")
    print("TREXSIM_ERROR_SELECTOR=")
    print("TREXSIM_COMPLETE_SELECTOR=")
    if data["contexts"]:
        print(f"TREXSIM_CONTEXT_SELECTOR=#{data['contexts'][0]['id']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())