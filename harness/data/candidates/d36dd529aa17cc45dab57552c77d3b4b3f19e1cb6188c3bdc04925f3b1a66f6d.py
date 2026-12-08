cash_gap = at_nan2zero(cs_zscore(cs_winsor(cs_rank(ts_fill(cash_from_operations) / ts_fill(total_assets)) - cs_rank(ts_fill(earnings_yield)), 0.02, False)))
asset_gap = at_nan2zero(cs_zscore(cs_rank(ts_mean_exp(ts_norm(ts_fill(total_assets) / ts_fill(current_assets_report), 126), 21, 0.10)) - cs_rank(ts_fill(cash_and_investments_to_current_assets_pct))))
w = 0.6
alpha = cs_scale(cs_indneut(w * cash_gap + (1 - w) * asset_gap, industry))