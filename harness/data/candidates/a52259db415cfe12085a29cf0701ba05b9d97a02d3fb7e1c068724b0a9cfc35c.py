# Volatility‑adjusted intraday reversal
# Compute mean‑exponentiated ranks of first‑hour and last‑hour returns
first_rank = ts_mean_exp(ts_zscore(cs_rank(return_first_hour)), 3, 0.4)
last_rank  = ts_mean_exp(ts_zscore(cs_rank(return_last_hour)), 3, 0.4)
# Difference between the two signals
rev_signal = first_rank - last_rank
# Normalize by contemporaneous VIX return to incorporate volatility conditioning
vol_norm = rev_signal / ret1_vix
# Aggregate over a 5‑day exponential window and scale across the universe
alpha = cs_scale(cs_indneut(ts_mean_exp(vol_norm, 5, 0.3), subindustry))