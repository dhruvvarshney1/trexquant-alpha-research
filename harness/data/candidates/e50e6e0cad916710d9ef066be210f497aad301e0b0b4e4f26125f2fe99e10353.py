dev = -at_nan2zero((close_price_last_hour - vwap_last_hour) / at_zero2nan(vwap_last_hour))
# W2: finer neutralization at the end (subindustry)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(dev, 0.02, False))), subindustry))