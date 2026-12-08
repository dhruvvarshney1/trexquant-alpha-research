pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


roa = ts_fill(return_on_assets)
fund_quality = cs_rank(roe) + 0.5 * cs_rank(roa) - cs_rank(lev)                         # also try normalized_roe in place of roa
price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.24 * at_nan2zero(cs_zscore(price_revert)))                                         # sweep 3 / 5