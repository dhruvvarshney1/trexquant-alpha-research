# =====================================================================
# HYPOTHESIS: the last hour encodes institutional behavioral state across
#   several dimensions - return skew, information ratio, average trade size,
#   last-vs-first-hour volatility ratio, and trade-count intensity - each a
#   footprint of how large players executed into the close. We build a five-
#   signal composite of these states, then trade its velocity (day-over-day
#   change): a sudden shift in institutional behavior predicts next-day drift.
#   Restricted to calm names, where the footprint is readable, not swamped.
# CANSLIM:
#   I (Institutional) - every leg is a last-hour institutional execution footprint.
#   S (Supply/Demand) - trade-size and trade-count are supply/demand intensity reads.
# =====================================================================
# --- five independent state legs (order-free) ---
trade_count_signal = cs_zscore(cs_indneut(cs_winsor(number_of_trades_last_hour / at_zero2nan(ts_mean(number_of_trades_last_hour, 20)), 0.02, True), industry))  # last-hour trade-count intensity vs its 20d norm
skew_signal        = cs_zscore(cs_indneut(cs_winsor(ts_mean(skew_return_last_hour, 5), 0.02, True), industry))  # smoothed last-hour return-skew state
info_ratio_signal  = -cs_zscore(cs_indneut(cs_winsor(ts_mean(information_ratio_last_hour, 5), 0.02, True), industry))  # fade the smoothed last-hour information ratio
avg_trade_size     = (vwap_last_hour * volume_last_hour) / at_zero2nan(number_of_trades_last_hour)  # dollars per trade in the last hour
trade_size_z       = (avg_trade_size - ts_delay(ts_mean(avg_trade_size, 20), 1)) / at_zero2nan(ts_delay(ts_std(avg_trade_size, 20), 1))  # standardized trade-size shock vs its 20d norm
trade_size_signal  = -cs_zscore(cs_indneut(cs_winsor(ts_mean(trade_size_z, 5), 0.02, True), industry))  # fade the smoothed trade-size shock
vol_ratio          = std_dev_return_last_hour / at_zero2nan(std_dev_return_first_hour)  # last-hour vs first-hour return volatility
vol_ratio_z        = (vol_ratio - ts_delay(ts_mean(vol_ratio, 20), 1)) / at_zero2nan(ts_delay(ts_std(vol_ratio, 20), 1))  # standardized vs its 20d norm
vol_ratio_signal   = cs_zscore(cs_indneut(cs_winsor(vol_ratio_z, 0.02, True), industry))  # last-hour/first-hour volatility state
# --- compose the state, then trade its velocity ---
behavioral_state   = at_nan2zero(skew_signal) + at_nan2zero(info_ratio_signal) + at_nan2zero(trade_size_signal) + at_nan2zero(vol_ratio_signal) + at_nan2zero(trade_count_signal)  # 5-signal composite institutional state
state_velocity     = behavioral_state - ts_mean(behavioral_state, 5)  # day-over-day change (velocity) of that state
alpha              = state_velocity * (cs_rank(ts_std(ret1, 10)) <= 1.7)  # keep only calm names (state is readable there)