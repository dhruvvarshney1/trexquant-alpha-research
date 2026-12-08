clv      = (2*close - high - low) / at_zero2nan(high - low)
reversal = -cs_zscore(ts_mean(clv, 10))
quality  = cs_zscore(return_on_equity) - cs_zscore(net_debt_to_shareholders_equity)
alpha    = cs_scale(cs_indneut(reversal + quality, industry))