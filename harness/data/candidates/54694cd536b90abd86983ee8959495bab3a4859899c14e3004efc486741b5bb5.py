# Liquid Earnings Quality interaction factor
ey_clean = ts_norm(ts_fill(earnings_yield), 126)
cash_clean = ts_norm(cash_and_investments_to_current_assets_pct, 126)


# Non-linear interaction score
combined = cs_rank(ey_clean) * cs_rank(cash_clean)


# Neutralize and Scale
combined = cs_indneut(combined, industry)
combined = at_nan2zero(combined)


alpha = cs_scale(combined)