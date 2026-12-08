# Leg 1: Cash Flow Yield (Operating Cash Flow to Market Cap)
leg1 = cs_scale(cs_indneut(cs_rank(ts_zscore(at_nan2zero(ts_fill(trailing_12_months_cash_from_operations) / at_zero2nan(mktcap)), 60)), industry))


# Leg 2: Sloan Balance Sheet Accrual Reversal (Low accruals = high earnings quality)
accruals = (ts_fill(net_income) - ts_fill(cash_from_operations)) / at_zero2nan(ts_fill(total_assets))
leg2 = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-ts_delay(accruals, 5), 0.02, False))), industry))


# Leg 3: Interest Coverage Safety
leg3 = cs_scale(cs_indneut(cs_rank(ts_norm(ts_fill(times_interest_earned_ratio), 100)), industry))


# Leg 4: Gross Profitability (Gross Profit / Total Assets)
leg4 = cs_scale(cs_indneut(cs_rank(ts_norm(ts_fill(gross_profit) / at_zero2nan(ts_fill(total_assets)), 100)), industry))


# Combined Z-score sum & outer industry neutralization
combined = at_nan2zero(cs_zscore(leg1)) + at_nan2zero(cs_zscore(leg2)) + at_nan2zero(cs_zscore(leg3)) + at_nan2zero(cs_zscore(leg4))
alpha = cs_scale(cs_indneut(combined, industry))