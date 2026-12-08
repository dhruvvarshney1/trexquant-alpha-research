(() => {
const app = document.getElementById('app');
let dbText = '', records = [], current = null;
let requestedPermissionThisOpen = false, autoSaveInFlight = '', autoSavedKey = '';
let renderTimer = null;
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const msg = async (type, extra={}) => chrome.runtime.sendMessage({type,...extra});

function extractAlphaIdsFromText(text) {
  if (!text) return [];
  const mdMatches = [...text.matchAll(/## Alpha ([^\r\n]+)/g)].map(m => m[1].trim());
  if (mdMatches.length) return [...new Set(mdMatches)];
  const trackerMatches = [...text.matchAll(/<!-- alpha-tracker:id:([^|>]+)/g)].map(m => m[1].trim());
  if (trackerMatches.length) return [...new Set(trackerMatches)];
  try {
    const json = JSON.parse(text);
    if (Array.isArray(json)) {
      const ids = json.map(x => x.alpha_id || x.id).filter(Boolean).map(String);
      if (ids.length) return [...new Set(ids)];
    } else if (json.ids && Array.isArray(json.ids)) {
      return [...new Set(json.ids.map(String))];
    }
  } catch {}
  return [];
}

async function getOrInitReference(connectedRecords = []) {
  const { scrapedReference } = await chrome.storage.local.get('scrapedReference');
  if (scrapedReference && scrapedReference.ids?.length) {
    return scrapedReference;
  }

  // 1. Check globally loaded TREXSIM_SCRAPED_REFERENCE from <script>
  if (globalThis.TREXSIM_SCRAPED_REFERENCE?.ids?.length) {
    const data = globalThis.TREXSIM_SCRAPED_REFERENCE;
    const ref = {
      fileName: data.source || 'trexsim-alphas-scraped.md',
      count: data.count || data.ids.length,
      latestId: data.latestId || data.ids[0] || null,
      ids: data.ids
    };
    await chrome.storage.local.set({ scrapedReference: ref });
    return ref;
  }

  // 2. Fallback to connected database records
  if (connectedRecords && connectedRecords.length > 0) {
    const ids = connectedRecords.map(r => String(r.id)).filter(Boolean);
    if (ids.length) {
      const numIds = ids.map(Number).filter(Number.isFinite);
      const maxId = numIds.length ? String(Math.max(...numIds)) : ids[0];
      const ref = {
        fileName: 'Connected Database',
        count: ids.length,
        latestId: maxId,
        ids
      };
      await chrome.storage.local.set({ scrapedReference: ref });
      return ref;
    }
  }

  return null;
}

async function handleChooseReferenceFile() {
  if ('showOpenFilePicker' in window) {
    try {
      const [h] = await window.showOpenFilePicker({
        types: [{
          description: 'Markdown / JSON',
          accept: { 'text/markdown': ['.md'], 'application/json': ['.json'] }
        }]
      });
      if (h) {
        const file = await h.getFile();
        const text = await file.text();
        const ids = extractAlphaIdsFromText(text);
        if (!ids.length) {
          alert(`No alpha IDs found in ${file.name}`);
          return;
        }
        const numIds = ids.map(Number).filter(Number.isFinite);
        const maxId = numIds.length ? String(Math.max(...numIds)) : ids[0];
        const ref = {
          fileName: file.name,
          count: ids.length,
          latestId: maxId,
          ids
        };
        await chrome.storage.local.set({ scrapedReference: ref, manualStopAlphaId: maxId });
        await AlphaIDB.idbSet('scrapedReferenceHandle', h);
        await render();
      }
    } catch (e) {
      if (e.name !== 'AbortError') alert(`Could not open file: ${e.message || e}`);
    }
  } else {
    document.getElementById('ref-file-input')?.click();
  }
}

async function handleFileInput(file) {
  if (!file) return;
  try {
    const text = await file.text();
    const ids = extractAlphaIdsFromText(text);
    if (!ids.length) {
      alert(`No alpha IDs found in ${file.name}`);
      return;
    }
    const numIds = ids.map(Number).filter(Number.isFinite);
    const maxId = numIds.length ? String(Math.max(...numIds)) : ids[0];
    const ref = {
      fileName: file.name,
      count: ids.length,
      latestId: maxId,
      ids
    };
    await chrome.storage.local.set({ scrapedReference: ref, manualStopAlphaId: maxId });
    await render();
  } catch (e) {
    alert(`Could not read file: ${e.message || e}`);
  }
}

async function loadDb() { const h = await AlphaFile.getHandle(); if (!h) return null; if (!await AlphaFile.permission(h)) return h; dbText = await AlphaFile.read(h); records = AlphaMarkdown.parse(dbText); return h; }
async function connect(existing=false) { try { let h; if(existing && 'showOpenFilePicker' in window) [h]=await window.showOpenFilePicker({types:[{description:'Markdown',accept:{'text/markdown':['.md']}}]}); else if ('showSaveFilePicker' in window) h=await window.showSaveFilePicker({suggestedName:'alphas.md',types:[{description:'Markdown',accept:{'text/markdown':['.md']}}]}); else throw Error('This browser does not support the File System Access API. Use a current Chromium browser.'); if (!await AlphaFile.permission(h,true)) throw Error('File permission was not granted.'); await AlphaIDB.idbSet('database',h); if (!(await h.getFile()).size) await AlphaFile.write(h,AlphaMarkdown.HEADER); await render(); } catch(e) { if(e.name!=='AbortError') { const message=`Could not connect alphas.md: ${e.message||e}`; const old=document.getElementById('connection-error'); if(old) old.textContent=message; else {const notice=document.createElement('p');notice.id='connection-error';notice.className='muted';notice.textContent=message;app.prepend(notice);} } } }
function currentAlpha(){return current || null}
async function persistEdit() { const a=currentAlpha(); if(!a)return; const h=await AlphaFile.getHandle(); if(!h||!await AlphaFile.permission(h)) {status('File permission required. Reconnect the file.');return;} try { dbText=AlphaMarkdown.update(await AlphaFile.read(h),a); await AlphaFile.write(h,dbText); records=AlphaMarkdown.parse(dbText); status('Changes saved.'); } catch { status('Could not update alphas.md.'); } }
async function reconnectAndSave(handle) { try { if(!await AlphaFile.permission(handle,true)) { app.innerHTML='<section class="card">Permission was not granted.<p><button id="select-file">Choose alphas.md</button></p></section>';document.getElementById('select-file').onclick=()=>connect(); return; } const {latestAlpha}=await chrome.storage.local.get('latestAlpha'); if(latestAlpha) { const result=await msg('manual-save',{alpha:latestAlpha}); await render(); const statusEl=document.getElementById('status'); if(statusEl) statusEl.textContent=messageFor(result?.error||result?.status||'WRITE'); } else render(); } catch(error) { const message=`Could not reconnect alphas.md: ${error?.message||error}`; app.innerHTML=`<section class="card">${esc(message)}<p><button id="select-file">Choose alphas.md</button></p></section>`;document.getElementById('select-file').onclick=()=>connect(); } }
async function savePending(alpha) { const id=AlphaMarkdown.key(alpha); if(!alpha || id===autoSavedKey || autoSaveInFlight) return; autoSaveInFlight=id; try { const result=await msg('manual-save',{alpha}); if(result?.status==='saved'||result?.status==='duplicate') autoSavedKey=id; const statusEl=document.getElementById('status'); if(statusEl) statusEl.textContent=messageFor(result?.error||result?.status||'WRITE'); } catch {} finally { autoSaveInFlight=''; } }
function status(text){const e=document.getElementById('status');if(e)e.textContent=text;}
function messageFor(code){return ({NO_CONTEXT:'Trexsim result not detected.',INVALID_JSON:'Unable to parse Trexsim result.',SIMULATION_INCOMPLETE:'Simulation is not complete.',NO_FILE:'Connect alphas.md first.',PERMISSION:'File permission required. Reconnect File.',WRITE:'Could not update alphas.md.',duplicate:'Already saved',saved:'Saved to alphas.md.'})[code]||code||'Ready';}

function listScraperCard(storage, ref, stopId){
  const rows = storage.alphaListScrapeResult || [];
  const complete = storage.alphaListScrapeStatus?.startsWith('Complete:') || storage.alphaListScrapeStatus?.startsWith('All alphas up to date');
  const onlyNewerChecked = storage.alphaListScrapeRun?.onlyNewer !== false;
  const currentStopId = stopId || ref?.latestId || '718454';

  const refInfo = ref && ref.ids?.length
    ? `<div style="background:#eef4f8;border:1px solid #c8dbe8;border-radius:6px;padding:8px 10px;margin:8px 0">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span style="font-weight:600;font-size:12px;color:#142d4e">Scraped Reference File</span>
          <a href="#" id="change-ref-file" style="font-size:11px;color:#1769aa;text-decoration:underline">Change file…</a>
        </div>
        <div class="muted" style="margin:2px 0 6px">
          ${esc(ref.fileName)} (${ref.count} alphas loaded)
        </div>
        <label style="font-weight:500;display:flex;align-items:center;gap:6px;margin:0 0 4px">
          <input id="only-newer" type="checkbox" ${onlyNewerChecked ? 'checked' : ''} style="width:auto;margin:0">
          Stop at Alpha ID (and older):
        </label>
        <div style="display:flex;gap:6px;align-items:center">
          <input id="stop-alpha-id" type="text" value="${esc(currentStopId)}" placeholder="e.g. 718454" style="margin:0;font-weight:bold;padding:5px 8px;font-size:13px;width:120px">
          <button id="detect-stop-id" class="secondary" type="button" style="margin:0;padding:5px 8px;font-size:11px;white-space:nowrap" title="Reset to highest ID in reference file">Auto (${esc(ref.latestId || '718454')})</button>
        </div>
      </div>`
    : `<div style="margin:6px 0">
        <button class="secondary" id="choose-ref-btn" style="font-size:12px;padding:5px 9px">Select Scraped Reference File</button>
        <div style="margin-top:6px">
          <label><input id="only-newer" type="checkbox" ${onlyNewerChecked ? 'checked' : ''} style="width:auto"> Stop at Alpha ID:</label>
          <input id="stop-alpha-id" type="text" value="${esc(currentStopId)}" style="margin:0;font-weight:bold;width:120px;padding:5px 8px">
        </div>
      </div>`;

  return `<section class="card">
    <b>Alpha List Scraper</b>
    <p class="muted">Scrape list pages, stopping when previously scraped alphas are reached.</p>
    ${refInfo}
    <input type="file" id="ref-file-input" accept=".md,.json" style="display:none">
    <label><input id="only-ir" type="checkbox" ${storage.alphaListScrapeRun?.onlyWithIR ? 'checked' : ''} style="width:auto"> Only alphas with non-empty IR</label>
    <button id="scrape-list">Scrape Alpha List</button>
    ${complete && rows.length ? `
      <button class="secondary" id="download-list-md">Download New Alphas (.md)</button>
      <button class="secondary" id="download-list">Download JSON</button>
      <button class="secondary" id="download-merged-md">Download Merged (.md)</button>
    ` : ''}
    <div id="list-scrape-status" class="muted">${esc(storage.alphaListScrapeStatus || 'Open the Trexsim alpha list page first.')}</div>
  </section>`;
}

function bindListScraper(storage, ref){
  document.getElementById('change-ref-file')?.addEventListener('click', e => { e.preventDefault(); handleChooseReferenceFile(); });
  document.getElementById('choose-ref-btn')?.addEventListener('click', handleChooseReferenceFile);
  document.getElementById('ref-file-input')?.addEventListener('change', e => { handleFileInput(e.target.files[0]); });

  document.getElementById('detect-stop-id')?.addEventListener('click', () => {
    const input = document.getElementById('stop-alpha-id');
    if (input && ref?.latestId) {
      input.value = ref.latestId;
      chrome.storage.local.set({ manualStopAlphaId: ref.latestId });
    }
  });

  document.getElementById('stop-alpha-id')?.addEventListener('change', e => {
    chrome.storage.local.set({ manualStopAlphaId: e.target.value.trim() });
  });

  document.getElementById('scrape-list').onclick = async e => {
    const button = e.currentTarget;
    const onlyWithIR = document.getElementById('only-ir').checked;
    const onlyNewer = document.getElementById('only-newer')?.checked ?? true;
    const stopAlphaId = document.getElementById('stop-alpha-id')?.value?.trim() || ref?.latestId || null;
    let currentRef = ref;

    if (onlyNewer && (!currentRef || !currentRef.ids?.length)) {
      currentRef = await getOrInitReference(records);
    }

    button.disabled = true;
    button.classList.add('loading');
    button.textContent = 'Starting scraper…';

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) throw Error('Active tab not found.');
      const url = new URL(tab.url);
      if (!['trexsim.com', 'www.trexsim.com'].includes(url.hostname) || !url.pathname.includes('/trexsim/pysim/alphalist')) {
        throw Error('The active tab is not a Trexsim alpha-list page.');
      }

      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['data/scraped-reference.js', 'content/alphalist-scraper.js'] });

      await chrome.tabs.sendMessage(tab.id, {
        type: 'scrape-alpha-list',
        onlyWithIR,
        onlyNewer,
        stopAlphaId,
        knownIds: onlyNewer ? (currentRef?.ids || []) : [],
        latestKnownId: stopAlphaId
      });

      const s = document.getElementById('list-scrape-status');
      if (s) {
        s.textContent = onlyNewer && stopAlphaId
          ? `Scraping new alphas (stopping at #${stopAlphaId})… Keep tab open.`
          : 'Scraping list pages, then alpha detail pages. Keep tab open.';
      }
    } catch (error) {
      const s = document.getElementById('list-scrape-status');
      if (s) s.textContent = `Could not start scraper: ${error.message || error}`;
      button.disabled = false;
      button.classList.remove('loading');
      button.textContent = 'Scrape Alpha List';
    }
  };

  document.getElementById('download-list')?.addEventListener('click', () => {
    download('trexsim-alphas-new.json', JSON.stringify(storage.alphaListScrapeResult || [], null, 2), 'application/json');
  });

  document.getElementById('download-list-md')?.addEventListener('click', () => {
    const alphas = (storage.alphaListScrapeResult || []).filter(a => !a.error && a.code);
    download('trexsim-alphas-new.md', AlphaMarkdown.HEADER + alphas.map(AlphaMarkdown.render).join(''));
  });

  document.getElementById('download-merged-md')?.addEventListener('click', async () => {
    const newAlphas = (storage.alphaListScrapeResult || []).filter(a => !a.error && a.code);
    const newRendered = newAlphas.map(AlphaMarkdown.render).join('');
    let baseText = '';
    const h = await AlphaIDB.idbGet('scrapedReferenceHandle');
    if (h && await AlphaFile.permission(h)) {
      baseText = await AlphaFile.read(h);
    } else if (dbText) {
      baseText = dbText;
    }
    const cleanBase = baseText ? baseText.replace(/^# Trexsim Alpha Database\s*\n\s*A locally maintained database of Trexsim alpha experiments\.\s*\n\s*---\s*\n?/i, '') : '';
    const merged = AlphaMarkdown.HEADER + newRendered + cleanBase;
    download('trexsim-alphas-scraped.md', merged);
  });
}

function download(name,text,type){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
async function buttonProgress(button, action) { const label=button.textContent;button.disabled=true;button.classList.add('loading');button.textContent='Saving…';try{const result=await action();if(button.isConnected){button.classList.remove('loading');button.classList.add('saved');button.textContent=result?.status==='duplicate'?'Already saved':'Appended';setTimeout(()=>{if(button.isConnected){button.classList.remove('saved');button.textContent=label;button.disabled=false}},1400)}return result}catch(error){if(button.isConnected){button.classList.remove('loading');button.textContent='Retry';button.disabled=false}throw error} }
function detail(a){current=a;app.innerHTML=`<button class="secondary" id="back">← Back</button><section class="card"><h2>Alpha ${esc(a.id)}</h2><div class="metric-grid">${[['IR',a.metrics.ir],['Return',a.metrics.ret],['TVR',a.metrics.tvr],['DD',a.metrics.dd],['IR/TVR',a.metrics.irTvr]].map(([k,v])=>`<span>${k}: <b>${esc(v)}</b></span>`).join('')}</div><p>Code</p><button id="copy">Copy Code</button><pre>${esc(a.code)}</pre><label>Tags (comma separated)</label><input id="tags" value="${esc((a.tags||[]).join(', '))}"><label>Notes</label><textarea id="notes">${esc(a.notes||'')}</textarea><button id="edit">Save Notes & Tags</button><button class="secondary" id="open">Open Trexsim</button></section><div id="status" class="status"></div>`;
document.getElementById('back').onclick=render;document.getElementById('copy').onclick=()=>navigator.clipboard.writeText(a.code||'');document.getElementById('edit').onclick=()=>{a.tags=document.getElementById('tags').value.split(',').map(x=>x.trim()).filter(Boolean);a.notes=document.getElementById('notes').value;persistEdit()};document.getElementById('open').onclick=()=>chrome.tabs.create({url:`https://www.trexsim.com/trexsim/pysim/alpha/${encodeURIComponent(a.id)}`});}

async function renderUi(){
 let handle; try{handle=await loadDb()}catch{handle=null}
 const storage=await chrome.storage.local.get(['latestAlpha','captureStatus','storeDailyData','alphaListScrapeStatus','alphaListScrapeResult','alphaListScrapeRun','scrapedReference','manualStopAlphaId']);
 const ref = await getOrInitReference(records);
 const stopId = storage.manualStopAlphaId || ref?.latestId || '718454';
 const alpha=storage.latestAlpha;

 if(!handle){
   app.innerHTML=`<section class="card">No database connected.<p><button id="connect">Connect alphas.md</button></p><div class="muted">${storage.captureStatus==='NO_FILE'?'Connect alphas.md first.':''}</div></section>${listScraperCard(storage, ref, stopId)}`;
   document.getElementById('connect').onclick=connect;
   bindListScraper(storage, ref);
   return;
 }

 let permitted=await AlphaFile.permission(handle);
 if(!permitted&&!requestedPermissionThisOpen){requestedPermissionThisOpen=true;try{permitted=await AlphaFile.permission(handle,true)}catch{}}
 if(!permitted){
   app.innerHTML=`<section class="card">File permission required.<p><button id="reconnect">Reconnect File</button></p></section>${listScraperCard(storage, ref, stopId)}`;
   document.getElementById('reconnect').onclick=e=>buttonProgress(e.currentTarget,()=>reconnectAndSave(handle));
   bindListScraper(storage, ref);
   return;
 }

 app.innerHTML=`<section class="card"><b>Database</b><div>${esc(handle.name)} · ● Connected</div><div class="muted">Stored Alphas: ${records.length}</div><button class="secondary" id="change">Change Database</button><button class="secondary" id="openfile">Open Database</button></section><section class="card"><b>Latest Alpha</b>${alpha?`<p>ID ${esc(alpha.id)} · IR ${esc(alpha.metrics.ir)} · Return ${esc(alpha.metrics.ret)} · TVR ${esc(alpha.metrics.tvr)} · DD ${esc(alpha.metrics.dd)}</p><button id="save">Save Current Alpha</button>`:'<p class="muted">Trexsim result not detected.</p>'}<div id="status" class="status">${esc(messageFor(storage.captureStatus))}</div></section>${listScraperCard(storage, ref, stopId)}<section class="card"><button id="searchBtn">Search Alphas</button><button id="csv">Export CSV</button><label><input id="daily" type="checkbox" ${storage.storeDailyData?'checked':''} style="width:auto"> Store daily simulation data</label><input id="query" placeholder="Search code, tags, notes or metrics"><select id="sort"><option value="ir">IR descending</option><option value="ret">Return</option><option value="tvr">TVR</option><option value="dd">Drawdown</option><option value="irTvr">IR/TVR</option><option value="date">Date</option></select><div class="list" id="list"></div></section>`;
 document.getElementById('change').onclick=()=>connect(true);document.getElementById('openfile').onclick=()=>{const url=URL.createObjectURL(new Blob([dbText],{type:'text/markdown'}));chrome.tabs.create({url});setTimeout(()=>URL.revokeObjectURL(url),60000)};
 document.getElementById('save')?.addEventListener('click',async e=>{const r=await buttonProgress(e.currentTarget,()=>msg('manual-save',{alpha}));status(messageFor(r?.error||r?.status||'WRITE'))});
 bindListScraper(storage, ref);
 document.getElementById('csv').onclick=exportCsv;document.getElementById('daily').onchange=e=>chrome.storage.local.set({storeDailyData:e.target.checked});
 const refresh=()=>{const query=document.getElementById('query').value.toLowerCase(), sort=document.getElementById('sort').value;const rows=records.filter(a=>JSON.stringify(a).toLowerCase().includes(query));rows.sort((a,b)=>sort==='date'?String(b.simulatedOn).localeCompare(String(a.simulatedOn)):Number(b.metrics?.[sort]||0)-Number(a.metrics?.[sort]||0));document.getElementById('list').innerHTML=rows.map((a,i)=>`<button data-i="${i}">Alpha ${esc(a.id)} · IR ${esc(a.metrics.ir)} · ${esc(a.code.slice(0,55))}</button>`).join('');document.querySelectorAll('#list button').forEach((b,i)=>b.onclick=()=>detail(rows[i]));};
 document.getElementById('query').oninput=refresh;document.getElementById('sort').onchange=refresh;document.getElementById('searchBtn').onclick=()=>document.getElementById('query').focus();refresh();
 if(alpha&&['PERMISSION','WRITE'].includes(storage.captureStatus)) savePending(alpha);
}

async function render(){try{await renderUi()}catch(error){app.innerHTML=`<section class="card"><b>Could not load the alpha database UI.</b><p class="muted">${esc(error?.message||error)}</p><button id="retry">Retry</button><button class="secondary" id="connect-retry">Connect alphas.md</button></section>`;document.getElementById('retry').onclick=render;document.getElementById('connect-retry').onclick=connect}}
function exportCsv(){const fields=['id','uuid','simulatedOn','ir','ret','tvr','dd','irTvr','booksize','numStocks','liq','liqn','region','universe','neutralization','mode','lookback','delay','code','tags','notes'];const cell=x=>'"'+String(x??'').replace(/"/g,'""')+'"';const rows=records.map(a=>[a.id,a.uuid,a.simulatedOn,...['ir','ret','tvr','dd','irTvr','booksize','numStocks','liq','liqn'].map(k=>a.metrics?.[k]),...['region','universe','neutralization','mode','lookback','delay'].map(k=>a.settings?.[k]),a.code,(a.tags||[]).join(';'),a.notes].map(cell).join(','));const csv=[['alpha_id','alpha_uuid','simulated_on','ir','ret','tvr','dd','ir_tvr','booksize','num_stocks','liq','liqn','region','universe','neutralization','mode','lookback','delay','code','tags','notes'].join(','),...rows].join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download='alphas.csv';a.click();URL.revokeObjectURL(url);}

chrome.storage.onChanged.addListener((changes) => {
  if (changes.alphaListScrapeStatus && !changes.alphaListScrapeResult && !changes.latestAlpha && !changes.captureStatus) {
    const el = document.getElementById('list-scrape-status');
    if (el) { el.textContent = changes.alphaListScrapeStatus.newValue || ''; return; }
  }
  clearTimeout(renderTimer);
  renderTimer = setTimeout(render, 300);
});

render();
})();
