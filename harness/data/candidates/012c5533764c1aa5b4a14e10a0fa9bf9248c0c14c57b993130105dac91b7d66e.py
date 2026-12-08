# =====================================================================
# HYPOTHESIS: combine a fundamental quality cross-section with an intraday
#   accumulation reversal. The quality leg is long high-ROE / low-net-debt-to-
#   equity names (profitable, un-levered). The CLV (close-location-value) leg
#   measures where the close sits between the day's low and high on an accumulation/
#   distribution scale, and fades it. Z-scoring both puts a slow fundamental and a
#   fast microstructure signal on equal footing.
# CANSLIM:
#   C/A (Current/Annual earnings) - ROE and net-debt/equity are profitability & leverage quality.
#   S   (Supply/Demand)           - close-location-value is an accumulation/distribution read.
# =====================================================================
# --- the two legs are independent; CLV leg first ---
clv          = ((close - low) - (high - close)) / at_zero2nan(high - low)  # close-location value on an accumulation/distribution scale
clv_reversal = -(cs_rank(ts_mean(clv, 3)) - 1.5)                  # fade the 3-day smoothed CLV, centered
quality      = cs_rank(return_on_equity) - cs_rank(net_debt_to_shareholders_equity)  # long high-ROE, short high-leverage
alpha        = cs_zscore(quality) + cs_zscore(clv_reversal)       # combine the two standardized signals