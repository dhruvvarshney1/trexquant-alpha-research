# =====================================================================
# HYPOTHESIS: the clean core of the range-position reversal (#28 without the
#   last-hour overlay). Fade where a stock closes in its daily range, weighted by
#   normalized volume so heavy-volume capitulation counts most, industry-
#   neutralized, and gated on material flips. Kept as its own alpha because the
#   un-overlaid version has a distinct, lower-turnover profile.
# CANSLIM:
#   S (Supply/Demand)            - volume-weighted close-in-range is a capitulation read.
#   L (Leader/Laggard, inverted) - range reversal.
# (Linear chain.)
# =====================================================================
range_position = (close - low) / at_zero2nan(high - low)           # 1.0 = closed at the high, 0.0 = closed at the low
range_reversal = -(cs_rank(range_position) - 1.5)                  # fade it: long the names closing at their lows
volume_weight  = volume / at_zero2nan(ts_mean(volume, 10))         # normalized volume: heavy-volume capitulation weighs most
core           = cs_indneut(range_reversal * volume_weight, industry)  # volume-weighted, industry-neutral core
signal_change  = np.abs(core - ts_delay(core, 1))                  # day-over-day change
gate           = signal_change > 1.5 * np.abs(ts_delay(core, 1))   # act only on material flips
alpha          = ts_fill(np.where(gate, core, np.nan))             # gated range reversal