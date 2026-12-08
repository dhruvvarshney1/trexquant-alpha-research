r = close / at_zero2nan(ts_delay(close, 1)) - 1.0
ind_ret = r - cs_indneut(r, industry)
beta_ind = ts_corr_binary(r, ind_ret, 60) * ts_std(r, 60) / at_zero2nan(ts_std(ind_ret, 60))
gap = beta_ind * ts_sum(ind_ret, 5) - ts_sum(r, 5)
gap_z = gap / at_zero2nan(ts_std(r, 60))
alpha = cs_scale(cs_indneut(ts_mean_exp(at_nan2zero(cs_zscore(cs_winsor(gap_z, 0.02, False))), 5, 0.40), industry))