roe_signal = ts_norm(ts_norm(ts_fill(return_on_equity), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10)
roe_signal = cs_winsor(roe_signal, 0.02, False)
roe_signal = at_nan2zero(cs_zscore(roe_signal))
roe_signal = cs_scale(cs_indneut(roe_signal, industry))
roe_signal = at_nan2zero(cs_zscore(roe_signal))


growth_signal = at_signlog(ts_fill(operating_income_growth))
cash_req = at_zero2nan(ts_fill(cash_generation_to_cash_requirements_ratio))
growth_signal = cs_rank(growth_signal / cash_req)
growth_signal = cs_scale(cs_indneut(growth_signal, industry))
growth_signal = at_nan2zero(cs_zscore(growth_signal))


alpha = cs_scale(cs_indneut(roe_signal - growth_signal, industry))