profit_debt = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_fill(net_income) - ts_fill(total_debt)) - ts_fill(total_debt), 10))), industry))))


inventory_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(-1.0 * ts_fill(inventories), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)), industry))))


alpha = cs_scale(cs_indneut(profit_debt + inventory_cash, industry))