prev = at_zero2nan(ts_delay(close, 1))
gap = (open - prev) / prev
first_ret = return_first_hour
alpha = cs_scale(cs_indneut(cs_rank(-at_nan2zero(gap) * at_nan2zero(first_ret)), industry))