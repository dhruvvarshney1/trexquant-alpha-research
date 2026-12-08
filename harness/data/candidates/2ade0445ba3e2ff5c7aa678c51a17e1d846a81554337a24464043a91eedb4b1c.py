# =====================================================================
# HYPOTHESIS: the cleanest expression of the earnings-window reversal - in the
#   last 5 trading days before a report, a stock's smoothed 3-day return over-
#   extends and reverts. No overlays, no extra legs: just an industry-neutral
#   smoothed-return reversal masked to the <=5-day window. Its simplicity makes
#   it low-turnover and robust; it's the archetype the stacked variants build on.
# CANSLIM:
#   C/N (Current earnings / catalyst) - the <=5-day window conditions the trade.
#   L   (Leader/Laggard, inverted)    - smoothed-return reversal.
# =====================================================================
return_reversal    = -cs_zscore(cs_indneut(cs_winsor(ts_mean(ret1, 3), 0.02, True), industry))  # winsorized, industry-neutral fade of the 3-day smoothed return
days_to_earnings   = trading_days_until_next_earnings_announcement   # trading days until the next report
in_earnings_window = (days_to_earnings <= 5).astype('float')        # 1.0 inside the 5-day pre-earnings window
alpha              = return_reversal * in_earnings_window           # keep the reversal only inside the window