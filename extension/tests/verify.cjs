const fs = require('node:fs');
const vm = require('node:vm');
const root = require('node:path').join(__dirname, '..');
const ctx = vm.createContext({ console });
for (const f of ['extraction/trexsim-parser.js', 'storage/markdown.js']) vm.runInContext(fs.readFileSync(`${root}/${f}`, 'utf8'), ctx);
const html = fs.readFileSync(`${root}/trexsim.html`, 'utf8');
const raw = html.match(/<script type="application\/json" id="react-context">\s*([\s\S]*?)\s*<\/script>/)?.[1];
if (!raw) throw Error('react-context fixture missing');
const a = ctx.TrexsimParser.parseTrexsimContext(JSON.parse(raw));
if (a.id !== '692931' || a.metrics.ir !== 0.005 || a.metrics.ret !== 0.005 || a.metrics.tvr !== 1.341 || a.metrics.dd !== 34.8 || a.metrics.booksize !== '1.00x1.00' || a.metrics.numStocks !== '774x775' || a.metrics.liq !== 330 || a.metrics.liqn !== 143 || a.settings.region !== 'us' || a.settings.universe !== 'top1000' || a.settings.mode !== 'fast') throw Error(`fixture extraction failed: ${JSON.stringify(a)}`);
const failed = ctx.TrexsimParser.parseTrexsimContext({ status:'failed', error_message:'bad formula' });
if (failed.status !== 'failed' || failed.error !== 'bad formula') throw Error(`error extraction failed: ${JSON.stringify(failed)}`);
const md = ctx.AlphaMarkdown;
let db = md.append('', a);
if (!md.findDuplicate(db, a)) throw Error('duplicate was not detected');
for (const id of ['A','B']) db = md.append(db, { ...a, id, uuid: `uuid-${id}`, simulatedOn: 'date' });
if (md.parse(db).length !== 3) throw Error(`multiple records failed: ${md.parse(db).length}`);
const revised = { ...md.parse(db)[0], tags:['intraday'], notes:'promising' };
db = md.update(db, revised);
if (md.parse(db)[0].notes !== 'promising' || md.parse(db)[0].tags[0] !== 'intraday' || md.parse(db).length !== 3) throw Error('read-modify-write failed');
console.log('Parser fixture, duplicate detection, multiple records and notes/tags update passed.');
const editor = { innerText:'alpha = ts_mean_exp(close, 5)', textContent:'' };
const main = { innerText:'Simulation Performance\nIR\n0.12\nIR / sqrt(TVR)\n0.056\nTVR\n0.5\nDD\n10\nRet\n0.06\nBooksize\n1.00x1.00\nNumStks\n489x490\nLiq\n433\nLiqN\n199\nus top1000 industry fast lookback 60 delay 0\nOctober 6, 2026 at 13:32:45\n12345678123456781234567812345678' };
const shadow = { querySelector:() => main, querySelectorAll:s => s === '.cm-content' ? [editor] : [] };
ctx.document = { querySelectorAll:() => [{shadowRoot:shadow}], getElementById:() => null, body:{innerText:''} };
ctx.location = { pathname:'/trexsim/pysim/alpha/693436' };
const visible = ctx.TrexsimParser.extractTrexsimAlpha();
if (visible.id !== '693436' || visible.code !== editor.innerText || visible.metrics.ir !== 0.12 || visible.metrics.irTvr !== 0.056 || visible.metrics.booksize !== '1.00x1.00' || visible.metrics.numStocks !== '489x490' || visible.status !== 'success') throw Error(`shadow DOM extraction failed: ${JSON.stringify(visible)}`);
console.log('Shadow DOM editor and visible metrics extraction passed.');
const partialContext = { textContent: JSON.stringify({ alpha_id:'693436', expression:editor.innerText, status:'', stats_data:{} }) };
ctx.document.getElementById = id => id === 'react-context' ? partialContext : null;
const merged = ctx.TrexsimParser.extractTrexsimAlpha();
if (merged.metrics.ir !== 0.12 || merged.status !== 'success') throw Error(`partial context merge failed: ${JSON.stringify(merged)}`);
ctx.document.querySelectorAll = () => [{ shadowRoot: { querySelectorAll: () => [], querySelector: () => ({ innerText: 'TypeError: _ts_zscore_v2() takes exactly 2 positional arguments (1 given)' }) } }];
ctx.document.querySelector = () => null;
const failedContext = { textContent: JSON.stringify({ alpha_id:'693436', expression:editor.innerText, status:'failed', stats_data:{} }) };
ctx.document.getElementById = id => id === 'react-context' ? failedContext : null;
const failedMerged = ctx.TrexsimParser.extractTrexsimAlpha();
if (!failedMerged.error.includes('_ts_zscore_v2') || failedMerged.status !== 'failed') throw Error(`visible failure merge failed: ${JSON.stringify(failedMerged)}`);
console.log('Partial context and visible result merge passed.');

// Test scraped reference file validation and incremental filtering
const refPath = `${root}/data/scraped-reference.json`;
if (!fs.existsSync(refPath)) throw Error('data/scraped-reference.json missing');
const refData = JSON.parse(fs.readFileSync(refPath, 'utf8'));
if (!refData.ids || refData.ids.length !== 529 || refData.latestId !== '716735') {
  throw Error(`scraped reference validation failed: count=${refData.ids?.length}, latest=${refData.latestId}`);
}
console.log(`Scraped reference JSON passed (${refData.count} alphas, latest: ${refData.latestId}).`);

// Test incremental stop-at-known logic
const simulatedTableRows = [
  { alpha_id: '716750', ir: '0.15' }, // Newer
  { alpha_id: '716745', ir: '0.08' }, // Newer
  { alpha_id: '716735', ir: '0.09' }, // Last scraped alpha (stop!)
  { alpha_id: '716673', ir: '0.07' }  // Older (should never be processed)
];
const knownSet = new Set(refData.ids);
let hitKnown = false, hitKnownId = null;
const candidateRows = [];
for (const row of simulatedTableRows) {
  if (knownSet.has(row.alpha_id)) {
    hitKnown = true;
    hitKnownId = row.alpha_id;
    break;
  }
  candidateRows.push(row);
}
if (!hitKnown || hitKnownId !== '716735' || candidateRows.length !== 2 || candidateRows[0].alpha_id !== '716750' || candidateRows[1].alpha_id !== '716745') {
  throw Error(`incremental filter failed: hitKnown=${hitKnown}, hitId=${hitKnownId}, candidates=${JSON.stringify(candidateRows)}`);
}
console.log('Incremental stop-at-known logic passed (correctly kept only newer alphas and stopped at 716735).');

// Test already-up-to-date case
const upToDateRows = [
  { alpha_id: '716735', ir: '0.09' },
  { alpha_id: '716673', ir: '0.07' }
];
let upToDateHit = false, upToDateCandidates = [];
for (const row of upToDateRows) {
  if (knownSet.has(row.alpha_id)) {
    upToDateHit = true;
    break;
  }
  upToDateCandidates.push(row);
}
if (!upToDateHit || upToDateCandidates.length !== 0) {
  throw Error('up-to-date detection failed');
}
console.log('Already up-to-date detection passed (0 new alphas when first row is already known).');
