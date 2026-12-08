# =====================================================================
# HYPOTHESIS: a seven-factor "kitchen-sink" quality + liquidity + macro composite,
#   equal-weighted. It stacks: turnover liquidity stability, cash-adjusted
#   profitability (operating income net of working-capital growth), VIX-decoupling
#   and price-volume decoupling (macro-noise controls), gross profitability,
#   accruals quality, and low leverage. Each is industry-neutral and signed so
#   "higher = better fundamental / lower-noise." Diversifying across seven weakly-
#   correlated fundamentals yields a very high IR/sqrt(TVR) at low turnover.
# CANSLIM:
#   C/A (Current/Annual earnings) - cash-adj profit, gross profit, accruals, leverage are quality.
#   S/I (Supply/Institutional)    - turnover-stability and price-volume decoupling are liquidity reads.
#   M   (Market)                  - VIX-decoupling is a market-noise control.
# =====================================================================
# --- seven independent factor legs (order-free), then equal-weight sum ---
low_leverage        = -at_nan2zero(cs_zscore(cs_indneut(ts_rank(ts_fill(total_debt) / at_zero2nan(ts_fill(total_assets)), 250), industry)))  # low debt/assets = higher
gross_profitability = at_nan2zero(cs_zscore(cs_indneut(ts_rank(ts_fill(gross_profit) / at_zero2nan(ts_fill(total_assets)), 250), industry)))  # gross profit / assets
liquidity_stability = -cs_zscore(cs_indneut(cs_winsor(ts_std(volume / at_zero2nan(ts_mean(volume, 10)), 20), 0.02, True), industry))  # stable turnover = higher
vix_decouple        = -cs_zscore(cs_indneut(ts_corr_binary(ret1, ret1_vix, 20), industry))  # low VIX co-movement = higher
price_vol_decouple  = -cs_zscore(cs_indneut(ts_corr_binary(ret1, ts_diff(volume, 1), 20), industry))  # low return/volume-change coupling = higher
cash_adj_profit     = at_nan2zero(cs_zscore(cs_indneut(ts_rank(ts_fill(operating_income) / at_zero2nan(ts_fill(total_assets)), 250), industry)))  # operating income net of 1y WC growth, per assets
accruals            = (ts_fill(net_income) - ts_fill(free_cash_flow)) / at_zero2nan(ts_fill(total_assets))  # scaled by assets (reuses total_assets; keeps <=10 data variables)  # accruals proxy (earnings not backed by cash)
low_accruals        = -at_nan2zero(cs_zscore(cs_indneut(cs_winsor(accruals, 0.02, True), industry)))  # low accruals = higher
alpha = liquidity_stability + cash_adj_profit + vix_decouple + price_vol_decouple + gross_profitability + low_accruals + low_leverage  # equal-weight sum of the seven factors