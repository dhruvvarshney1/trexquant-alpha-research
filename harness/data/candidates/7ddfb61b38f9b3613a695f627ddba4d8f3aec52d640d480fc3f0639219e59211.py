vwap = (high + low + close) / 3.0
r_dev = ((ts_sum(close, 7) / 7) - close)
r_dev_abs = np.nansum(np.abs(r_dev), axis=0, keepdims=True)
r_dev_scaled = r_dev / np.where(r_dev_abs == 0, np.nan, r_dev_abs)
r_corr = ts_corr_binary(vwap, ts_delay(close, 5), 230)
r_corr_abs = np.nansum(np.abs(r_corr), axis=0, keepdims=True)
r_corr_scaled = r_corr / np.where(r_corr_abs == 0, np.nan, r_corr_abs)
alpha = 1.0 * (cs_rank((r_dev_scaled + (20 * r_corr_scaled))))