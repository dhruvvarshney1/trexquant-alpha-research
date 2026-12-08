cfo_lag = ts_delay(cash_from_operations, 1)
mktcap_lag = ts_delay(mktcap, 1)
cf_yield = cfo_lag / (mktcap_lag + 1e-12)
cf_yield = at_nan2zero(cf_yield)
cf_yield_ind = cs_indneut(cf_yield, industry)

# momentum‑reversal component: short‑term minus medium‑term (lagged)
short_mom = ts_delay(ret5, 1)
med_mom = ts_delay(ret20, 1)
mom_rev = short_mom - med_mom   # positive when short‑term outperforms medium‑term (expect reversal)
mom_rev = at_nan2zero(mom_rev)

signal_raw = cf_yield_ind * mom_rev
signal_raw = at_nan2zero(signal_raw)
signal_rank = cs_rank(signal_raw)
signal_z = cs_zscore(signal_rank)
alpha = cs_scale(signal_z)