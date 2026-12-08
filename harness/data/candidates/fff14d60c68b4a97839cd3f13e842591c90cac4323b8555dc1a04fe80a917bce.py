# =====================================================================
# HYPOTHESIS: idiosyncratic reversal timed by a medium-horizon (30-day) earnings
#   clock - the mid-memory sibling of #08. A 30-day clock is smoother and less
#   spiky than the 10-day version, so the reversal weight ramps up more gradually
#   into earnings, trading a slightly different (lower-turnover) slice of the
#   same market-relative overreaction effect.
# CANSLIM:
#   C/N (Current earnings / catalyst) - the 30-day earnings clock conditions the trade.
#   L   (Leader/Laggard, inverted)    - idiosyncratic short-horizon reversal.
#   M   (Market)                      - ret1 - ret1_spx removes market direction.
# =====================================================================
idiosyncratic_ret  = ret1 - ret1_spx                                # market-relative daily return (removes the index move)
idio_reversal      = -cs_zscore(cs_indneut(cs_winsor(ts_mean(idiosyncratic_ret, 3), 0.02, True), industry))  # industry-neutral fade of the smoothed idio return
days_to_earnings   = trading_days_until_next_earnings_announcement   # trading days until the next report
earnings_clock     = cs_zscore(ts_zscore(-days_to_earnings, 30))     # 30-day time-series z of earnings-nearness (smoother clock)
alpha              = idio_reversal * earnings_clock                  # scale the reversal by the clock