# =====================================================================
# HYPOTHESIS: a fundamental-quality + liquidity composite, run only on trend-
#   detached names. The quality core combines low accruals (earnings backed by
#   cash - Sloan), orthogonalized to volume so it isn't a size proxy, with gross
#   profitability (Novy-Marx). Two liquidity legs (stable turnover, low price-
#   impact) refine it. The whole thing is masked to names whose price has detached
#   from its 60-day trend, where sticky multi-day institutional repositioning makes
#   the quality signal pay with low decay.
# CANSLIM:
#   A   (Annual earnings)      - accruals quality and gross profitability are multi-year quality.
#   S/I (Supply/Institutional) - the liquidity legs and detachment mask are supply/flow reads.
# =====================================================================
# --- independent legs (order-free), then core + mask ---
price_impact        = -cs_zscore(cs_indneut(ts_corr_binary(volume, np.abs(ret1), 20), industry))  # low volume-|move| coupling = higher
vol_of_vol          = -cs_zscore(cs_indneut(cs_winsor(ts_std(volume / at_zero2nan(ts_mean(volume, 10)), 20), 0.02, True), industry))  # stable turnover = higher
total_assets_safe   = at_zero2nan(ts_fill(total_assets))           # total assets (nan-guarded denominator)
accruals_quality    = -ts_rank((ts_fill(net_income) - ts_fill(cash_from_operations)) / total_assets_safe, 250)  # low accruals = higher (Sloan)
gross_profitability = ts_rank(ts_fill(gross_profit) / total_assets_safe, 250)  # gross profit / assets (Novy-Marx)
quality             = at_nan2zero(cs_zscore(cs_factorneut(accruals_quality, [cs_rank(ts_mean(volume, 60))]))) + at_nan2zero(cs_zscore(gross_profitability))  # volume-orthogonal accruals + gross profitability
core                = cs_zscore(quality) + at_nan2zero(vol_of_vol) + 0.6 * at_nan2zero(price_impact)  # quality + liquidity core
is_trend_detached   = (cs_rank(ts_corr_binary(close, ts_mean(close, 60), 20)) <= 1.5)  # price decoupled from its 60-day trend
alpha               = core * is_trend_detached                     # trade only detached names (low-decay institutional flow)