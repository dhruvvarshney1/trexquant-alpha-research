own_ret5 = ts_sum(ret1, 5)
peer_mean_5d = own_ret5 - cs_indneut(own_ret5, subindustry)
lead_lag_gap = ts_delay(peer_mean_5d, 1) - own_ret5
lead_lag_smooth = ts_mean_exp(ts_norm(lead_lag_gap, 63), 10, 0.20)
alpha = cs_scale(cs_indneut(cs_rank(lead_lag_smooth), industry))