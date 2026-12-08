# Use returns for stationarity, log-volume for normality
vol_log = at_signlog(volume)
# Correlate returns with volume changes (1-day diff)
co_movement = ts_corr_binary(ret1, ts_diff(vol_log, 1), 10)
# Temporal normalization instead of ts_max
normalized = ts_zscore(co_movement, 60)
# Standard pipeline: Smooth -> Neutralize -> Scale
smoothed = ts_mean_exp(normalized, 5, 0.3)
alpha = cs_scale(cs_indneut(cs_rank(smoothed), industry))