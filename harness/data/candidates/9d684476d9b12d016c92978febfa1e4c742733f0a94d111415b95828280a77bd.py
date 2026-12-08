# =====================================================================
# HYPOTHESIS: the short-horizon twin of #27 (20-day OI-yield rank, 60-day
#   detachment) - a gated dislocation reversal plus an earnings-orthogonalized
#   operating-income yield applied only to names detached from their 60-day
#   trend. Shorter horizons make it more responsive; it posts the second-highest
#   IR/sqrt(TVR) in the pool.
# CANSLIM:
#   C (Current earnings) - operating-income yield is the value leg.
#   L (Leader/Laggard, inverted) - the dislocation leg is a reversal.
#   I (Institutional)    - trend-detachment selects institutional-repositioning names.
# =====================================================================
# --- value engine and reversal engine are independent ---
oi_yield_rank     = ts_rank(ts_fill(operating_income) / at_zero2nan(mktcap), 20)  # short (20-day) operating-income-yield rank
earnings_clock    = cs_rank(trading_days_until_next_earnings_announcement * 1.0)  # earnings-timing axis to orthogonalize against
earnings_value    = cs_factorneut(oi_yield_rank, [earnings_clock])  # the yield with its earnings-timing component removed
is_trend_detached = (cs_rank(ts_corr_binary(close, ts_mean(close, 60), 20)) <= 1.5)  # price decoupled from its 60-day trend
value_leg         = at_nan2zero(cs_zscore(earnings_value)) * is_trend_detached  # value leg, only on detached names
dislocation       = ts_sum(close - vwap, 5) / at_zero2nan(ts_sum(high - low, 5))  # 5-day close-vs-VWAP dislocation
dislocation_core  = -(cs_rank(dislocation) - 1.5)                  # fade the dislocation, centered
signal_change     = np.abs(dislocation_core - ts_delay(dislocation_core, 1))  # day-over-day change
gate              = signal_change > 1.5 * np.abs(ts_delay(dislocation_core, 1))  # act only on material flips
reversal_leg      = ts_fill(np.where(gate, dislocation_core, np.nan)) * (cs_rank(volume) >= 1.5) * (cs_rank(ts_std(ret1, 10)) <= 1.7)  # gated reversal, liquid + calm
alpha             = reversal_leg + 0.35 * value_leg               # fast reversal + slow detached-value overlay