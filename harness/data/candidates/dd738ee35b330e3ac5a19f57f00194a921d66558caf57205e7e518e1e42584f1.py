# --- helper operators (built from TrexSim built-ins) ---
def ts_reg_fast(y, x, d):  # fast rolling OLS residual of y on x (same estimator as ts_regression_resid)
    mx = ts_mean(x, d); my = ts_mean(y, d)
    b = (ts_mean(y * x, d) - my * mx) / at_zero2nan(ts_mean(x * x, d) - mx * mx)
    return (y - my) - b * (x - mx)
def group_rank(x, g):  # rank of x within each group, scaled to [0, 1]
    out = np.full(np.shape(x), np.nan)
    for gv in np.unique(g[np.isfinite(g)]):
        r = cs_rank(np.where(g == gv, x, np.nan)) - 1.0
        out = np.where(g == gv, r, out)
    return out
# --- alpha ---
# =====================================================================
# HYPOTHESIS: a lean, gated price-residual reversal using the fast-regression
#   operator. Fade the industry-ranked residual of close on its 3-day lag,
#   holding the position between material flips (the gate). No fundamental
#   overlay - the purest low-turnover form of the residual-reversal idea, which
#   is why its IR/sqrt(TVR) is high.
# CANSLIM:
#   L (Leader/Laggard, inverted) - short-horizon residual reversal (pure price-based).
# (Linear chain.)
# =====================================================================
price_residual = ts_reg_fast(close, ts_delay(close, 3), 5)         # fast residual of close on its own 3-day lag
residual_core  = -group_rank(price_residual, industry)             # fade it, ranked within industry
signal_change  = np.abs(residual_core - ts_delay(residual_core, 1))  # day-over-day change
gate           = signal_change > 1.5 * np.abs(ts_delay(residual_core, 1))  # act only on material flips
alpha          = ts_fill(np.where(gate, residual_core, np.nan))    # gated residual reversal