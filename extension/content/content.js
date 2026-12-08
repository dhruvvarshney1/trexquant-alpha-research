(() => {
  if (globalThis.__trexsimAlphaTrackerInstalled) return;
  globalThis.__trexsimAlphaTrackerInstalled = true;
  let last = '', timer, batchTimeout, batchTimeoutIndex = -1, checking = false;
  const RUN_KEY = 'alphaListScrapeRun';
  async function finishBatchItem(run, item, error) {
    clearTimeout(batchTimeout);
    batchTimeoutIndex = -1; // Reset so next item can set its own timeout
    const details = [...(run.details || []), error ? { listEntry: item, error } : item];
    const detailIndex = run.detailIndex + 1;
    if (detailIndex >= run.rows.length) {
      const failures = details.filter(x => x.error).length;
      const stoppedMsg = run.stoppedAtKnown && run.hitKnownId ? ` (stopped at #${run.hitKnownId})` : '';
      await chrome.storage.local.set({ [RUN_KEY]: { ...run, active: false, phase: 'complete', detailIndex, details }, alphaListScrapeResult: details, alphaListScrapeStatus: `Complete: ${details.length - failures} alpha details captured${failures ? `; ${failures} skipped` : ''}${stoppedMsg}.` });
      return;
    }
    const nextRun = { ...run, detailIndex, details };
    await chrome.storage.local.set({ [RUN_KEY]: nextRun, alphaListScrapeStatus: `Scraped alpha ${detailIndex} of ${run.rows.length}; opening next detail…` });
    location.assign(run.rows[detailIndex].alpha_url);
  }
  async function check() {
    if (checking) return;
    checking = true;
    try {
      const { [RUN_KEY]: run } = await chrome.storage.local.get(RUN_KEY);
      // Guard against TrexsimParser not being loaded yet
      if (typeof TrexsimParser === 'undefined' || !TrexsimParser?.extractTrexsimAlpha) return;
      const alpha = TrexsimParser.extractTrexsimAlpha();
      if (run?.active && run.phase === 'details') {
        const index = run.detailIndex, row = run.rows[index];
        if (!row) return;
        const currentId = location.pathname.match(/\/alpha\/([^/]+)\/?$/)?.[1];
        if (currentId !== String(row.alpha_id)) {
          await chrome.storage.local.set({ alphaListScrapeStatus: `Opening alpha detail ${index + 1} of ${run.rows.length} (${row.alpha_id})…` });
          location.assign(row.alpha_url); return;
        }
        if (!alpha.error && String(alpha.status).toLowerCase() === 'success' && alpha.code && (alpha.id || alpha.uuid)) {
          const { storeDailyData } = await chrome.storage.local.get('storeDailyData');
          if (!storeDailyData) alpha.simresdata = null;
          // Don't use the fingerprint `last` during batch mode — each page is independent
          alpha.listEntry = row;
          await finishBatchItem(run, alpha);
        } else {
          if (batchTimeoutIndex !== index) {
            clearTimeout(batchTimeout); batchTimeoutIndex = index;
            batchTimeout = setTimeout(async () => {
              const latest = await chrome.storage.local.get(RUN_KEY);
              const current = latest[RUN_KEY];
              if (current?.active && current.phase === 'details' && current.detailIndex === index) finishBatchItem(current, row, 'Alpha detail result not detected within 30 seconds.');
            }, 30000);
          }
          await chrome.storage.local.set({ alphaListScrapeStatus: `Reading alpha ${index + 1} of ${run.rows.length}…` });
        }
        return;
      }
      if (alpha.error) { chrome.runtime.sendMessage({ type: 'trexsim-state', error: alpha.error }); return; }
      if (String(alpha.status).toLowerCase() !== 'success') { chrome.runtime.sendMessage({ type: 'trexsim-state', error: 'SIMULATION_INCOMPLETE' }); return; }
      if (!alpha.id && !alpha.uuid) return;
      const fingerprint = JSON.stringify(alpha);
      if (fingerprint === last) return;
      last = fingerprint;
      chrome.runtime.sendMessage({ type: 'trexsim-alpha', alpha });
    } catch (error) {
      const { [RUN_KEY]: run } = await chrome.storage.local.get(RUN_KEY).catch(() => ({}));
      if (run?.active && run.phase === 'details') chrome.storage.local.set({ alphaListScrapeStatus: `Detail scraper error: ${error.message||error}` });
    } finally { checking = false; }
  }
  const schedule = () => { clearTimeout(timer); timer = setTimeout(check, 250); };
  let observedApp = null, observedContext = null;
  const appObserver = new MutationObserver(schedule);
  const contextObserver = new MutationObserver(schedule);
  const observe = () => {
    const app = document.querySelector('react-app');
    if (app?.shadowRoot && app.shadowRoot !== observedApp) { observedApp = app.shadowRoot; appObserver.disconnect(); appObserver.observe(observedApp, { childList: true, characterData: true, subtree: true }); }
    const node = document.getElementById('react-context');
    if (node && node !== observedContext) { observedContext = node; contextObserver.disconnect(); contextObserver.observe(node, { childList: true, characterData: true, subtree: true }); }
    schedule();
  };
  new MutationObserver(observe).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener('popstate', observe); addEventListener('hashchange', observe);
  observe();
})();
