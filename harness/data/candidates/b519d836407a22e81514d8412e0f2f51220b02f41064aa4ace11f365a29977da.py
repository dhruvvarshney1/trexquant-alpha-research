vix = cs_rank(ts_mean_exp(-ts_corr_binary(ret1, ret1_vix, 120), 20, 0.1))
val = cs_rank(earnings_yield)
alpha = cs_scale(cs_indneut(cs_rank(0.5 * vix + 0.5 * val), industry))