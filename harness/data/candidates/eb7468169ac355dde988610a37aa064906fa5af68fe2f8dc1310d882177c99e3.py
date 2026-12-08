peer_move = cs_indneut(ret5, subindustry)
volume_shock = volume / at_zero2nan(ts_mean(volume, 20))
dislocation = -peer_move * cs_rank(volume_shock)
alpha = cs_scale(cs_indneut(cs_rank(dislocation), subindustry))