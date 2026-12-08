s = cs_rank(-ts_corr_binary(ret1, ret1_vix, 120)) + 0.5 * cs_rank(-ts_std(ret1, 120))
alpha = cs_scale(cs_indneut(cs_rank(s), industry))