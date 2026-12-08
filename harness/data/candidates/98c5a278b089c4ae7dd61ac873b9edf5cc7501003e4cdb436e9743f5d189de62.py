peer_move = cs_indneut(ret10, industry)
size_weight = cs_rank(at_signlog(mktcap))
signal = -peer_move * size_weight
alpha = cs_scale(cs_indneut(cs_rank(signal), industry))