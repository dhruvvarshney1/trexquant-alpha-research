ey_rank = cs_rank(earnings_yield)
ey_z = cs_zscore(ey_rank)
ey_neutral = cs_indneut(ey_z, industry)
ey_clean = at_nan2zero(ey_neutral)

roe_rank = cs_rank(return_on_equity)
roe_z = cs_zscore(roe_rank)
roe_neutral = cs_indneut(roe_z, industry)
roe_clean = at_nan2zero(roe_neutral)

cfni_rank = cs_rank(cash_flow_to_net_income_ratio)
cfni_z = cs_zscore(cfni_rank)
cfni_neutral = cs_indneut(cfni_z, industry)
cfni_clean = at_nan2zero(cfni_neutral)

quality = (ey_clean + roe_clean + cfni_clean) / 3.0
quality_lag = ts_delay(quality, 1)
alpha = cs_scale(quality_lag)