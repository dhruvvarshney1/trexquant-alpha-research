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
# HYPOTHESIS: a gated price-residual reversal whose sign is set by profitability,
#   blended with a long-horizon operating-income-yield rank. The residual reversal
#   only updates when the signal flips materially (the gate), holding otherwise to
#   cut turnover; multiplying by sign(operating_income) leans it long profitable
#   names. Averaging with a slow OI-yield rank adds a persistent value anchor.
# CANSLIM:
#   C (Current earnings) - the profit sign and the OI-yield rank are quality inputs.
#   L (Leader/Laggard, inverted) - the gated residual leg is a reversal.
# =====================================================================
# --- slow value anchor and the reversal leg are independent; anchor first ---
oi_yield_rank    = ts_rank(ts_fill(operating_income) / mktcap, 252)  # slow 1-year operating-income-yield rank (value anchor)
price_residual   = ts_regression_resid(close, ts_delay(close, 3), 5)  # residual of close on its own 3-day lag
residual_rank    = group_rank(price_residual, industry)             # rank the residual within the stock's industry
signed_reversal  = -(residual_rank - 0.5) * np.sign(ts_fill(operating_income))  # fade it, oriented by the sign of profitability
signal_change    = np.abs(signed_reversal - ts_delay(signed_reversal, 1))  # day-over-day change in the signal
gate             = signal_change > 1.0 * np.abs(ts_delay(signed_reversal, 1))  # act only when the signal flips materially
reversal_leg     = ts_fill(np.where(gate, signed_reversal, np.nan))  # gated reversal, held between flips (low turnover)
alpha            = (reversal_leg + oi_yield_rank) / 2               # equal blend of the reversal and the value anchor