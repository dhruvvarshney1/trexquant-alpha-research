c_mom_cf = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank((ret20 * ts_fill(cash_flow_to_total_liabilities))), industry))))
r_cg_debt = ts_norm(at_signlog(ts_norm((ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt)), 10)), 42)
c_cg_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_cg_debt), industry))))
alpha = cs_scale(cs_indneut((-1.0) * (c_mom_cf + c_cg_debt), industry))