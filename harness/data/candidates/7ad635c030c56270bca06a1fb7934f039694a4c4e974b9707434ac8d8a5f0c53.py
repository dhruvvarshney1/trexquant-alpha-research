coverage = cs_rank(ts_norm(ts_fill(times_interest_earned_ratio), 100)) + \
           cs_rank(ts_norm(ts_fill(cash_flow_to_interest_expense_ratio), 100))
vix_regime = ts_norm(close_vix, 20)
alpha = cs_scale(cs_indneut(coverage * vix_regime, industry))