# =====================================================================
# HYPOTHESIS: #41's quality + liquidity core, masked to names detached from their
#   120-day trend (a longer detachment horizon than #41's 60-day). The longer
#   window selects deeper, more persistent trend breaks - the strongest
#   institutional-repositioning signal - and delivers the joint-highest IR/sqrt(TVR)
#   in the pool.
# CANSLIM:
#   A   (Annual earnings)      - accruals quality + gross profitability are multi-year quality.
#   S/I (Supply/Institutional) - the liquidity legs and long-detach mask are supply/flow reads.
# =====================================================================
# --- independent legs (order-free), then core + mask ---
price_impact        = -cs_zscore(cs_indneut(ts_corr_binary(volume, np.abs(ret1), 20), industry))  # low volume-|move| coupling = higher
vol_of_vol          = -cs_zscore(cs_indneut(cs_winsor(ts_std(volume / at_zero2nan(ts_mean(volume, 10)), 20), 0.02, True), industry))  # stable turnover = higher
total_assets_safe   = at_zero2nan(ts_fill(total_assets))           # total assets (nan-guarded denominator)
accruals_quality    = -ts_rank((ts_fill(net_income) - ts_fill(cash_from_operations)) / total_assets_safe, 250)  # low accruals = higher
gross_profitability = ts_rank(ts_fill(gross_profit) / total_assets_safe, 250)  # gross profit / assets
quality             = at_nan2zero(cs_zscore(cs_factorneut(accruals_quality, [cs_rank(ts_mean(volume, 60))]))) + at_nan2zero(cs_zscore(gross_profitability))  # volume-orthogonal accruals + gross profitability
core                = cs_zscore(quality) + at_nan2zero(vol_of_vol) + 0.6 * at_nan2zero(price_impact)  # quality + liquidity core
is_detached_120d    = (cs_rank(ts_corr_binary(close, ts_mean(close, 120), 40)) <= 1.5)  # price decoupled from its 120-day trend
alpha               = core * is_detached_120d                      # trade deep-trend-detached names