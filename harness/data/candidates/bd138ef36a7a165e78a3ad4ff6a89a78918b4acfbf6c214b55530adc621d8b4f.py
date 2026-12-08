def _rb(y, x, d):
    mx = ts_mean(x, d)
    my = ts_mean(y, d)
    return (ts_mean(x * y, d) - mx * my) / at_zero2nan(ts_mean(x * x, d) - mx * mx)


def ts_regression_resid(y, x, d):
    return (y - ts_mean(y, d)) - _rb(y, x, d) * (x - ts_mean(x, d))


price_residual = ts_regression_resid(close, ts_delay(close, 3), 5)
price_rev = -cs_zscore(cs_indneut(cs_winsor(price_residual, 0.02, True), industry))


intraday_residual = ts_regression_resid(return_last_hour, return_first_hour, 5)
intraday_rev = -cs_zscore(cs_indneut(cs_winsor(intraday_residual, 0.02, True), industry))


earnings_prox = cs_zscore(at_nan2zero((trading_days_until_next_earnings_announcement <= 9).astype('float')))
volume_shock = cs_zscore(cs_indneut(cs_rank(volume / at_zero2nan(ts_mean(volume, 20))), industry))


alpha = cs_scale(cs_indneut((price_rev + intraday_rev) * earnings_prox + 0.25 * intraday_rev * volume_shock, industry))