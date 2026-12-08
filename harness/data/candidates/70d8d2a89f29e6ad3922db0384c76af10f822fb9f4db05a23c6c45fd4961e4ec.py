signed_impact = at_nan2zero(ret1 / (close * volume + 1e-12))
signed_impact_z = ts_zscore(signed_impact, 20)
signed_impact_z_lag = ts_delay(signed_impact_z, 1)
signal = - signed_impact_z_lag
alpha = cs_scale(cs_indneut(signal, industry))