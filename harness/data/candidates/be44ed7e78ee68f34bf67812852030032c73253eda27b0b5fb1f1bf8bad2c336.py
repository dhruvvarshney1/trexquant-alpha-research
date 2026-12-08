opex_w = np.exp(-((days_until_next_monthly_options_expiration - 1.0) ** 2) / (2 * 1.5 ** 2))
rev = -cs_rank(ts_mean((close - open) / at_zero2nan(open), 3))
alpha = cs_scale(cs_indneut(rev * opex_w, industry))