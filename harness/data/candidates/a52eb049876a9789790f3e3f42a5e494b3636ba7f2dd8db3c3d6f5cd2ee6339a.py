spx_mom = ts_norm(ret1_spx, 60)
spx_beta = ts_corr_binary(ret1, ret1_spx, 120)
alpha = cs_scale(cs_indneut(cs_rank(spx_beta) * spx_mom, industry))