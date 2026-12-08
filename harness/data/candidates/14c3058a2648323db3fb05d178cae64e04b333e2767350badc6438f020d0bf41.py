ret_ = ret1
avg_px = (high + low + close) / 3.0
mcap_ = mktcap
T_Rank = ts_rank


def _c(a):
    return np.asarray(a, dtype=np.float32)


def rk(x):
    return cs_rank(_c(x))


def lag(x, n):
    return ts_delay(_c(x), int(round(n)))


def diff_(x, n):
    return ts_diff(_c(x), int(round(n)))


def sd(x, n):
    return ts_std(_c(x), int(round(n)))


def sm(x, n):
    return ts_sum(_c(x), int(round(n)))


def corr_(x, y, n):
    return ts_corr_binary(_c(x), _c(y), int(round(n)))


def cov_(x, y, n):
    n = int(round(n))
    return ts_corr_binary(_c(x), _c(y), n) * ts_std(_c(x), n) * ts_std(_c(y), n)


def scl(x, a=1.0):
alpha = -at_signlog(cs_zscore(open / at_zero2nan(lag(close, 1)) - 1)+ cs_zscore(open / at_zero2nan(lag(high, 1)) - 1)+ cs_zscore(open / at_zero2nan(lag(low, 1)) - 1))