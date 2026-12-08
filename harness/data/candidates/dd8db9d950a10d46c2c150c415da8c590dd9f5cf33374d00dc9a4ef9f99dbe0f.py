# =====================================================================
# HYPOTHESIS: the long-memory (50-day) earnings-clock variant of the calm
#   idiosyncratic reversal (#22). A 50-day clock captures the slow build of
#   positioning over the earnings cycle, ramping the reversal weight earlier and
#   more smoothly; with the calm-name mask it is the lowest-turnover member of
#   the idiosyncratic-reversal family.
# CANSLIM:
#   C/N (Current earnings / catalyst) - the 50-day earnings clock conditions the trade.
#   L   (Leader/Laggard, inverted)    - idiosyncratic reversal.
#   S   (Supply/Demand)               - calm-name mask.
#   M   (Market)                      - SPX-relative return removes market direction.
# =====================================================================
idiosyncratic_ret  = ret1 - ret1_spx                                # market-relative daily return
idio_reversal      = -cs_zscore(cs_indneut(cs_winsor(ts_mean(idiosyncratic_ret, 3), 0.02, True), industry))  # industry-neutral fade of the smoothed idio return
days_to_earnings   = trading_days_until_next_earnings_announcement   # trading days until the next report
earnings_clock     = cs_zscore(ts_zscore(-days_to_earnings, 50))     # 50-day time-series z of earnings-nearness (long memory)
alpha              = idio_reversal * earnings_clock * (cs_rank(ts_std(ret1, 10)) <= 1.5)  # scale by clock, keep only calm names