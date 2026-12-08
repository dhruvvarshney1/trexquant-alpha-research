m    = ret1_spx
beta = (ts_mean(ret1 * m, 126) - ts_mean(ret1, 126) * ts_mean(m, 126)) / at_zero2nan(ts_std(m, 126) ** 2)
b    = cs_indneut(cs_rank(beta), industry)
alpha = cs_scale(np.where(days_until_next_fomc_meeting <= 1, b, -b))