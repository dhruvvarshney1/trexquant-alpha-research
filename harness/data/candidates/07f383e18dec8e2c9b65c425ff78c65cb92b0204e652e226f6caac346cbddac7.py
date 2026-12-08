# 14. First-hour trade concentration
trades_per_vol = number_of_trades_first_hour / at_zero2nan(volume_first_hour)
alpha = cs_scale(cs_indneut(cs_rank(-trades_per_vol), industry))