# 6. FOMC window x short high leverage
fomc_w = np.exp(-((days_since_last_fomc_meeting - 3.0) ** 2) / (2 * 2.0 ** 2))
leverage = cs_rank(ts_norm(ts_fill(net_debt_to_shareholders_equity), 100))
alpha = cs_scale(cs_indneut(-leverage * fomc_w, industry))