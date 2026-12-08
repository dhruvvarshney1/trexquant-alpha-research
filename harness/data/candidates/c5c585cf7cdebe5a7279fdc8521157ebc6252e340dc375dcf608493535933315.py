lookback = 200
clv = ((close - low) - (high - close)) / at_zero2nan(high - low)
eq  = ts_fill(total_shareholders_equity)
ok  = eq > 0                                   # negative equity flips ROE and leverage signs
roe = np.where(ok, ts_fill(return_on_equity), np.nan)
lev = np.where(ok, ts_fill(net_debt_to_shareholders_equity), np.nan)


quality      = cs_rank(roe) - cs_rank(lev)
clv_reversal = -cs_rank(ts_mean(clv, 5))       # the "- 1.5" does nothing under cs_zscore
alpha = at_zero2nan(at_nan2zero(cs_zscore(quality)) + 0.5 * at_nan2zero(cs_zscore(clv_reversal)))