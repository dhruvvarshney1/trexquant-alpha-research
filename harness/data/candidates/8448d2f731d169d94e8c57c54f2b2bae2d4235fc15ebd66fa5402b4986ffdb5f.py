clv_raw = ((close - low) - (high - close)) / at_zero2nan(high - low)
clv = np.where(clv_raw > 1.0, 1.0, np.where(clv_raw < -1.0, -1.0, clv_raw))
clv_z = cs_zscore(ts_mean(clv, 3))
clv_tail = np.where((clv_z > 1.0) | (clv_z < -1.0), -clv_z, 0.0)
clv_reversal = cs_zscore(cs_indneut(clv_tail, industry))
quality = cs_zscore(cs_indneut(cs_rank(return_on_equity) - cs_rank(net_debt_to_shareholders_equity), industry))
alpha = quality + clv_reversal