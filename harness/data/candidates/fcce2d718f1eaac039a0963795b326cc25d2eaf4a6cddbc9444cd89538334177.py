cashflow_timing = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_delay(ts_mean_exp(ts_norm(ts_mean(ts_mean_exp(ts_sum(ts_fill(cash_ratio) + ts_fill(income_tax_expenses), 250), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)), industry))))


cash_tax_level = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(cash_ratio + income_tax_expenses, 126) + cash_and_investments_to_current_assets_pct, 21)), industry))))


alpha = cs_scale(cs_indneut(cashflow_timing + cash_tax_level, industry))