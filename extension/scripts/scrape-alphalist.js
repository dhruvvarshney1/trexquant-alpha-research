// Paste into DevTools Console on Trexsim alphalist page.
// Set STOP_AT_ALPHA_ID to the latest alpha ID in your scraped file (e.g. '716735') to only collect newer alphas.
(() => {
  const STOP_AT_ALPHA_ID = '716735'; // Latest ID from trexsim-alphas-scraped.md (or set to null to scrape all)
  const roots = [];
  const walk = root => {
    if (!root || roots.includes(root)) return;
    roots.push(root);
    for (const el of root.querySelectorAll?.('*') || []) if (el.shadowRoot) walk(el.shadowRoot);
  };
  walk(document);
  const table = roots.flatMap(root => [...(root.querySelectorAll?.('table') || [])])
    .find(t => t.querySelector('tbody tr a[href*="/alpha/"]'));
  if (!table) throw new Error('Alpha list table not found. Open the Trexsim alpha list page first.');

  const headers = [...table.querySelectorAll('thead th')].map(el => (el.innerText || el.textContent || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_'));
  let hitStop = false;
  const rows = [];
  for (const row of [...table.querySelectorAll('tbody tr')]) {
    const cells = [...row.querySelectorAll(':scope > td')];
    const alphaLink = row.querySelector('a[href*="/alpha/"]');
    if (!alphaLink) continue;
    const id = alphaLink.href.match(/\/alpha\/([^/?#]+)/)?.[1];
    if (!id) continue;
    if (STOP_AT_ALPHA_ID && String(id) === String(STOP_AT_ALPHA_ID)) {
      hitStop = true;
      console.info(`Reached last scraped alpha #${STOP_AT_ALPHA_ID}. Stopping.`);
      break;
    }
    const values = cells.map(cell => (cell.innerText || cell.textContent || '').trim().replace(/\s+/g, ' '));
    const cell = (...names) => {
      for (const name of names) {
        const i = headers.findIndex(h => h === name || h.includes(name));
        if (i >= 0 && values[i]) return values[i];
      }
      return null;
    };
    rows.push({
      alpha_id: id,
      alpha_url: alphaLink.href,
      expression_preview: (alphaLink.innerText || alphaLink.textContent || '').trim(),
      runtime: cell('runtime') || values[4] || null,
      ir: cell('ir') || values[5] || null,
      tvr: cell('tvr') || values[6] || null,
      ir_tvr: cell('ir_tvr', 'ir_sqrt', 'ir_sqr') || values[7] || null,
      mode: cell('mode') || values[8] || null,
      lookback: cell('lookback') || values[9] || null,
      status: cell('status') || values[10] || null,
      simulated_on: cell('timestamp', 'simulated', 'date') || values[11] || null
    });
  }

  const page = Number(new URL(location.href).searchParams.get('page') || 1);
  const key = 'trexsim-alpha-list-collected';
  const collected = JSON.parse(sessionStorage.getItem(key) || '{}');
  collected[page] = rows;
  sessionStorage.setItem(key, JSON.stringify(collected));
  const count = Object.values(collected).reduce((n, list) => n + list.length, 0);
  console.info(`Trexsim page ${page}: scraped ${rows.length} new alpha rows (${count} total collected)${hitStop ? ' [STOPPED at previously scraped alpha]' : ''}.`);
  console.table(rows);

  if (hitStop || page >= 3) {
    const all = Object.values(collected).flatMap(list => list);
    const unique = [...new Map(all.map(r => [r.alpha_id, r])).values()];
    const blob = new Blob([JSON.stringify(unique, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'trexsim-alphas-newer.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    console.info(`Downloaded ${unique.length} newer alpha rows.`);
    sessionStorage.removeItem(key);
  }
})();
