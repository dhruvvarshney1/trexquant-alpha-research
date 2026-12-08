pm_move = (close - close_price_first_hour) / close_price_first_hour
sig = -ts_mean(pm_move, 3)
alpha = cs_scale(cs_indneut(cs_rank(sig), subindustry))
# lookback = 300