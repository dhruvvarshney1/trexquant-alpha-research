typical_price = (high + low + close) / 3.0
rel_volume = cs_rank(volume)
rel_price = cs_rank(typical_price)


# Longer correlation window (10 days) captures sustained co-movement
co_movement = ts_corr_binary(rel_volume, rel_price, 10)


# Smooth to reduce noise while preserving signal
smoothed = ts_mean_exp(co_movement, 10, 0.15)


ranked_pressure = cs_rank(smoothed)
alpha = -cs_scale(cs_indneut(ranked_pressure, industry))


# Recommended lookback: 300