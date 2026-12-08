tie = ts_norm(cs_rank(ts_fill(times_interest_earned_ratio)), 250)
cfi = ts_norm(cs_rank(ts_fill(cash_flow_to_interest_expense_ratio)), 250)
alpha = cs_scale(cs_indneut(cs_rank(tie + cfi), industry))