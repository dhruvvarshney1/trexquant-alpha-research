asset_liquidity = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_fill(current_assets_to_total_assets_ratio), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


price_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_sum(ts_mean_exp((high - low) / at_zero2nan(close), 10, 0.20), 21) * ts_fill(cash_generation_to_cash_requirements_ratio), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(asset_liquidity - price_cashflow, industry))