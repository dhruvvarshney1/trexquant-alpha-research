lookback = 300
qy = ts_fill(return_on_equity) / at_zero2nan(ts_fill(high_price_to_earnings_ratio))
alpha = cs_poslimit(cs_zscore(cs_winsor(qy, 0.02, False)), 0.05)