cov = cs_rank(ts_fill(times_interest_earned_ratio)) + cs_rank(ts_fill(cash_flow_to_interest_expense_ratio))
alpha = cs_scale(cs_indneut(cov, industry))