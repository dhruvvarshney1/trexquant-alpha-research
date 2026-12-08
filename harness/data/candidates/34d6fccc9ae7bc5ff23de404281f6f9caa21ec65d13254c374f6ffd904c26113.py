prev_close = ts_delay(close, 1)
# 1. Normalize the dollar gap into a percentage return before dividing by percentage volatility
normalized_gap = ((open - prev_close) / prev_close) / at_zero2nan(ts_std(ret1, 20))


# 2. Dampen extreme spikes in volume shocks using a logarithm to avoid heavy-tail noise
volume_shock = at_signlog(volume_first_hour / at_zero2nan(ts_mean(volume, 20)))


# 3. Formulate the raw interactive signal
raw_signal = normalized_gap * volume_shock


# 4. Invert the expression (-) to capture the mean-reversion premium, winsorize, and neutralize
alpha = -cs_scale(cs_zscore(cs_indneut(cs_winsor(raw_signal, 0.01, True), industry)))