cash_tax_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_sum(ts_fill(cash_ratio) + ts_fill(income_tax_expenses), 250), 21, 0.10), 8), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


growth_inventory_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_fill(net_income_growth_pct)) / at_zero2nan(ts_fill(inventory_to_total_assets_ratio)), 0.02, False))), industry))))


return_cash_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ret20 * ts_fill(cash_generation_to_cash_requirements_ratio)), industry))))


income_debt_signal = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_fill(net_income) - ts_fill(total_debt), 10), 0.02, False))), industry))))


combined = cash_tax_signal + growth_inventory_signal + return_cash_signal + income_debt_signal


alpha = cs_scale(cs_indneut(ts_mean(combined, 3), industry))