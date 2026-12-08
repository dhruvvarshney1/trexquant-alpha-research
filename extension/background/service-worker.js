importScripts('../storage/indexeddb.js', '../storage/markdown.js', '../storage/file-manager.js');
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'trexsim-alpha') {
    const alpha = message.alpha;
    chrome.storage.local.set({ latestAlpha: alpha, captureStatus: 'Saving…' });
    (async () => {
      const opts = await chrome.storage.local.get('storeDailyData');
      if (opts.storeDailyData && alpha.simresdata != null) alpha.dailyData = alpha.simresdata;
      const result = await AlphaFile.save(alpha);
      await chrome.storage.local.set({ captureStatus: result.error || result.status, lastCaptureAt: Date.now() });
    })().catch(() => chrome.storage.local.set({ captureStatus: 'WRITE' }));
  }
  if (message.type === 'trexsim-state') chrome.storage.local.set({ captureStatus: message.error });
  if (message.type === 'manual-save') { AlphaFile.save(message.alpha).then(sendResponse, () => sendResponse({error:'WRITE'})); return true; }
});
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'complete' || !tab.url) return;
  const url = new URL(tab.url);
  if (!['trexsim.com', 'www.trexsim.com'].includes(url.hostname) || !/^\/trexsim\/pysim\/alpha\/[^/]+\/?$/.test(url.pathname)) return;
  chrome.storage.local.get('alphaListScrapeRun').then(({ alphaListScrapeRun: run }) => {
    if (!run?.active || run.phase !== 'details' || run.rows?.[run.detailIndex]?.alpha_id !== url.pathname.match(/\/alpha\/([^/]+)/)?.[1]) return;
    return chrome.scripting.executeScript({ target: { tabId }, files: ['extraction/trexsim-parser.js', 'content/content.js'] });
  }).catch(error => chrome.storage.local.set({ alphaListScrapeStatus: `Could not initialize alpha detail scraper: ${error.message}` }));
});
