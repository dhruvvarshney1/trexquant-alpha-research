vwap = (high + low + close) / 3.0
r_dlogvol = ts_diff(np.log(np.abs(volume) + 1e-9), 2)
r_oc_ret = (close - open) / open
r_corr = ts_corr_binary(cs_rank(r_dlogvol), cs_rank(r_oc_ret), 6)
c_corr = at_nan2zero(cs_zscore(ts_mean(cs_rank(((-1.0) * r_corr)), 5)))
r_vwap_rank = ts_rank(cs_indneut(vwap, industry), 8)
c_vwap = at_nan2zero(cs_zscore(ts_mean(cs_rank(((-1.0) * r_vwap_rank)), 5)))
alpha = 1.0 * (cs_indneut(c_corr + c_vwap, industry))