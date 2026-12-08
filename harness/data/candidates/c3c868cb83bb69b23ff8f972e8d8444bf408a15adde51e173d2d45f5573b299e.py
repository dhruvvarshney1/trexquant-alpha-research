# 9. Quarter-end x 20d momentum
qend_w = np.exp(-((days_until_last_trading_day_of_quarter - 0.0) ** 2) / (2 * 2.0 ** 2))
mom = cs_rank(ret20)
alpha = cs_scale(cs_indneut(mom * qend_w, industry))