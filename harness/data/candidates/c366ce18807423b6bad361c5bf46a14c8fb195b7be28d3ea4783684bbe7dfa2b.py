rev = -cs_rank(ts_mean((close - open) / at_zero2nan(open), 3))
alpha = cs_scale(cs_indneut(rev, industry))