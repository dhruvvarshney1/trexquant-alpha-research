r_rev = ts_diff(ret5,1)
c_cond = cs_indneut(ts_delay(ret20,1), industry)
alpha = cs_scale(cs_indneut(r_rev * c_cond, industry))