cash_gap = at_nan2zero(cs_zscore(cs_winsor(cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps)), 0.02, False)))
asset_gap = at_nan2zero(cs_zscore(cs_rank(ts_mean_exp(ts_norm(ts_fill(total_assets), 126), 10, 0.10))))
w = 0.6
alpha = cs_scale(cs_indneut(w * cash_gap + (1 - w) * asset_gap, industry))