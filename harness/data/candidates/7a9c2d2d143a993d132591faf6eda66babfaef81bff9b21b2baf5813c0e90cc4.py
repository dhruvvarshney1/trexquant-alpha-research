# =====================================================================
# HYPOTHESIS: the strongest of the range-position reversal family. Where a stock
#   closes within its daily high-low range is a powerful micro-signal - closing
#   at the dead low is capitulation that tends to bounce. We fade the ranked
#   close-position, weight by normalized volume (so heavy-volume capitulation =
#   real supply exhaustion counts most), industry-neutralize, and gate on
#   material flips. A small (10%) last-hour reversal overlay adds a faster tilt.
# CANSLIM:
#   S (Supply/Demand)            - close-in-range weighted by volume is a capitulation read.
#   L (Leader/Laggard, inverted) - the core and overlay are reversals.
#   I (Institutional)            - the last-hour overlay reads close-auction footprint.
# =====================================================================
# --- the overlay is independent of the core; overlay defined first ---
last_hour_return   = close / at_zero2nan(close_price_last_hour) - 1  # drift over the final trading hour
last_hour_reversal = -cs_zscore(np.clip(last_hour_return, -0.2, 0.2))  # clipped last-hour reversal overlay
range_position     = (close - low) / at_zero2nan(high - low)        # 1.0 = closed at the high, 0.0 = closed at the low
range_reversal     = -(cs_rank(range_position) - 1.5)              # fade it: long the names closing at their lows
volume_weight      = volume / at_zero2nan(ts_mean(volume, 10))      # normalized volume: heavy-volume capitulation weighs most
core               = cs_indneut(range_reversal * volume_weight, industry)  # volume-weighted, industry-neutral reversal core
signal_change      = np.abs(core - ts_delay(core, 1))              # day-over-day change
gate               = signal_change > 0.5 * np.abs(ts_delay(core, 1))  # act only on material flips (turnover control)
reversal_leg       = ts_fill(np.where(gate, core, np.nan))         # gated range reversal
alpha              = 0.1 * last_hour_reversal + 0.9 * reversal_leg  # range-reversal dominant (90%)