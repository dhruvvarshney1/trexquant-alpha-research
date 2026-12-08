dte   = trading_days_until_next_earnings_announcement
reset = (ts_diff(dte, 1) > 5).astype("float")             # dte jumps up once an announcement passes
idio  = ret1 - ret1_spx
ear   = ts_sum(idio, 3) / at_zero2nan(ts_std(idio, 63))   # vol-scaled 3-day reaction
event = np.where(ts_delay(reset, 1) > 0, ear, 0.0)
pead  = at_zero2nan(ts_sum(at_nan2zero(event), 40))       # hold ~40 days after the event
alpha = cs_scale(cs_indneut(cs_zscore(cs_winsor(pead, 0.02, False)), industry))