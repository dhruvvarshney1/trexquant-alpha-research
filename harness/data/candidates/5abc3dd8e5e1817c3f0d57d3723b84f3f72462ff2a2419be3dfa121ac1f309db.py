cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = ts_mean_exp(cash_gap + asset_gap, 2.5, 0.1)   # also try 5 and 20 days
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(combined)), industry))