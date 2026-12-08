debt_lag = ts_delay(total_debt,1)
mktcap_lag = ts_delay(mktcap,1)
cfo_lag = ts_delay(cash_from_operations,1)
lev = debt_lag / mktcap_lag
lev_rank = ts_rank(lev,20)
lev_z = cs_zscore(lev_rank)
lev_ind = cs_indneut(lev_z, industry)
lev_clean = at_nan2zero(lev_ind)

cf_yield = cfo_lag / mktcap_lag
cf_rank = ts_rank(cf_yield,20)
cf_z = cs_zscore(cf_rank)
cf_ind = cs_indneut(cf_z, industry)
cf_clean = at_nan2zero(cf_ind)

signal_raw = (-lev_clean) + cf_clean
signal_ind = cs_indneut(signal_raw, industry)
alpha = cs_scale(signal_ind)