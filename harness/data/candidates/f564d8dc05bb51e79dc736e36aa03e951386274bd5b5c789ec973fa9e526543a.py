typical_price = (high + low + close) / 3.0
rel_volume = cs_rank(volume)
rel_price = cs_rank(typical_price)
co_movement = ts_corr_binary(rel_volume, rel_price, 5)
ranked_pressure = cs_rank(co_movement)
recent_peak = ts_max(ranked_pressure, 5)
alpha = -recent_peak