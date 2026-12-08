debt_liquidity = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt), 10), 126), 42), 126), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10)), industry))))


cash_tax_factor = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_sum(ts_fill(cash_ratio) + ts_fill(income_tax_expenses), 250), 15, 0.13), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 3), 0.02, False))), industry))))


earnings_debt = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_norm(ts_fill(earnings_yield), 42) + ts_fill(current_assets_to_total_assets_ratio), 21) - ts_fill(total_debt), 10))), industry))))


alpha = cs_scale(cs_indneut(debt_liquidity + liability_cashflow + cash_tax_factor + earnings_debt, industry))