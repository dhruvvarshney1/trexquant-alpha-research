typical_price = (high + low + close) / 3.0
rel_volume = cs_rank(volume)
rel_price = cs_rank(typical_price)


co_movement = ts_corr_binary(rel_volume, rel_price, 10)
smoothed = ts_mean_exp(co_movement, 10, 0.15)


# Winsorize extreme co-movement values (outliers can inflate noise)
winsorized = cs_winsor(smoothed, 0.05, False)  # Remove bottom/top 5%


ranked_pressure = cs_rank(winsorized)


# Double neutralization: industry + market beta
alpha1 = cs_indneut(ranked_pressure, industry)
alpha2 = cs_indneut(alpha1, sector)  # Optional: sector neutralization too


alpha = cs_scale(-alpha2)


# Recommended lookback: 300