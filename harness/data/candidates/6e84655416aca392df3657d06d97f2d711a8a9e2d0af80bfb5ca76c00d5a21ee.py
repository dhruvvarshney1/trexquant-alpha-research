# =====================================================================
# HYPOTHESIS: a dislocation-reversal core reinforced by two liquidity-quality
#   legs, run only in liquid AND volatile names (where microstructure edges are
#   largest). The core fades close-vs-VWAP dislocation. price_impact rewards
#   names whose volume and |return| are weakly coupled (our trades move price
#   less). vol_of_vol rewards stable turnover. So it's a reversal that prefers
#   names it can trade cheaply and where liquidity is well-behaved.
# CANSLIM:
#   S/I (Supply/Institutional)   - the auxiliary legs and masks are liquidity/price-impact reads.
#   L   (Leader/Laggard, inverted) - the core is a dislocation reversal.
# =====================================================================
# --- three independent signal legs (order-free), then combine + mask ---
price_impact      = -cs_zscore(cs_indneut(ts_corr_binary(volume, np.abs(ret1), 20), industry))  # low coupling of volume to |move| = cheaper to trade = higher
vol_of_vol        = -cs_zscore(cs_indneut(cs_winsor(ts_std(volume / at_zero2nan(ts_mean(volume, 10)), 20), 0.02, True), industry))  # stable turnover (low vol-of-volume) = higher
range_dislocation = (close - vwap) / at_zero2nan(high - low)        # how far the close sits from VWAP within the day's range
dislocation_rev   = -cs_zscore(cs_indneut(cs_winsor(ts_mean(range_dislocation, 3), 0.02, True), industry))  # industry-neutral fade of the smoothed dislocation
core              = cs_zscore(dislocation_rev) + 0.6 * at_nan2zero(price_impact) + 0.6 * at_nan2zero(vol_of_vol)  # weighted core: reversal + two liquidity legs
alpha             = core * (cs_rank(volume) >= 1.5) * (cs_rank(ts_std(ret1, 10)) >= 1.5)  # keep only liquid AND volatile names