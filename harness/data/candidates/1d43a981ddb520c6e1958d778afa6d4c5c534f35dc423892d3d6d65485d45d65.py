gp = ts_fill(gross_profit) / at_zero2nan(ts_fill(total_assets))
gp_change = gp - ts_delay(gp, 252)
accrual = (ts_fill(net_income) - ts_fill(cash_from_operations)) / at_zero2nan(ts_fill(total_assets))
gp_z = cs_zscore(cs_winsor(gp_change, 0.02, False))
ac_z = cs_zscore(cs_winsor(accrual, 0.02, False))
raw = gp_z - ac_z
alpha = cs_scale(cs_indneut(at_nan2zero(raw), industry))