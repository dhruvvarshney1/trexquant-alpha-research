rd_intensity = ts_fill(research_and_development_expense) / at_zero2nan(ts_fill(sales_revenue_turnover))
alpha = cs_scale(cs_indneut(cs_rank(ts_norm(rd_intensity, 100)), industry))