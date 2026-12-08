# --- helper operators (built from TrexSim built-ins) ---
def ts_theilsen_resid(y, x, d):  # robust residual approximation: median-centred residual of y on x over d days
    mx = ts_median(x, d); my = ts_median(y, d)
    b = (ts_mean(y * x, d) - ts_mean(y, d) * ts_mean(x, d)) / at_zero2nan(ts_mean(x * x, d) - ts_mean(x, d) * ts_mean(x, d))
    return (y - my) - b * (x - mx)
def group_rank(x, g):  # rank of x within each group, scaled to [0, 1]
    out = np.full(np.shape(x), np.nan)
    for gv in np.unique(g[np.isfinite(g)]):
        r = cs_rank(np.where(g == gv, x, np.nan)) - 1.0
        out = np.where(g == gv, r, out)
    return out
# --- alpha ---
# =====================================================================
# HYPOTHESIS: average two reversals that see the day differently. Leg 1 fades the
#   (clipped) last-hour return - an end-of-day overshoot. Leg 2 fades a Theil-Sen
#   robust residual of close on the daily mid-price - a robust (outlier-resistant)
#   measure of how far the close strayed from fair value intraday - gated on
#   material flips. Robust estimation makes leg 2 resilient to single-day spikes;
#   averaging with the fast last-hour leg diversifies horizon.
# CANSLIM:
#   L (Leader/Laggard, inverted) - both legs are reversals.
#   I (Institutional)            - the last-hour leg reads close-auction footprint.
# =====================================================================
# --- the two legs are independent; last-hour leg first ---
last_hour_return   = close / at_zero2nan(close_price_last_hour) - 1  # drift over the final trading hour
last_hour_reversal = -cs_zscore(np.clip(last_hour_return, -0.2, 0.2))  # clipped last-hour reversal
daily_midprice     = (high + low) / 2                              # daily mid-price (a fair-value proxy)
robust_residual    = ts_theilsen_resid(close, daily_midprice, 5)   # robust (Theil-Sen) residual of close vs mid, outlier-resistant
residual_smooth    = ts_mean(robust_residual, 3)                   # 3-day smoothed residual
residual_core      = -group_rank(residual_smooth, industry)        # fade it, ranked within industry
signal_change      = np.abs(residual_core - ts_delay(residual_core, 1))  # day-over-day change
gate               = signal_change > 1.5 * np.abs(ts_delay(residual_core, 1))  # act only on material flips
residual_leg       = ts_fill(np.where(gate, residual_core, np.nan))  # gated robust-residual reversal
alpha              = (last_hour_reversal + residual_leg) / 2       # equal blend of the two reversals