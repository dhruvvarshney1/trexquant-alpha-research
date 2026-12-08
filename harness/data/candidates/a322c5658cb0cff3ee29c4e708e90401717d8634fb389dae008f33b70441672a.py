ratio = std_dev_return_first_hour / at_zero2nan(std_dev_return_last_hour)
alpha = cs_scale(cs_indneut(cs_rank(-ratio), industry))