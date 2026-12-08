w = ts_rank(close_vix, 250)
cov = cs_rank(cs_rank(ts_fill(times_interest_earned_ratio)) + cs_rank(ts_fill(cash_flow_to_interest_expense_ratio)))
val = cs_rank(earnings_yield)
alpha = cs_scale(cs_indneut(w * cov + (1 - w) * val, industry))