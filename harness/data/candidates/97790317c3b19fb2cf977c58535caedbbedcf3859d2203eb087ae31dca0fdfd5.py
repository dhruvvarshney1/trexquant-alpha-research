asset_risk = at_signsqrt(ts_fill(total_assets))
asset_risk = ts_std(ts_max(asset_risk, 126), 10)
asset_risk = cs_scale(cs_indneut(cs_rank(asset_risk), industry))
asset_risk = at_nan2zero(cs_zscore(asset_risk))


opex_signal = ts_mean_exp(ts_fill(general_and_admin_expense), 3, 0.50)
opex_signal = ts_rank(opex_signal, 250)
opex_signal = ts_norm(opex_signal - ts_fill(cash_and_investments_to_current_assets_pct), 10)
opex_signal = ts_norm(opex_signal, 126)
opex_signal = ts_norm(opex_signal - ts_fill(cash_and_investments_to_current_assets_pct), 10)
opex_signal = cs_scale(cs_indneut(cs_rank(opex_signal), industry))
opex_signal = at_nan2zero(cs_zscore(opex_signal))


combined_signal = -at_nan2zero(asset_risk) + at_nan2zero(opex_signal)
alpha = cs_scale(cs_indneut(combined_signal, industry))