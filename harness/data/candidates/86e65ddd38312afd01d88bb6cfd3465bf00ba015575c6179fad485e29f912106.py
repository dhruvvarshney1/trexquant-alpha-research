balance_factor = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt), 10), 126), 42), 126), 5) * ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63), 21), 42)), industry))))


accrual_factor = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-ts_delay((ts_fill(net_income) - ts_fill(cash_from_operations)) / at_zero2nan(ts_fill(total_assets)), 5), 0.02, False))) + at_nan2zero(cs_zscore(cs_winsor(-ts_delay(((ts_fill(total_assets) - ts_fill(cash_and_short_term_investments)) - (ts_fill(total_liabilities) - at_nan2zero(ts_fill(long_term_borrowings)))) / at_zero2nan(ts_delay(ts_fill(total_assets), 250)), 5), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(balance_factor + cash_generation + accrual_factor, industry))