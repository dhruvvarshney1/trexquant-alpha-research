growth_inventory = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(pretax_income_year_growth_pct), 126) - ts_fill(inventory_to_total_assets_ratio), 10), 0.02, False))), industry))))


cash_tax_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_sum(ts_fill(cash_ratio) + ts_fill(income_tax_expenses), 250), 21, 0.10), 42), 21) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(growth_inventory + cash_tax_signal, industry))