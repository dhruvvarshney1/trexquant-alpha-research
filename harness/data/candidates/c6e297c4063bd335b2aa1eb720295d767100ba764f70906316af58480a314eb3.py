return_quality = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ret20 * (at_signlog(ret20 * ts_fill(return_on_assets)) / at_zero2nan(ts_fill(cash_generation_to_cash_requirements_ratio)))), industry))))


cashflow_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 21), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(return_quality + cashflow_signal, industry))