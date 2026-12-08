market_beta = ts_corr_binary(ret1, ret1_spx, 60)
market_residual = ret1 - market_beta * ret1_spx
residual_signal = -ts_zscore(ts_mean(market_residual, 5), 60)
alpha = cs_scale(cs_indneut(cs_rank(residual_signal), industry))