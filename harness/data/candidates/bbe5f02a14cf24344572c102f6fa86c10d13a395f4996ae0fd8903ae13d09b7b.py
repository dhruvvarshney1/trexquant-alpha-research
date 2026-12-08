sga = ts_fill(general_and_admin_expense) / at_zero2nan(ts_fill(sales_revenue_turnover))
alpha = cs_scale(cs_indneut(cs_rank(-ts_norm(sga, 100)), industry))