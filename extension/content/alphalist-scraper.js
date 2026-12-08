(() => {
  const RUN_KEY = 'alphaListScrapeRun';
  let working = false;

  const roots = () => {
    const found = [];
    const visit = root => {
      if (!root || found.includes(root)) return;
      found.push(root);
      for (const el of root.querySelectorAll?.('*') || []) if (el.shadowRoot) visit(el.shadowRoot);
    };
    visit(document);
    return found;
  };

  function detectTotalPages() {
    const allRoots = roots();
    for (const root of allRoots) {
      const pageLinks = [...(root.querySelectorAll?.('a[href*="page="], button[data-page]') || [])];
      const pageNums = pageLinks
        .map(el => {
          const href = el.getAttribute('href') || '';
          const match = href.match(/[?&]page=(\d+)/);
          if (match) return Number(match[1]);
          const dataPage = el.getAttribute('data-page');
          if (dataPage) return Number(dataPage);
          const text = (el.innerText || el.textContent || '').trim();
          return /^\d+$/.test(text) ? Number(text) : NaN;
        })
        .filter(n => Number.isFinite(n) && n > 0);
      if (pageNums.length) return Math.max(...pageNums);

      const bodyText = (root === document ? document.body?.innerText : root.textContent) || '';
      const pageOfMatch = bodyText.match(/page\s+\d+\s+of\s+(\d+)/i);
      if (pageOfMatch) return Number(pageOfMatch[1]);
    }
    return null;
  }

  function scrapeRows() {
    const allRoots = roots();
    const table = allRoots.flatMap(root => [...(root.querySelectorAll?.('table') || [])]).find(t => t.querySelector('a[href*="/alpha/"]'));
    const links = table ? [...table.querySelectorAll('a[href*="/alpha/"]')] : allRoots.flatMap(root => [...(root.querySelectorAll?.('a[href*="/alpha/"]') || [])]);
    const rows = [...new Set(links.map(link => link.closest('tr')).filter(Boolean))];
    if (!rows.length) return null;
    const headers = [...(table?.querySelectorAll('thead th') || [])].map(el => (el.innerText || el.textContent || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_'));
    return rows.map(row => {
      const cells = [...row.querySelectorAll(':scope > td')];
      const link = row.querySelector('a[href*="/alpha/"]');
      const id = link?.href.match(/\/alpha\/([^/?#]+)/)?.[1];
      if (!id) return null;
      const values = cells.map(cell => (cell.innerText || cell.textContent || '').trim().replace(/\s+/g, ' '));
      const value = (...names) => { for (const name of names) { const i = headers.findIndex(h => h === name || h.includes(name)); if (i >= 0 && values[i]) return values[i]; } return null; };
      return {
        alpha_id: String(id).trim(),
        alpha_url: link.href,
        expression_preview: (link.innerText || link.textContent || '').trim(),
        runtime: value('runtime') || values[4] || null,
        ir: value('ir') || values[5] || null,
        tvr: value('tvr') || values[6] || null,
        ir_tvr: value('ir_tvr', 'ir_sqrt', 'ir_sqr') || values[7] || null,
        mode: value('mode') || values[8] || null,
        lookback: value('lookback') || values[9] || null,
        status: value('status') || values[10] || null,
        simulated_on: value('timestamp', 'simulated', 'date') || values[11] || null
      };
    }).filter(Boolean);
  }

  function goToPage(page) {
    const url = new URL(location.href);
    url.searchParams.set('page', String(page));
    if (!url.searchParams.has('items_per_page')) {
      url.searchParams.set('items_per_page', '200');
    }
    location.assign(url.href);
  }

  async function capture(page, run) {
    if (working) return;
    working = true;
    try {
      console.info(`[Trexsim Tracker] Capturing page ${page}… Stop ID: ${run.stopAlphaId || '(none)'}, onlyNewer: ${run.onlyNewer}`);
      let rows = scrapeRows();
      if (!rows) {
        await new Promise((resolve, reject) => {
          const observer = new MutationObserver(() => {
            for (const root of roots()) observer.observe(root, { childList: true, characterData: true, subtree: true });
            rows = scrapeRows();
            if (rows) { observer.disconnect(); clearTimeout(timeout); resolve(); }
          });
          observer.observe(document.documentElement, { childList: true, subtree: true });
          for (const root of roots()) observer.observe(root, { childList: true, characterData: true, subtree: true });
          const timeout = setTimeout(() => { observer.disconnect(); reject(new Error('Alpha list did not appear within 30 seconds.')); }, 30000);
        });
      }

      let totalPages = run.totalPages;
      if (!totalPages) {
        totalPages = detectTotalPages() || 3;
        totalPages = Math.min(Math.max(totalPages, 1), 50);
      }

      // Prepare known IDs and stopAlphaId
      let knownIds = Array.isArray(run.knownIds) && run.knownIds.length ? run.knownIds : [];
      if (!knownIds.length && globalThis.TREXSIM_SCRAPED_REFERENCE?.ids?.length) {
        knownIds = globalThis.TREXSIM_SCRAPED_REFERENCE.ids;
      }
      const knownSet = (run.onlyNewer && knownIds.length) ? new Set(knownIds.map(x => String(x).trim())) : null;

      const stopIdStr = (run.stopAlphaId ? String(run.stopAlphaId).trim() : null) || (run.latestKnownId ? String(run.latestKnownId).trim() : null);
      const stopIdNum = stopIdStr ? Number(stopIdStr) : NaN;
      const hasStopNum = Number.isFinite(stopIdNum) && stopIdNum > 0;

      let hitKnown = false;
      let hitKnownId = null;
      let candidateRows = [];

      for (const row of rows) {
        const rowIdStr = String(row.alpha_id).trim();
        const rowIdNum = Number(rowIdStr);

        let isOld = false;

        // 1. Exact match with configured stop ID
        if (stopIdStr && rowIdStr === stopIdStr) {
          isOld = true;
        }
        // 2. Numeric threshold: if row ID <= stopId (alphas are sorted newest-to-oldest, higher-to-lower numbers)
        else if (hasStopNum && Number.isFinite(rowIdNum) && rowIdNum <= stopIdNum) {
          isOld = true;
        }
        // 3. Known IDs set match
        else if (knownSet && knownSet.has(rowIdStr)) {
          isOld = true;
        }

        if (run.onlyNewer && isOld) {
          hitKnown = true;
          hitKnownId = rowIdStr;
          console.info(`[Trexsim Tracker] STOPPED at alpha #${rowIdStr} on page ${page} (configured stop ID: #${stopIdStr}).`);
          break; // Halt list inspection immediately!
        }
        candidateRows.push(row);
      }

      if (run.onlyWithIR) {
        candidateRows = candidateRows.filter(row => String(row.ir ?? '').trim() !== '');
      }

      const pages = { ...(run.pages || {}), [page]: candidateRows };

      if (hitKnown) {
        // Reached previously scraped alphas: stop pagination immediately!
        const all = [];
        for (let n = 1; n <= page; n++) {
          if (pages[n]) all.push(...pages[n]);
        }
        const unique = [...new Map(all.map(row => [row.alpha_id, row])).values()];

        console.info(`[Trexsim Tracker] Scrape complete up to stop point #${hitKnownId}. Total new alphas found: ${unique.length}`);

        if (!unique.length) {
          await chrome.storage.local.set({
            [RUN_KEY]: { active: false, phase: 'complete', pages, totalPages: page, stoppedAtKnown: true, hitKnownId },
            alphaListScrapeResult: [],
            alphaListScrapeStatus: `All alphas up to date! Reached previously scraped alpha #${hitKnownId}. 0 new alphas to scrape.`
          });
        } else {
          await chrome.storage.local.set({
            [RUN_KEY]: {
              ...run,
              active: true,
              phase: 'details',
              pages,
              rows: unique,
              detailIndex: 0,
              details: [],
              totalPages: page,
              stoppedAtKnown: true,
              hitKnownId
            },
            alphaListScrapeResult: [],
            alphaListScrapeStatus: `Found ${unique.length} new alpha(s) (stopped at #${hitKnownId}). Opening alpha detail 1 of ${unique.length}…`
          });
          location.assign(unique[0].alpha_url);
        }
        return;
      }

      // No known alpha encountered on this page: continue pagination
      const updatedRun = { ...run, active: true, pages, totalPages };
      await chrome.storage.local.set({
        [RUN_KEY]: updatedRun,
        alphaListScrapeStatus: `Scraped page ${page} of ${totalPages} (${candidateRows.length}${run.onlyWithIR ? ' with IR' : ''} rows).`
      });

      if (page < totalPages) {
        goToPage(page + 1);
      } else {
        const all = [];
        for (let n = 1; n <= totalPages; n++) {
          if (pages[n]) all.push(...pages[n]);
        }
        const unique = [...new Map(all.map(row => [row.alpha_id, row])).values()];
        if (!unique.length) {
          await chrome.storage.local.set({
            [RUN_KEY]: { active: false, phase: 'complete', pages, totalPages },
            alphaListScrapeResult: [],
            alphaListScrapeStatus: `No alpha rows found on pages 1–${totalPages}.`
          });
        } else {
          await chrome.storage.local.set({
            [RUN_KEY]: { ...updatedRun, active: true, phase: 'details', pages, rows: unique, detailIndex: 0, details: [] },
            alphaListScrapeResult: [],
            alphaListScrapeStatus: `List scrape complete${run.onlyWithIR ? ' (IR present)' : ''}. ${unique.length} alphas found. Opening alpha detail 1 of ${unique.length}…`
          });
          location.assign(unique[0].alpha_url);
        }
      }
    } catch (error) {
      console.error('[Trexsim Tracker] Error in capture:', error);
      await chrome.storage.local.set({ [RUN_KEY]: { active: false, pages: run.pages || {} }, alphaListScrapeStatus: `Scrape failed: ${error.message}` });
    } finally { working = false; }
  }

  async function start(onlyWithIR = false, onlyNewer = true, knownIds = [], stopAlphaId = null) {
    // If knownIds is empty, check bundled reference
    if ((!knownIds || !knownIds.length) && globalThis.TREXSIM_SCRAPED_REFERENCE?.ids?.length) {
      knownIds = globalThis.TREXSIM_SCRAPED_REFERENCE.ids;
    }
    const resolvedStopId = stopAlphaId || globalThis.TREXSIM_SCRAPED_REFERENCE?.latestId || null;

    const run = {
      active: true,
      pages: {},
      onlyWithIR,
      onlyNewer: Boolean(onlyNewer),
      knownIds: Array.isArray(knownIds) ? knownIds.map(String) : [],
      stopAlphaId: resolvedStopId ? String(resolvedStopId) : null,
      latestKnownId: resolvedStopId ? String(resolvedStopId) : null,
      totalPages: null
    };

    console.info(`[Trexsim Tracker] Starting scrape. Stop ID: #${run.stopAlphaId}, Known IDs count: ${run.knownIds.length}`);

    await chrome.storage.local.set({
      [RUN_KEY]: run,
      alphaListScrapeResult: [],
      alphaListScrapeStatus: onlyNewer && run.stopAlphaId
        ? `Starting alpha-list scrape (stopping at #${run.stopAlphaId})…`
        : 'Starting alpha-list scrape…'
    });
    const page = Number(new URL(location.href).searchParams.get('page') || 1);
    if (page === 1) capture(1, run); else goToPage(1);
  }

  // Remove any previous listener before adding to allow live updates without tab reload
  if (globalThis.__trexsimAlphaListScraperListener) {
    try { chrome.runtime.onMessage.removeListener(globalThis.__trexsimAlphaListScraperListener); } catch {}
  }

  globalThis.__trexsimAlphaListScraperListener = (message, sender, sendResponse) => {
    if (message.type === 'scrape-alpha-list') {
      start(
        Boolean(message.onlyWithIR),
        message.onlyNewer !== false,
        message.knownIds || [],
        message.stopAlphaId || message.latestKnownId || null
      ).then(() => sendResponse({ started: true }), error => sendResponse({ error: error.message }));
      return true;
    }
  };
  chrome.runtime.onMessage.addListener(globalThis.__trexsimAlphaListScraperListener);

  // Resume check when navigating between pages
  chrome.storage.local.get(RUN_KEY).then(({ [RUN_KEY]: run }) => {
    const page = Number(new URL(location.href).searchParams.get('page') || 1);
    const totalPages = run?.totalPages || 3;
    if (run?.active && run.phase !== 'details' && page >= 1 && page <= totalPages && !run.pages?.[page]) {
      capture(page, run);
    }
  });
})();
