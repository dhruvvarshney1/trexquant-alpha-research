cash_z = ts_norm(ts_fill(cash_and_investments_to_current_assets_pct),100)


c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-cash_z),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_norm(ts_fill(cash_flow_to_total_liabilities),100)-cash_z),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_norm(ts_fill(cash_ratio),100)+ts_norm(ts_fill(income_tax_expenses),100)),200),20,0.10),35),100)-cash_z),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = c1 + c2 + c3 - c4
alpha = cs_scale(cs_indneut(base, industry))