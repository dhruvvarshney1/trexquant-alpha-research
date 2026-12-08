range_pos    = (2 * close - high - low) / at_zero2nan(high - low)
clv_rev      = -cs_zscore(ts_mean(range_pos, 3))
quality      = cs_zscore(return_on_equity) - cs_zscore(net_debt_to_shareholders_equity)
alpha        = cs_scale(cs_indneut(clv_rev + quality, industry))