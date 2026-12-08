lvl = cs_rank(ts_fill(times_interest_earned_ratio)) + cs_rank(ts_fill(cash_flow_to_interest_expense_ratio))
chg = cs_rank(ts_norm(ts_fill(times_interest_earned_ratio), 250)) + cs_rank(ts_norm(ts_fill(cash_flow_to_interest_expense_ratio), 250))
alpha = cs_scale(cs_indneut(cs_rank(lvl) + cs_rank(chg), industry))