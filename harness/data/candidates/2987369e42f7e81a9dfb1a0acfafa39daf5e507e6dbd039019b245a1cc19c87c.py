# --- helper operators (built from TrexSim built-ins) ---
def ts_regression_resid(y, x, d):  # rolling OLS residual of y on x over d days (built from ts_mean)
    mx = ts_mean(x, d); my = ts_mean(y, d)
    b = (ts_mean(y * x, d) - my * mx) / at_zero2nan(ts_mean(x * x, d) - mx * mx)
    return (y - my) - b * (x - mx)
# --- alpha ---
# =====================================================================
# HYPOTHESIS: a quality base with a pre-earnings reversal booster. Outside the
#   window the book holds a diversified quality mix - a micro-shock interaction,
#   operating-income yield, and low-risk cash-flow-to-assets. Inside the <=9-day
#   window it ADDS a residual reversal on top, because that's when short-horizon
#   overreaction is most tradeable. The np.where makes the reversal an additive
#   overlay only when it earns its keep, keeping baseline turnover low.
# CANSLIM:
#   C (Current earnings) - operating-income yield and CFO/assets are quality inputs.
#   S (Supply/Demand)    - the micro-shock (volume x return shock) is a supply read.
#   L/N (inverted / catalyst) - the added residual reversal is gated to the window.
# =====================================================================
# --- independent building blocks (order-free), then the state combine ---
oi_yield           = ts_rank(ts_fill(operating_income) / at_zero2nan(mktcap), 30)  # operating-income-yield rank
cfo_to_assets      = cs_indneut(cs_rank(cs_winsor(ts_fill(cash_from_operations) / at_zero2nan(ts_fill(total_assets)), 0.02)), sector) * (cs_rank(ts_std(ret1, 10)) <= 1.5)  # CFO/assets, sector-neutral, low-risk
volume_shock       = cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - 1.5  # today's volume vs its 20d norm, centered
return_shock       = cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))) - 1.5  # today's |move| vs its 20d vol, centered
micro_interaction  = volume_shock * return_shock                   # interaction of the two shocks (micro supply/demand)
days_to_earnings   = trading_days_until_next_earnings_announcement   # trading days until the next report
in_earnings_window = (days_to_earnings <= 9).astype("float")        # 1.0 inside the 9-day pre-earnings window
price_residual     = ts_regression_resid(close, ts_delay(close, 3), 5)  # residual of close on its own 3-day lag
earnings_reversal  = -cs_zscore(cs_indneut(cs_winsor(price_residual, 0.02, True), industry)) * cs_zscore(in_earnings_window)  # windowed residual reversal
quality_base       = 0.25 * micro_interaction + 0.25 * oi_yield + 0.50 * cfo_to_assets  # diversified quality base
alpha              = np.where(in_earnings_window, quality_base + 0.40 * earnings_reversal, quality_base)  # add the reversal only in the window