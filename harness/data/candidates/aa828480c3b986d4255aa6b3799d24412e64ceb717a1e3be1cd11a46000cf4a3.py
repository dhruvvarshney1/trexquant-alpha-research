subpeer_deviation = cs_indneut(ts_mean(ret10, 3), subindustry)
reversion = -ts_zscore(subpeer_deviation, 30)
alpha = cs_scale(cs_indneut(cs_rank(reversion), subindustry))