gold_mom = ts_norm(ret1_gld, 60)
gold_beta = ts_corr_binary(ret1, ret1_gld, 120)
alpha = cs_scale(cs_indneut(cs_rank(gold_beta) * gold_mom, industry))