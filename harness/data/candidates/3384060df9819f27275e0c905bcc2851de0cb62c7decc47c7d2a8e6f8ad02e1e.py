lc_raw = ts_norm(ts_norm(at_signlog(ts_fill(cash_flow_to_total_liabilities)) - at_signlog(ts_fill(cash_and_investments_to_current_assets_pct)), 10), 10)
lc_raw = np.where(np.abs(lc_raw) < 1e-5, 0.0, lc_raw)
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(lc_raw), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42)), industry))))


alpha = cs_scale(cs_indneut(0.5* liability_cashflow + cash_generation, industry))