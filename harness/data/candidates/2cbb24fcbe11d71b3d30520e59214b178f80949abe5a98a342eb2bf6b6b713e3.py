pm_move = (close - close_price_first_hour) / at_zero2nan(close_price_first_hour)
vol = ts_std(ret1_vix, 10)
sig = -ts_mean(pm_move / at_zero2nan(vol), 3)
alpha = cs_scale(cs_indneut(cs_rank(sig), subindustry))
# lookback = 300