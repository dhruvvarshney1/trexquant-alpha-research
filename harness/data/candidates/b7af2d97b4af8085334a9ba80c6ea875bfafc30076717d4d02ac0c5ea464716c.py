shares_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_std(ts_fill(shsout), 126)), industry))))


inventory_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_delay(ts_mean_exp(-1.0 * ts_fill(inventories), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)), industry))))


debt_intraday = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(total_debt), 21), 8), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 3, 0.50), 15, 0.13) * (return_first_hour * return_last_hour), 15, 0.13), 0.02, False))), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(total_debt), 42), 42)), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * cs_rank(volume / at_zero2nan(ts_fill(mktcap))), industry)))), industry))))


expense_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_rank(ts_mean_exp(ts_fill(general_and_admin_expense), 3, 0.50), 250) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


alpha = cs_scale(cs_indneut(ts_mean_exp(shares_signal + inventory_signal + debt_intraday + expense_signal, 10, 0.2), industry))