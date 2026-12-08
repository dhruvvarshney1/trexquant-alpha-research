day_range = at_zero2nan(high - low)
relative_range = day_range / at_zero2nan(close)
clv = (2.0 * close - high - low) / day_range
weighted_clv = ts_mean(clv * relative_range, 3) / at_zero2nan(ts_mean(relative_range, 3))
clv_reversal = -cs_rank(weighted_clv)
quality = cs_rank(return_on_equity) - cs_rank(net_debt_to_shareholders_equity)
alpha = cs_zscore(quality) + cs_zscore(clv_reversal)