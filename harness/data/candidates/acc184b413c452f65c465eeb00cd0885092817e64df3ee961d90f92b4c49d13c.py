peer_move = cs_indneut(ret10, subindustry)
peer_vol = ts_std(peer_move, 30)
normalized_spread = peer_move / at_zero2nan(peer_vol)
alpha = cs_scale(cs_indneut(cs_rank(-normalized_spread), subindustry))