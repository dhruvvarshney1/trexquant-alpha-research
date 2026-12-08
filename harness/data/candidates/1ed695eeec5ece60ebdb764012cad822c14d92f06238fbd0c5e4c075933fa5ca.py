# =====================================================================
# HYPOTHESIS: a two-engine alpha. A gated dislocation reversal (liquid + calm)
#   plus an earnings-clock-orthogonalized operating-income yield, the latter
#   applied only to names detached from their own long-run trend (where trend
#   has broken and mean-reversion of both price and valuation dominates).
#   Orthogonalizing the yield to the earnings clock keeps the fundamental leg a
#   genuine value signal, not disguised earnings timing. Reversal = fast edge;
#   detached-value = slow, uncorrelated edge.
# CANSLIM:
#   C (Current earnings) - operating-income yield is the value leg.
#   L (Leader/Laggard, inverted) - the dislocation leg is a reversal.
#   I (Institutional)    - trend-detachment selects multi-day repositioning names.
# =====================================================================
# --- value engine (chain), reversal engine (chain); the two engines are independent ---
oi_yield_rank     = ts_rank(ts_fill(operating_income) / at_zero2nan(mktcap), 252)  # 1-year operating-income-yield rank
earnings_clock    = cs_rank(trading_days_until_next_earnings_announcement * 1.0)  # earnings-timing axis to orthogonalize against
earnings_value    = cs_factorneut(oi_yield_rank, [earnings_clock])  # the yield with its earnings-timing component removed
is_trend_detached = (cs_rank(ts_corr_binary(close, ts_mean(close, 252), 5)) <= 1.5)  # price decoupled from its 1-year trend
value_leg         = at_nan2zero(cs_zscore(earnings_value)) * is_trend_detached  # value leg, only on detached names
dislocation       = ts_sum(close - vwap, 5) / at_zero2nan(ts_sum(high - low, 5))  # 5-day close-vs-VWAP dislocation
dislocation_core  = -(cs_rank(dislocation) - 1.5)                   # fade the dislocation, centered
signal_change     = np.abs(dislocation_core - ts_delay(dislocation_core, 1))  # day-over-day change
gate              = signal_change > 1.5 * np.abs(ts_delay(dislocation_core, 1))  # act only on material flips
reversal_leg      = ts_fill(np.where(gate, dislocation_core, np.nan)) * (cs_rank(volume) >= 1.5) * (cs_rank(ts_std(ret1, 10)) <= 1.7)  # gated reversal, liquid + calm
alpha             = reversal_leg + 0.35 * value_leg                 # fast reversal + slow detached-value overlay