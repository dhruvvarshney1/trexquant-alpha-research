balance_factor = ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt), 10), 126), 42), 126), 5)
balance_factor = balance_factor * ts_fill(cash_and_investments_to_current_assets_pct)
balance_factor = ts_norm(balance_factor, 10)
balance_factor = cs_scale(cs_indneut(cs_rank(balance_factor), industry))
balance_factor = at_nan2zero(cs_zscore(balance_factor))


stock_factor = ts_mean_exp(-1.0 * ts_fill(inventories), 21, 0.10)
stock_factor = ts_delay(stock_factor, 42)
stock_factor = ts_norm(stock_factor, 126)
stock_factor = ts_norm(stock_factor - ts_fill(cash_and_investments_to_current_assets_pct), 10)
stock_factor = ts_norm(stock_factor, 8)
stock_factor = cs_scale(cs_indneut(cs_rank(stock_factor), industry))
stock_factor = at_nan2zero(cs_zscore(stock_factor))


earnings_factor = at_signlog(ts_fill(operating_income)) / at_zero2nan(ts_fill(trailing_12_month_diluted_eps))
earnings_factor = cs_winsor(earnings_factor, 0.02, False)
earnings_factor = at_nan2zero(cs_zscore(earnings_factor))
earnings_factor = cs_scale(cs_indneut(earnings_factor, industry))
earnings_factor = at_nan2zero(cs_zscore(earnings_factor))


signal = at_nan2zero(balance_factor) + at_nan2zero(stock_factor) + at_nan2zero(earnings_factor)
alpha = cs_scale(cs_indneut(signal, industry))