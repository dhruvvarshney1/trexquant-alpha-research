m     = ret1_spx                                   # market return (S&P 500), in place of barra_beta
beta  = (ts_mean(ret1 * m, 126) - ts_mean(ret1, 126) * ts_mean(m, 126)) / at_zero2nan(ts_std(m, 126) ** 2)
idio  = ret1 - beta * m                            # daily idiosyncratic return


twelve_month_return = ts_sum(idio, 252) / at_zero2nan(ts_std(idio, 252) * np.sqrt(252))   # trailing 1-year idiosyncratic return, vol-standardized
long_term_reversal  = -twelve_month_return                                                 # fade it: long the 12-month laggards, short the winners
alpha = cs_scale(cs_factorneut(cs_rank(long_term_reversal), [beta], int_factors=[industry]))   # remove beta and industry exposure