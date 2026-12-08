pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


roe_c = np.where(eq <= 0, -1e6, cs_winsor(roe, 0.02, False))
lev_c = np.where(eq <= 0,  1e6, cs_winsor(lev, 0.02, False))
fund_quality = cs_rank(roe_c) - cs_rank(lev_c)
price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.24 * at_nan2zero(cs_zscore(price_revert)))