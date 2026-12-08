# --- helper operators (built from TrexSim built-ins) ---
def ts_regression_resid(y, x, d):  # rolling OLS residual of y on x over d days (built from ts_mean)
    mx = ts_mean(x, d); my = ts_mean(y, d)
    b = (ts_mean(y * x, d) - my * mx) / at_zero2nan(ts_mean(x * x, d) - mx * mx)
    return (y - my) - b * (x - mx)
def cs_group_rank(x, g):  # rank of x within each group, scaled to [0, 1]
    out = np.full(np.shape(x), np.nan)
    for gv in np.unique(g[np.isfinite(g)]):
        r = cs_rank(np.where(g == gv, x, np.nan)) - 1.0
        out = np.where(g == gv, r, out)
    return out
# --- alpha ---
# =====================================================================
# HYPOTHESIS: combine a gated price-residual reversal with a low-risk cash-flow-
#   to-assets quality leg, standardizing both so a fast reversal and a slow
#   quality signal contribute equally. The reversal fades the industry-ranked
#   residual (1x gate); the quality leg is CFO/assets ranked and masked to calm
#   names. Two near-uncorrelated sources -> a strong IR/sqrt(TVR).
# CANSLIM:
#   C (Current earnings)         - CFO/assets is a quality signal.
#   L (Leader/Laggard, inverted) - the gated residual leg is a reversal.
# =====================================================================
# --- reversal chain and quality leg are independent; reversal first ---
price_residual = ts_regression_resid(close, ts_delay(close, 3), 5)  # residual of close on its own 3-day lag
residual_core  = -cs_group_rank(price_residual, industry)          # fade it, ranked within industry
signal_change  = np.abs(residual_core - ts_delay(residual_core, 1))  # day-over-day change
gate           = signal_change > np.abs(ts_delay(residual_core, 1))  # act only on material flips (1x gate)
reversal_leg   = ts_fill(np.where(gate, residual_core, np.nan))    # gated residual reversal
cfo_to_assets  = cs_indneut(cs_rank(cs_winsor(ts_fill(cash_from_operations) / ts_fill(total_assets), 0.02)), sector) * (cs_rank(ts_std(ret1, 10)) <= 1.5)  # CFO/assets, sector-neutral, low-risk
alpha          = cs_zscore(reversal_leg) + cs_zscore(cfo_to_assets)  # equal-weight the reversal and the quality leg