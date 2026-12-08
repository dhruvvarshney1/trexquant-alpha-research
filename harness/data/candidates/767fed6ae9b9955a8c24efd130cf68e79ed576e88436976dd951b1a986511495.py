g_c = open / at_zero2nan(ts_delay(close, 1)) - 1
g_h = open / at_zero2nan(ts_delay(high, 1)) - 1
g_l = open / at_zero2nan(ts_delay(low, 1)) - 1
alpha = -at_signlog(cs_zscore(g_c) + cs_zscore(g_h) + cs_zscore(g_l))