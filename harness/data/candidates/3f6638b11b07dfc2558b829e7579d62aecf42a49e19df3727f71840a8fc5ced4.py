cash_edge = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_core = cs_winsor(cash_edge, 0.02, False)
cash_core = at_nan2zero(cs_zscore(cash_core))
cash_core = cs_indneut(cash_core, industry)
cash_core = cs_scale(cash_core)
cash_core = at_nan2zero(cs_zscore(cash_core))
cash_core = cs_scale(cash_core)


asset_gap = ts_norm(ts_norm(ts_fill(total_assets), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10)
asset_core = cs_rank(asset_gap)
asset_core = cs_indneut(asset_core, industry)
asset_core = cs_scale(asset_core)
asset_core = at_nan2zero(cs_zscore(asset_core))


combined_signal = at_nan2zero(cash_core) + at_nan2zero(asset_core)
alpha = cs_scale(cs_indneut(combined_signal, industry))