ey_rank = cs_rank(earnings_yield)
ey_neutral = cs_indneut(ey_rank, industry)
ey_clean = at_nan2zero(ey_neutral)
ey_z = cs_zscore(ey_clean)

roe_rank = cs_rank(return_on_equity)oe_neutral = cs_indneut(roe_rank, industry)oe_clean = at_nan2zero(roe_neutral)oe_z = cs_zscore(roe_clean)

cfni_rank = cs_rank(cash_flow_to_net_income_ratio)
cfni_neutral = cs_indneut(cfni_rank, industry)
cfni_clean = at_nan2zero(cfni_neutral)
cfni_z = cs_zscore(cfni_clean)

quality = (ey_z + roe_z + cfni_z) / 3.0
quality_lag = ts_delay(quality, 1)
alpha = cs_scale(cs_indneut(quality_lag, industry))