(() => {
const DB_NAME = 'trexsim-alpha-tracker';
function openDb() { return new Promise((resolve, reject) => { const r = indexedDB.open(DB_NAME, 1); r.onupgradeneeded = () => r.result.createObjectStore('handles'); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); }); }
async function idbGet(key) { const db = await openDb(); return new Promise((resolve, reject) => { const r = db.transaction('handles').objectStore('handles').get(key); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); }); }
async function idbSet(key, value) { const db = await openDb(); return new Promise((resolve, reject) => { const r = db.transaction('handles', 'readwrite').objectStore('handles').put(value, key); r.onsuccess = () => resolve(); r.onerror = () => reject(r.error); }); }
globalThis.AlphaIDB = { idbGet, idbSet };
})();
