(() => {
  const num = v => { if (v == null || v === '') return null; const n = Number(String(v).replace(/[%,$]/g, '').trim()); return Number.isFinite(n) ? n : v; };
  const pick = (o, ...keys) => { for (const k of keys) if (o?.[k] != null) return o[k]; return null; };
  function parseTrexsimContext(c) {
    const stats = c.stats_data?.metrics || c.stats_data || c.stats || {};
    const values = {};
    const aliases = { ir: ['ir', 'IR'], ret: ['ret', 'return', 'Return'], tvr: ['tvr', 'TVR'], dd: ['dd', 'drawdown', 'Drawdown'], irTvr: ['ir_tvr', 'irTvr', 'IR/TVR'], booksize: ['booksize', 'book_size'], numStocks: ['num_stocks', 'numstks', 'numStocks', 'stocks'], liq: ['liq', 'liquidity'], liqn: ['liqn', 'liquidity_n'] };
    for (const [key, names] of Object.entries(aliases)) {
      let value = pick(stats, ...names) ?? pick(c, ...names);
      if (value == null && Array.isArray(stats)) { const row = stats.find(x => names.some(n => String(x.name ?? x.label ?? '').toLowerCase() === n.toLowerCase())); value = row?.value; }
      if (key === 'booksize' || key === 'numStocks') values[key] = value == null ? null : String(value);
      else values[key] = num(value);
    }
    let ru = c.region_universe;
    if (ru && typeof ru === 'object') ru = ru.name || ru.value || ru;
    const list = c.region_universe_list;
    if (Array.isArray(list) && ru != null) {
      const found = list.find(x => {
        if (typeof x === 'string') return x === ru || x === String(ru);
        return x.value === ru || x.id === ru || x.name === ru;
      });
      if (found) {
        if (typeof found === 'string') {
          const [region, universe] = found.split(/[_/:]/);
          values.region = region?.toLowerCase() || null;
          values.universe = universe?.toLowerCase() || null;
        } else {
          values.region = found.region || found.region_name;
          values.universe = found.universe || found.universe_name;
        }
      }
    }
    if (!values.region && typeof ru === 'string') { const [region, universe] = ru.split(/[_/:]/); values.region = region?.toLowerCase() || null; values.universe = universe?.toLowerCase() || null; }
    if (values.irTvr == null && values.ir != null && values.tvr) values.irTvr = Number((values.ir / Math.sqrt(values.tvr)).toFixed(3));
    const errorValue = c.error_message || c.error || c.exception || c.validation_errors || '';
    const error = Array.isArray(errorValue) ? errorValue.map(x => typeof x === 'string' ? x : x?.message || JSON.stringify(x)).join('; ')
      : typeof errorValue === 'string' ? errorValue : errorValue?.message || (errorValue ? JSON.stringify(errorValue) : '');
    return { id: c.alpha_id == null ? null : String(c.alpha_id), uuid: c.alpha_uuid || null, code: c.expression || null, simulatedOn: c.simulated_on || null, error,
      metrics: { ir: values.ir, ret: values.ret, tvr: values.tvr, dd: values.dd, irTvr: values.irTvr, booksize: values.booksize, numStocks: values.numStocks, liq: values.liq, liqn: values.liqn },
      settings: { region: values.region || c.region || null, universe: values.universe || c.universe || null, neutralization: c.neut ?? c.neutralization ?? null, mode: String(c.mode ?? '').replace(/^os_/, '') || null, lookback: c.lookback ?? null, delay: c.delay ?? null },
      status: c.status ?? c.simulation_status ?? null, simresdata: c.simresdata ?? null };
  }
  function walkRoots(root, out = []) {
    if (!root || out.includes(root)) return out;
    out.push(root);
    for (const el of root.querySelectorAll?.('*') || []) if (el.shadowRoot) walkRoots(el.shadowRoot, out);
    return out;
  }
  function extractVisibleTrexsimAlpha() {
    const roots = walkRoots(document);
    const editors = roots.flatMap(root => [...(root.querySelectorAll?.('.cm-content') || [])]);
    const code = editors.map(el => el.innerText || el.textContent || '').find(text => text.trim())?.trim() || null;
    const text = roots.map(root => root.querySelector?.('main')?.innerText || (root === document ? document.body?.innerText : root.innerText || root.textContent) || '').join('\n');
    const metric = (labels, pattern) => {
      for (const label of labels) {
        const re = new RegExp(`(?:^|\\n)\\s*${label}\\s*(?:\\n|:)\\s*(${pattern})`, 'im');
        const value = text.match(re)?.[1];
        if (value != null) return value;
      }
      return null;
    };
    const numeric = labels => { const value = metric(labels, '-?\\d+(?:\\.\\d+)?'); return value == null ? null : Number(value); };
    const id = location.pathname.match(/\/alpha\/([^/?#]+)/i)?.[1] || null;
    const uuid = text.match(/\b[\da-f]{32}\b|\b[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}\b/i)?.[0] || null;
    const metrics = {
      ir: numeric(['IR']), ret: numeric(['Ret', 'Return']), tvr: numeric(['TVR']), dd: numeric(['DD', 'Drawdown']),
      irTvr: numeric(['IR/TVR', 'IR\\s*\\/\\s*(?:sqrt|sqr|√)\\s*\\(?\\s*TVR\\s*\\)?', 'IR_TVR']), booksize: metric(['Booksize', 'Book Size'], '[\\d.]+\\s*x\\s*[\\d.]+'),
      numStocks: metric(['NumStks', 'Stocks', 'Num Stocks'], '[\\d,]+\\s*[-x/]\\s*[\\d,]+'),
      liq: numeric(['Liq', 'Liquidity']), liqn: numeric(['LiqN', 'Liq N', 'Liquidity N'])
    };
    if (metrics.irTvr == null && metrics.ir != null && metrics.tvr > 0) metrics.irTvr = Number((metrics.ir / Math.sqrt(metrics.tvr)).toFixed(3));
    const universe = text.match(/\btop\d+\b/i)?.[0]?.toLowerCase() || null;
    const region = text.match(/\b(us|eu|asia|global|china|japan)\b/i)?.[0]?.toLowerCase() || null;
    const neutralization = text.match(/\b(industry|sector|market|subindustry)\b/i)?.[0]?.toLowerCase() || null;
    const mode = text.match(/\b(fast|slow)\s*(?:os)?\b/i)?.[1]?.toLowerCase() || null;
    const lookback = text.match(/\b(?:lookback|lb)\s*[:=]?\s*(\d+)\b/i)?.[1] || null;
    const delay = text.match(/\bdelay\s*[:=]?\s*(\d+)\b/i)?.[1] || null;
    const simulatedOn = text.match(/(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2},?\s+\d{4}(?:\s+at\s+\d{1,2}:\d{2}:\d{2})?/i)?.[0] || null;
    const alert = roots.flatMap(root => [...(root.querySelectorAll?.('[role="alert"], .alert, .error, .text-danger') || [])])
      .filter(el => el.getClientRects?.().length).map(el => (el.innerText || el.textContent || '').trim()).find(Boolean) || '';
    const error = alert || text.match(/.{0,80}(?:error|failed|invalid|exception).{0,120}/i)?.[0] || '';
    if (!code && !error) return { error: 'NO_CONTEXT' };
    return { id, uuid, code, simulatedOn, metrics, error, settings: { region, universe, neutralization, mode, lookback, delay }, status: error ? 'error' : metrics.ir == null ? null : 'success', simresdata: null };
  }
  function extractTrexsimAlpha() {
    const el = document.getElementById('react-context');
    if (!el) return extractVisibleTrexsimAlpha();
    try {
      const context = parseTrexsimContext(JSON.parse(el.textContent));
      const status = String(context.status).toLowerCase();
      if (context.error || (context.metrics.ir != null && ['success','complete','completed','done'].includes(status))) return context;
      const visible = extractVisibleTrexsimAlpha();
      if (visible.error === 'NO_CONTEXT') return context;
      return { ...visible, ...context,
        code: context.code || visible.code,
        simulatedOn: context.simulatedOn || visible.simulatedOn,
        error: context.error || visible.error || '',
        status: context.status || visible.status,
        metrics: Object.fromEntries(Object.keys(visible.metrics).map(key => [key, context.metrics[key] ?? visible.metrics[key]])),
        settings: Object.fromEntries(Object.keys(visible.settings).map(key => [key, context.settings[key] ?? visible.settings[key]])),
        simresdata: context.simresdata ?? visible.simresdata ?? null };
    } catch { return { error: 'INVALID_JSON' }; }
  }
  globalThis.TrexsimParser = { parseTrexsimContext, extractTrexsimAlpha };
})();
