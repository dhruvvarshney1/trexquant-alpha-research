typical_price = (high + low + close) / 3.0
co_movement = ts_corr_binary(cs_rank(volume), cs_rank(typical_price), 10)
# Replace ts_max with ts_rank to measure relative extremeness smoothly
recent_pressure = ts_rank(co_movement, 20)
smoothed = ts_mean_exp(recent_pressure, 5, 0.3)
# POSITIVE sign (betting on volume-price confirmation)
alpha = cs_scale(cs_indneut(cs_rank(smoothed), industry))