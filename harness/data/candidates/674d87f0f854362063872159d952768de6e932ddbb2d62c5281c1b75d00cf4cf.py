history_score = ts_zscore(ret1, 252)
reversal_signal = -history_score
alpha = cs_factorneut(reversal_signal, [barra_beta])