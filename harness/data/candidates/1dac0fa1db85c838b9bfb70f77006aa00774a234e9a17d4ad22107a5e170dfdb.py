liquidity_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_and_equivalents_to_total_liabilities_pct), 21, 0.10), 42), 126), 63) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 0.02, False))), industry))))


cash_debt_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(at_signlog(ts_norm(ts_delay(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10)), 42)), industry))))


alpha = cs_scale(cs_indneut(liquidity_signal - cash_debt_signal, industry))