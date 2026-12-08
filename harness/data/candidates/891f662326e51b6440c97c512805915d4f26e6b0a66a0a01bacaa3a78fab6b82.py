clv      = (2*close - high - low) / at_zero2nan(high - low)
reversal = -cs_zscore(ts_mean(clv, 5))
quality  = cs_zscore(ts_mean(return_on_equity, 252)) - cs_zscore(ts_mean(net_debt_to_shareholders_equity, 252)) + cs_zscore(ts_mean(cash_from_operations / at_zero2nan(mktcap), 252))
alpha    = cs_scale(cs_indneut(reversal + quality, industry))