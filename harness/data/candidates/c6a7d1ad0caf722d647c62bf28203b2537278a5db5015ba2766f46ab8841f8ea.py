fundamental_raw = at_signlog(ts_fill(operating_income_growth)) / at_zero2nan(ts_fill(inventory_to_total_assets_ratio))
fundamental_winsor = cs_winsor(fundamental_raw, 0.02, False)
fundamental_z = at_nan2zero(cs_zscore(fundamental_winsor))
fundamental_neut = cs_indneut(fundamental_z, industry)
fundamental_scaled = cs_scale(fundamental_neut)
fundamental_component = at_nan2zero(cs_zscore(fundamental_scaled))


cashgen_63 = ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63)
cash_debt_diff = cashgen_63 - ts_fill(total_debt)
cash_debt_norm10 = ts_norm(cash_debt_diff, 10)
cash_debt_log = at_signlog(cash_debt_norm10)
cash_debt_norm42 = ts_norm(cash_debt_log, 42)
cash_debt_rank = cs_rank(cash_debt_norm42)
cash_debt_neut = cs_indneut(cash_debt_rank, industry)
cash_debt_scaled = cs_scale(cash_debt_neut)
cash_debt_component = at_nan2zero(cs_zscore(cash_debt_scaled))


fundamental_combined = fundamental_component - cash_debt_component
fundamental_neut = cs_indneut(fundamental_combined, industry)
fundamental_scaled = cs_scale(fundamental_neut)
fundamental_quality = at_nan2zero(cs_zscore(fundamental_scaled))


debt_base = ts_norm(ts_fill(total_debt), 126)
debt_gap = debt_base - ts_fill(cash_and_investments_to_current_assets_pct)
debt_norm21 = ts_norm(debt_gap, 21)
debt_norm42 = ts_norm(debt_norm21, 42)
debt_spread = debt_norm42 - ts_fill(cash_and_investments_to_current_assets_pct)
debt_final = ts_norm(debt_spread, 10)
debt_rank = cs_rank(debt_final)
debt_neut = cs_indneut(debt_rank, industry)
debt_scaled = cs_scale(debt_neut)
debt_signal = at_nan2zero(cs_zscore(debt_scaled))


asset_base = ts_norm(ts_fill(asset_to_equity_ratio), 126)
asset_gap = asset_base - ts_fill(cash_and_investments_to_current_assets_pct)
asset_norm10 = ts_norm(asset_gap, 10)
asset_trend = ts_norm(asset_norm10, 42)
asset_spread = ts_norm(asset_trend, 126) - ts_fill(cash_and_investments_to_current_assets_pct)
asset_final = ts_norm(asset_spread, 10)
asset_rank_input = ts_norm(asset_final, 8)
asset_rank = cs_rank(asset_rank_input)
asset_neut = cs_indneut(asset_rank, industry)
asset_scaled = cs_scale(asset_neut)
asset_signal = at_nan2zero(cs_zscore(asset_scaled))


debt_asset_combined = debt_signal + asset_signal
alpha = cs_scale(alpha_neut)