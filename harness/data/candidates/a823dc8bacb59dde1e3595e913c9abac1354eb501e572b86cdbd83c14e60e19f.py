liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10), 10, 0.2)), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42), 10, 0.2)), industry))))


alpha = cs_scale(cs_indneut(liability_cashflow + cash_generation, industry))