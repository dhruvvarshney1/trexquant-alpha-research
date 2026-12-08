lookback = 300
liab_chg = ts_diff(ts_fill(total_liabilities), 252)
lag_assets = ts_delay(ts_fill(total_assets), 252)
expansion = liab_chg / at_zero2nan(lag_assets)
alpha = cs_scale(cs_indneut(cs_rank(-expansion), industry))