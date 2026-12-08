# Midpoint of the last hour range
last_hour_mid = (high_price_last_hour + low_price_last_hour) / 2.0


# Normalized VWAP deviation from range midpoint
vwap_mid_dislocation = (vwap_last_hour - last_hour_mid) / at_zero2nan(high_price_last_hour - low_price_last_hour)


# Fade execution aggression (short overbought execution bias, long oversold)
raw_signal = -at_nan2zero(vwap_mid_dislocation)


# Winsorize, subindustry-neutralize, and z-score scale
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(raw_signal, 0.02, False))), subindustry))