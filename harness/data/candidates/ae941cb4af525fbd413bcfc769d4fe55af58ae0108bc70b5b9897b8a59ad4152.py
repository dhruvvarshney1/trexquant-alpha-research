# =====================================================================
# HYPOTHESIS: #08 (idiosyncratic reversal x 10-day earnings clock) refined by a
#   calm-name mask. Restricting to low-realized-vol names removes cases where a
#   large market-relative move reflects genuine news (which should not be faded),
#   leaving pure transient overreaction. Same signal, cleaner subset, higher IR.
# CANSLIM:
#   C/N (Current earnings / catalyst) - the 10-day earnings clock conditions the trade.
#   L   (Leader/Laggard, inverted)    - idiosyncratic reversal.
#   S   (Supply/Demand)               - the low-vol mask is a stability filter.
#   M   (Market)                      - ret1 - ret1_spx removes market direction.
# =====================================================================
days_to_earnings   = trading_days_until_next_earnings_announcement   # trading days until the next report
earnings_clock     = cs_zscore(ts_zscore(-days_to_earnings, 10))     # 10-day time-series z of earnings-nearness
idiosyncratic_ret  = ret1 - ret1_spx                                # market-relative daily return
idio_reversal      = -cs_zscore(cs_indneut(cs_winsor(ts_mean(idiosyncratic_ret, 3), 0.02, True), industry))  # industry-neutral fade of the smoothed idio return
alpha              = idio_reversal * earnings_clock * (cs_rank(ts_std(ret1, 10)) <= 1.5)  # scale by clock, keep only calm (low-vol) names