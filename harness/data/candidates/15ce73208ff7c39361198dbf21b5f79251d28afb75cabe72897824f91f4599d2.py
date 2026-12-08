pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
eq  = ts_fill(total_shareholders_equity)
valid = eq > 0
roe = np.where(valid, ts_fill(return_on_equity), np.nan)
lev = np.where(valid, ts_fill(net_debt_to_shareholders_equity), np.nan)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.24 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7


# pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
# eq  = ts_fill(total_shareholders_equity)
# valid = eq > 0
# roe = np.where(valid, ts_fill(return_on_equity), np.nan)
# lev = np.where(valid, ts_fill(net_debt_to_shareholders_equity), np.nan)


# price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))
# fund_quality = cs_indneut(cs_rank(roe) - cs_rank(lev), industry)


# raw   = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.24 * at_nan2zero(cs_zscore(price_revert)))
# alpha = ts_mean_exp(raw, 5, 0.3)