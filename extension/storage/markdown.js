(() => {
const HEADER = '# Trexsim Alpha Database\n\nA locally maintained database of Trexsim alpha experiments.\n\n---\n';
const mdEsc = x => String(x ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>');
const key = a => a.uuid ? `uuid:${a.uuid}` : `id:${a.id}|${a.simulatedOn}`;
function render(a) {
  const m = a.metrics || {}, s = a.settings || {}, id = a.id || 'Unknown';
  const labels = ['IR', 'Ret', 'TVR', 'DD', 'IR/TVR', 'Book', 'Stocks', 'Liq', 'LiqN'];
  const values = [m.ir, m.ret, m.tvr, m.dd, m.irTvr, m.booksize, m.numStocks, m.liq, m.liqn];
  return `<!-- alpha-tracker:${key(a)} -->\n<!-- alpha-meta:${JSON.stringify({ uuid: a.uuid, simulatedOn: a.simulatedOn, settings: s })} -->\n## Alpha ${mdEsc(id)}\n\n| ${labels.join(' | ')} |\n|${labels.map(() => '---:').join('|')}|\n| ${values.map(mdEsc).join(' | ')} |\n\n<details><summary>Code</summary>\n\n\`\`\`python\n${a.code || ''}\n\`\`\`\n\n</details>${(a.tags?.length ? `\n\nTags: ${a.tags.map(mdEsc).join(', ')}` : '')}${a.notes ? `\n\nNotes: ${mdEsc(a.notes)}` : ''}${a.dailyData == null ? '' : `\n\n\`\`\`json\n${typeof a.dailyData === 'string' ? a.dailyData : JSON.stringify(a.dailyData)}\n\`\`\``}\n\n---\n\n`;
}
function parse(markdown) {
  const chunks = markdown.split(/(?=<!-- alpha-tracker:)/).slice(1);
  return chunks.map(block => {
    const compact = block.match(/^<!-- alpha-tracker:([^>]+) -->\r?\n<!-- alpha-meta:(.*?) -->\r?\n## Alpha ([^\r\n]*)/);
    if (compact) {
      const meta = JSON.parse(compact[2]), id = compact[3];
      const rows = block.match(/\| IR \| Ret \| TVR \| DD \| IR\/TVR \| Book \| Stocks \| Liq \| LiqN \|\r?\n\|[^\n]*\|\r?\n\|([^\n]*)\|/);
      const [ir, ret, tvr, dd, irTvr, booksize, numStocks, liq, liqn] = rows?.[1].split('|').map(x => x.trim()) || [];
      const code = block.match(/```\w*\r?\n([\s\S]*?)\r?\n```/)?.[1] || '';
      const tags = block.match(/\nTags: ([^\n]*)/)?.[1]?.split(',').map(x => x.trim()).filter(Boolean) || [];
      const notes = block.match(/\nNotes: ([\s\S]*?)(?=\n\n```json|\n\n---)/)?.[1] || '';
      const dailyData = block.match(/```json\r?\n([\s\S]*?)\r?\n```/)?.[1];
      return { id, uuid: meta.uuid, simulatedOn: meta.simulatedOn, code, metrics: { ir, ret, tvr, dd, irTvr, booksize, numStocks, liq, liqn }, settings: meta.settings || {}, tags, notes, ...(dailyData ? { dailyData } : {}) };
    }
    const id = block.match(/\*\*Alpha ID:\*\* (.*?)\s{2,}/)?.[1] || '';
    const uuid = block.match(/\*\*Alpha UUID:\*\* (.*?)\s{2,}/)?.[1] || '';
    const simulatedOn = block.match(/\*\*Simulated:\*\* (.*?)\s{2,}/)?.[1] || '';
    const code = block.match(/### Alpha Code\s*\n\s*```\w*\n([\s\S]*?)\n```/)?.[1] || '';
    const table = section => Object.fromEntries([...((block.split(`### ${section}`)[1] || '').split('\n\n')[0] || '')].length ? (block.split(`### ${section}`)[1] || '').split('\n\n')[0].split('\n').slice(2).map(l => l.match(/^\|\s*(.*?)\s*\|\s*(.*?)\s*\|$/)).filter(Boolean).map(x => [x[1], x[2]]) : []);
    const metricsRaw = table('Metrics'), settingsRaw = table('Settings');
    const get = (o, k) => o[k] === 'null' ? null : o[k];
    const m = { ir: get(metricsRaw,'IR'), ret: get(metricsRaw,'Return'), tvr: get(metricsRaw,'TVR'), dd: get(metricsRaw,'Drawdown'), irTvr: get(metricsRaw,'IR/TVR'), booksize: get(metricsRaw,'Booksize'), numStocks: get(metricsRaw,'Stocks'), liq: get(metricsRaw,'Liquidity'), liqn: get(metricsRaw,'Liquidity N') };
    const s = { region: get(settingsRaw,'Region'), universe: get(settingsRaw,'Universe'), neutralization: get(settingsRaw,'Neutralization'), mode: get(settingsRaw,'Mode'), lookback: get(settingsRaw,'Lookback'), delay: get(settingsRaw,'Delay') };
    const tags = (block.match(/### Tags\s*\n\s*([^\n]*)/) || [,''])[1].split(',').map(x => x.trim()).filter(Boolean);
    const notes = (block.match(/### Notes\s*\n\s*([\s\S]*?)(?=\n\n---)/) || [,''])[1].replace('<!-- Add notes here -->','').trim();
    const dailyData = block.match(/### Daily Simulation Data\s*\n\s*```json\n([\s\S]*?)\n```/)?.[1];
    return { id, uuid, simulatedOn, code, metrics: m, settings: s, tags, notes, ...(dailyData ? { dailyData } : {}) };
  });
}
function findDuplicate(markdown, alpha) { return markdown.includes(`<!-- alpha-tracker:${key(alpha)} -->`); }
function append(markdown, alpha) { return `${markdown || HEADER}${markdown && !markdown.endsWith('\n') ? '\n' : ''}${render(alpha)}`; }
function update(markdown, alpha) { const marker = `<!-- alpha-tracker:${key(alpha)} -->`; const i = markdown.indexOf(marker); if (i < 0) return append(markdown, alpha); const end = markdown.indexOf('\n---\n', i); return markdown.slice(0, i) + render({ ...parse(markdown.slice(i))[0], ...alpha }) + markdown.slice(end < 0 ? markdown.length : end + 5); }
globalThis.AlphaMarkdown = { HEADER, key, render, parse, findDuplicate, append, update };
})();
