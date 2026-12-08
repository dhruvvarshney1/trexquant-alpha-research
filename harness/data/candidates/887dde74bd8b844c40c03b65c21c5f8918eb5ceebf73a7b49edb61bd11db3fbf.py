pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


roe_w = cs_winsor(roe, 0.02, False)
lev_w = cs_winsor(lev, 0.02, False)
roe_c = np.where(eq <= 0, -1e6, roe_w)
lev_c = np.where(eq <= 0,  1e6, lev_w)
fund_quality = cs_indneut(at_nan2zero(cs_rank(roe_c) - cs_rank(lev_c)), industry)
price_revert = -cs_rank(ts_mean_exp(pp, 10, 0.1))
raw    = at_nan2zero(cs_zscore(fund_quality)) + 0.5 * at_nan2zero(cs_zscore(price_revert))
smooth = ts_mean_exp(raw, 5, 0.1)
alpha  = at_zero2nan(cs_scale(cs_indneut(smooth, industry)))                                        # sweep 3 / 5