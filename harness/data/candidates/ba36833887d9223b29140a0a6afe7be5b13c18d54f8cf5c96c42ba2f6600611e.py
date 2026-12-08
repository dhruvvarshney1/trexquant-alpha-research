clv = ((close - low) - (high - close)) / at_zero2nan(high - low)
clv_signal = -cs_rank(ts_mean(clv, 3) - 1.5)
quality = cs_rank(return_on_equity / at_zero2nan(1 + abs(net_debt_to_shareholders_equity)))
alpha = cs_zscore(quality) + cs_zscore(clv_signal)