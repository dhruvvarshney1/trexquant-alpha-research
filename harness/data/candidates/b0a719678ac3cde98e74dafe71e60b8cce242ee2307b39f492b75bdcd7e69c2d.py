annual_return = ts_norm(ts_sum(ret1, 252), 252)
reversal_signal = -cs_zscore(annual_return)
alpha = cs_scale(cs_indneut(reversal_signal, industry))