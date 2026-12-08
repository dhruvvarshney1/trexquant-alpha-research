stock_market_corr = ts_corr_binary(ret1, ret1_spx, 60)
corr_shift = stock_market_corr - ts_mean(stock_market_corr, 120)
dislocation = -corr_shift * ts_zscore(ret5, 30)
alpha = cs_scale(cs_indneut(cs_rank(dislocation), industry))