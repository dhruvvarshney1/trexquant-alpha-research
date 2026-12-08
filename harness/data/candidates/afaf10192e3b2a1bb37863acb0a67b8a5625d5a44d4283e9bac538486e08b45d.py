peer_deviation = cs_indneut(ts_mean(ret5, 3), industry)
reversion = -ts_zscore(peer_deviation, 20)
alpha = cs_scale(cs_indneut(cs_rank(reversion), industry))