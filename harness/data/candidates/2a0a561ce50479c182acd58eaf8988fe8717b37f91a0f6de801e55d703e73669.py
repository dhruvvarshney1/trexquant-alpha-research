div = return_first_hour - return_last_hour

div_z = ts_zscore(div, 20)
div_z = at_nan2zero(div_z)

ranked = cs_rank(div_z)

neut = cs_indneut(ranked, industry)

alpha = -cs_scale(neut)