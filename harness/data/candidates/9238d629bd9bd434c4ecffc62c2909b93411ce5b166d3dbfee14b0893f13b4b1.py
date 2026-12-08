c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = 1.0*c1 + 0.7*c2 + 0.25*c3 - 0.5*c4
alpha = cs_scale(cs_indneut(base, industry))