returns = ret1
vwap = (high + low + close) / 3.0
cap = mktcap
Ts_Rank = ts_rank
def _f(a): return np.asarray(a, dtype=np.float32)
def rank(x): return cs_rank(_f(x))
def delay(x, d): return ts_delay(_f(x), int(round(d)))
def delta(x, d): return ts_diff(_f(x), int(round(d)))
def stddev(x, d): return ts_std(_f(x), int(round(d)))
def sum(x, d): return ts_sum(_f(x), int(round(d)))
def correlation(x, y, d): return ts_corr_binary(_f(x), _f(y), int(round(d)))
def covariance(x, y, d):
    d = int(round(d)); return ts_corr_binary(_f(x), _f(y), d) * ts_std(_f(x), d) * ts_std(_f(y), d)
def scale(x, a=1.0):
    x = _f(x); s = np.nansum(np.abs(x), axis=0, keepdims=True); s = np.where(s == 0, np.nan, s)
    return a * x / s
def signedpower(x, a): x = _f(x); return np.sign(x) * (np.abs(x) ** a)
SignedPower = signedpower
def decay_linear(x, d):
    x = _f(x); d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d): out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)
def IndNeutralize(x, g): return cs_indneut(_f(x), g)
indneutralize = IndNeutralize
def product(x, d):
    x = _f(x); d = int(round(d)); out = ts_delay(x, 0) * 1.0
    for j in range(1, d): out = out * ts_delay(x, j)
    return out
def ts_argmax(x, d):
    x = _f(x); d = int(round(d)); m = ts_max(x, d); out = np.full(x.shape, np.nan)
    for j in range(d):
        hit = (ts_delay(x, j) == m); out = np.where(np.isnan(out) & hit, float(j), out)
    return out
def ts_argmin(x, d):
    x = _f(x); d = int(round(d)); m = ts_min(x, d); out = np.full(x.shape, np.nan)
    for j in range(d):
        hit = (ts_delay(x, j) == m); out = np.where(np.isnan(out) & hit, float(j), out)
    return out
Ts_ArgMax = ts_argmax
Ts_ArgMin = ts_argmin
def sign(x): return np.sign(_f(x))
Sign = sign
def log(x): return np.log(np.abs(_f(x)) + 1e-12)
Log = log
alpha = (((-1*rank((open-delay(high,1))))*rank((open-delay(close,1))))*rank((open-delay(low,1))))