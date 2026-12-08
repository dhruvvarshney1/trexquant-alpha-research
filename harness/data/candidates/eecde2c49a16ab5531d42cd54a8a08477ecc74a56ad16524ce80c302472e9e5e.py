pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))
fund_quality = cs_rank(roe) - cs_rank(lev)
raw   = at_nan2zero(cs_zscore(fund_quality)) + 0.24 * at_nan2zero(cs_zscore(price_revert))
alpha = at_zero2nan(ts_mean_exp(raw, 3, 0.1))                                           # sweep 3 / 5