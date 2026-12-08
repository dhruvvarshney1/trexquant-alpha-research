reversal = -ret5
low_vol_weight = 2.0 - ts_rank(volume, 20)    # ts_rank ∈ [1,2] per guide → weight ∈ [0,1]
raw = reversal * low_vol_weight
sig = ts_mean_exp(raw, 3, 0.5)
alpha = cs_scale(cs_indneut(cs_rank(sig), industry))
# lookback = 300