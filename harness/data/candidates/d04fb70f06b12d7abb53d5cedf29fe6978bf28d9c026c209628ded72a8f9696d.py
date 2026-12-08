var1 = cs_rank(ts_diff(np.log(volume), 2))
var2 = cs_rank((close - open) / open)
alpha = -1 * ts_corr_binary(var1, var2, 6)