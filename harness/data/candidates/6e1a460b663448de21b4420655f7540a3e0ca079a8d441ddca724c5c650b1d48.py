# =====================================================================
# HYPOTHESIS: a gated dislocation reversal whose direction is oriented by
#   profitability sign - fade the close-vs-VWAP dislocation but flip the position
#   for names with negative operating income, so the book systematically leans
#   long profitable / short unprofitable within the reversal. Gating on material
#   flips keeps turnover controlled.
# CANSLIM:
#   C (Current earnings)         - sign(operating_income) injects a profitability orientation.
#   L (Leader/Laggard, inverted) - dislocation reversal core.
# (Linear chain - each step feeds the next.)
# =====================================================================
range_dislocation  = (close - vwap) / at_zero2nan(high - low)       # close position vs VWAP within the range
dislocation_smooth = ts_mean(range_dislocation, 3)                 # 3-day smoothed dislocation
signed_core        = -(cs_rank(dislocation_smooth) - 1.5) * np.sign(ts_fill(operating_income))  # fade it, oriented by the sign of profitability
signal_change      = np.abs(signed_core - ts_delay(signed_core, 1))  # day-over-day change
gate               = signal_change > 1.5 * np.abs(ts_delay(signed_core, 1))  # act only on material flips
alpha              = ts_fill(np.where(gate, signed_core, np.nan))  # gated, profit-signed reversal