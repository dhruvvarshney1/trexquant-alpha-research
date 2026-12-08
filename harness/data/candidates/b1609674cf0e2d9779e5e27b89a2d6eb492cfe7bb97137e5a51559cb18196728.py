eps = ts_fill(basic_eps) # quarterly_eps does not exist; basic_eps is closest match
eps_surprise = ts_diff(eps, 63) / at_zero2nan(ts_std(eps, 252))
institutional_flow = ts_mean(volume, 5) / at_zero2nan(ts_mean(volume, 21))


# control turnover on high-turnover leg
flow_smoothed = ts_mean_exp(institutional_flow, 20, 0.1)


# combine by sum, not product
combined = at_zero2nan(at_nan2zero(cs_zscore(eps_surprise)) + at_nan2zero(cs_zscore(flow_smoothed)))


alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(combined)), industry))