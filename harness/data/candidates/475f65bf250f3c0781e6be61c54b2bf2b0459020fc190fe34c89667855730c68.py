# =====================================================================
# HYPOTHESIS: a liquidity/macro "noise" base tilts an earnings-orthogonalized
#   quality yield. The base rewards names that are well-behaved on three axes -
#   stable turnover, low price impact, low VIX co-movement - i.e. driven by
#   idiosyncratic flow, not macro noise; on expiry days it flips to a 5-day
#   reversal. This base then multiplicatively boosts a cash-flow yield that has
#   been orthogonalized to the earnings clock, so quality names that are also
#   low-noise get the largest weight.
# CANSLIM:
#   C (Current earnings)  - cash-flow yield is the carried quality signal.
#   S/I (Supply/Institut.) - the base is built from liquidity / price-impact reads.
#   M (Market)            - VIX-decoupling is an explicit market-noise control.
#   N (New/catalyst)      - the expiry switch adds a calendar catalyst.
# =====================================================================
# --- three independent base legs (order-free) ---
vix_decouple    = -cs_zscore(cs_indneut(ts_corr_binary(ret1, ret1_vix, 20), industry))  # low co-movement with VIX = higher
price_impact    = -cs_zscore(cs_indneut(ts_corr_binary(volume, np.abs(ret1), 20), industry))  # low volume-|move| coupling = higher
vol_of_vol      = -cs_zscore(cs_indneut(cs_winsor(ts_std(volume / at_zero2nan(ts_mean(volume, 10)), 20), 0.02, True), industry))  # stable turnover = higher
noise_base      = cs_zscore(vol_of_vol) + cs_zscore(price_impact) + cs_zscore(vix_decouple)  # combined low-noise / liquidity base
near_opex       = ((days_until_next_monthly_options_expiration <= 2) | (days_since_last_monthly_options_expiration <= 2)).astype('float')  # near monthly options expiry
base_or_reversal = np.where(near_opex, cs_zscore(-ret5), noise_base)  # expiry days -> 5-day reversal, else the low-noise base
# --- earnings-orthogonal quality yield ---
cashflow_yield  = ts_rank(ts_fill(cash_from_operations) / at_zero2nan(mktcap), 30)  # 30d cash-from-ops yield rank
earnings_clock  = cs_rank(trading_days_until_next_earnings_announcement)  # earnings-timing factor to orthogonalize against
cashflow_orth   = cs_factorneut(cashflow_yield, [earnings_clock]) * (cs_rank(volume) >= 1.5) * (cs_rank(ts_std(ret1, 10)) <= 1.5)  # earnings-orthogonal CFO yield, liquid & calm
alpha           = at_nan2zero(cashflow_orth) * (1 + 0.5 * cs_rank(base_or_reversal))  # boost the quality yield by the low-noise base