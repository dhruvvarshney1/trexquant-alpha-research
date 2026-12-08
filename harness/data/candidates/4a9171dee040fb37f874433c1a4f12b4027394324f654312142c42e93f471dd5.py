# Volatility‑adjusted intraday reversal, industry neutral
first_rank = ts_mean_exp(ts_zscore(cs_rank(return_first_hour)), 3, 0.4)
last_rank  = ts_mean_exp(ts_zscore(cs_rank(return_last_hour)), 3, 0.4)
rev_signal = first_rank - last_rank
vol_norm = rev_signal / (ret1_vix + 1e-12)
alpha = cs_scale(cs_indneut(ts_mean_exp(vol_norm, 5, 0.3), industry))