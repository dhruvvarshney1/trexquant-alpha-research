# --- helper operators (built from TrexSim built-ins) ---
def ts_regression_resid(y, x, d):  # rolling OLS residual of y on x over d days (built from ts_mean)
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
# HYPOTHESIS: profit-signed gated price-residual reversal with a looser 0.75x
#   gate than #23 - it re-trades on smaller flips, so it stays closer to the raw
#   signal at the cost of a little more turnover. Fade the industry-ranked
#   residual of close on its 3-day lag, orient by profitability sign, hold
#   between flips.
# CANSLIM:
#   C (Current earnings)         - profitability sign orients the reversal.
#   L (Leader/Laggard, inverted) - residual reversal core.
# (Linear chain.)
# =====================================================================
price_residual   = ts_regression_resid(close, ts_delay(close, 3), 5)  # residual of close on its own 3-day lag
residual_rank    = group_rank(price_residual, industry)             # rank the residual within the stock's industry
signed_reversal  = -(residual_rank - 0.5) * np.sign(ts_fill(operating_income))  # fade it, oriented by the sign of profitability
signal_change    = np.abs(signed_reversal - ts_delay(signed_reversal, 1))  # day-over-day change
gate             = signal_change > 0.75 * np.abs(ts_delay(signed_reversal, 1))  # looser gate: re-trade on smaller flips
alpha            = ts_fill(np.where(gate, signed_reversal, np.nan))  # gated, profit-signed reversal