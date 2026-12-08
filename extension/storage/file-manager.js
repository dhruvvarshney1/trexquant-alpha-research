(() => {
async function getHandle() { return AlphaIDB.idbGet('database'); }
async function permission(handle, request = false) { let p = await handle.queryPermission({ mode: 'readwrite' }); if (p !== 'granted' && request) p = await handle.requestPermission({ mode: 'readwrite' }); return p === 'granted'; }
async function read(handle) { return (await handle.getFile()).text(); }
async function write(handle, text) { const w = await handle.createWritable(); try { await w.write(text); await w.close(); } catch (e) { await w.abort(); throw e; } }
async function save(alpha) {
  const handle = await getHandle(); if (!handle) return { error: 'NO_FILE' };
  if (!await permission(handle)) return { error: 'PERMISSION' };
  try { const old = await read(handle); if (AlphaMarkdown.findDuplicate(old, alpha)) return { status: 'duplicate' }; await write(handle, AlphaMarkdown.append(old, alpha)); return { status: 'saved' }; }
  catch { return { error: 'WRITE' }; }
}
globalThis.AlphaFile = { getHandle, permission, read, write, save };
})();
