lookback = 300
ratio = ts_fill(sales_to_total_assets_ratio)
raw = ts_norm(ratio, 252)
smoothed = ts_mean_exp(raw, 20, 0.1)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(smoothed)), industry))