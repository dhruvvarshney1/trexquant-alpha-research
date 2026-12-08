pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 10, 0.1))
fund_quality = cs_rank(roe) - cs_rank(lev)
raw = at_nan2zero(cs_zscore(fund_quality)) + at_nan2zero(cs_zscore(price_revert))
alpha = cs_scale(cs_remove_middle(cs_indneut(raw, industry), 0.3))   # sweep 0.2 / 0.3 / 0.4                                        # sweep 3 / 5