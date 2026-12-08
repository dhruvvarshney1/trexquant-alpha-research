z = -ts_zscore(ret1, 252)                          # your 0.071 base


# A: industry neutralization: reversal is stronger against industry peers
alpha = cs_scale(cs_indneut(cs_rank(z), industry))


# B: drop earnings-driven moves: news moves tend to continue, not revert
# dte = trading_days_until_next_earnings_announcement
# just_reported = ts_max(ts_diff(dte, 1), 3) > 5     # announcement in the last ~3 days
# alpha = cs_scale(cs_indneut(cs_rank(np.where(just_reported, np.nan, z)), industry))


# C: upweight low-volume moves: thin-volume moves revert, heavy-volume ones carry info
# vol_ratio = volume / at_zero2nan(ts_mean(volume, 20))
# w = 3.0 - cs_scale(vol_ratio)                      # in [1, 2]
# alpha = cs_scale(cs_indneut(cs_rank(z * w), industry))


# D: residual returns: fade the stock-specific move only
# alpha = cs_scale(cs_indneut(cs_rank(-ts_zscore(ret1 - beta * ret1_spx, 252)), industry))