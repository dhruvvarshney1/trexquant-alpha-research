idiosyncratic_mix = at_nan2zero(cs_zscore(cs_scale(cs_indneut(ts_mean(at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * (return_first_hour * return_last_hour), 15, 0.13)), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(at_signlog(ts_fill(operating_income_growth))), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp((information_ratio_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 5, 0.40)) * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry)))), industry)))), 3), industry))))


cash_assets = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_fill(cash_to_total_assets_ratio), 5), 10), 8), 0.02, False))), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ret20 * ts_fill(cash_generation_to_cash_requirements_ratio)), industry))))


asset_equity = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_diff(ts_norm(ts_norm(ts_fill(asset_to_equity_ratio), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 1) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


price_skew = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_skew(ts_rank(ts_norm(close / ts_max(high, 250), 10), 126), 250)), industry))))


alpha = cs_scale(cs_indneut(idiosyncratic_mix + cash_assets + cash_generation + asset_equity + price_skew, industry))