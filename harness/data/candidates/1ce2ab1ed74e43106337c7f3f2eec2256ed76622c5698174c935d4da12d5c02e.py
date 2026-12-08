typical_price = (high + low + close) / 3.0
rel_volume = cs_rank(volume)
rel_price = cs_rank(typical_price)


# Delay co-movement by 1 day to use yesterday's signal for today's position
co_movement = ts_corr_binary(rel_volume, rel_price, 5)
co_movement_delayed = ts_delay(co_movement, 1)


smoothed = ts_mean_exp(co_movement_delayed, 10, 0.2)
ranked_pressure = cs_rank(smoothed)


# Long high co-movement (not short)
alpha = -1*cs_scale(cs_indneut(ranked_pressure, industry)) + cs_scale(cs_indneut(cs_rank(-smoothed), industry))


# Recommended lookback: 300