m     = ret1_spx
beta  = (ts_mean(ret1 * m, 126) - ts_mean(ret1, 126) * ts_mean(m, 126)) / at_zero2nan(ts_std(m, 126) ** 2)
resid = ret1 - beta * m                               # idiosyncratic daily return
z     = resid / at_zero2nan(ts_std(resid, 63))        # vol-scaled
rev   = -ts_sum(z, 5)                                 # fade the 5-day idiosyncratic move
alpha = cs_scale(cs_factorneut(cs_rank(rev), [beta], int_factors=[industry]))