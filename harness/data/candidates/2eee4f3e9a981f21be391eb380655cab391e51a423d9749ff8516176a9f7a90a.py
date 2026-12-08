vw_fh = return_first_hour * volume_first_hour
vw_lh = return_last_hour * volume_last_hour
div = vw_fh - vw_lh
div_z = ts_zscore(div, 20)
div_z = at_nan2zero(div_z)
ranked = cs_rank(div_z)
neut = cs_indneut(ranked, industry)
alpha = -cs_scale(neut)