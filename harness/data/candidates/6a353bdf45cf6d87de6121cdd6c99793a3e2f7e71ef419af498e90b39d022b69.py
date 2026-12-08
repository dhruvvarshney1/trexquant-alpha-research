# lookback = 300
pm_move = (close - close_price_first_hour) / close_price_first_hour
raw = ts_norm(pm_move, 20)
smoothed = ts_mean_exp(raw, 10, 0.2)
# note: minus INSIDE rank to keep long-short balance
alpha = cs_scale(cs_indneut(cs_rank(-smoothed), industry))