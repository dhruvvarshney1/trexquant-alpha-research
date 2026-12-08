hol_w = np.exp(-((days_until_next_trading_holiday - 1.0) ** 2) / (2 * 1.0 ** 2))
quality = cs_rank(ts_norm(ts_fill(return_on_equity), 100)) - \
          cs_rank(ts_norm(ts_fill(net_debt_to_shareholders_equity), 100))
alpha = cs_scale(cs_indneut(quality * hol_w, industry))