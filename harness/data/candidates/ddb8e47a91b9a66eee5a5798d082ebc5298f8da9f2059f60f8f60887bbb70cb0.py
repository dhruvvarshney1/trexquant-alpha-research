overnight = open / at_zero2nan(ts_delay(close, 1)) - 1
intraday = close / at_zero2nan(open) - 1
spread = ts_mean(overnight - intraday, 21)
fund = ts_fill(return_on_equity) - ts_fill(roa_based_on_bottom_eps)
composite = at_nan2zero(cs_zscore(at_signlog(spread))) * at_nan2zero(cs_zscore(fund))
alpha = cs_scale(cs_indneut(at_zero2nan(composite), industry))