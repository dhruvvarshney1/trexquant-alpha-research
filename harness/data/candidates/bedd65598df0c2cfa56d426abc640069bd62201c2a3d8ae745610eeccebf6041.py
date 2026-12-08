prev_close = at_zero2nan(ts_delay(close, 1))
# 1. Overnight gap relative to daily volatility, divided by prev close to keep it dimensionless (open/close share CAX_ADJ_DIV_D1 adjustment, so the ratio is clean)
overnight_gap = at_nan2zero(((open - prev_close) / prev_close) / at_zero2nan(ts_std(ret1, 20)))
# 2. First-hour volume vs 20d mean (no 15-min granularity exists; volume_first_hour is the closest field)
volume_shock = at_nan2zero(volume_first_hour / at_zero2nan(ts_mean(volume, 20)))
# 3. Institutional drift signal (at_nan2zero per leg before multiplying, per combining rule)
raw_signal = overnight_gap * volume_shock
# 4. Winsorize + industry-neutralize + scale
alpha = cs_scale(cs_zscore(cs_indneut(cs_winsor(raw_signal, 0.01, True), industry)))