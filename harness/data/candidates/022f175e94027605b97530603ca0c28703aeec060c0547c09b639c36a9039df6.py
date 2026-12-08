peer_move = cs_indneut(ret5, subindustry)
spread_persistence = ts_mean_exp(peer_move, 20, 0.10)
alpha = cs_scale(cs_indneut(cs_rank(-spread_persistence), subindustry))