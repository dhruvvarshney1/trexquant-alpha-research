# =====================================================================
# HYPOTHESIS: a value+quality base that switches to reversal on options-expiry
#   days. The base half-weights a free-cash-flow yield (cheapness) and low
#   leverage (balance-sheet quality) - a classic quality-value tilt. On expiry
#   days, pinning and dealer unwind make a 5-day reversal the better trade, so
#   the alpha swaps entirely to -ret5 for that state.
# CANSLIM:
#   C (Current earnings)  - FCF yield is a value signal.
#   A (Annual)            - leverage (debt/assets) is a multi-year balance-sheet quality input.
#   N (New/catalyst)      - options-expiry drives the switch.
#   L (Leader/Laggard, inverted) - the expiry state is a 5-day reversal.
# =====================================================================
# --- the two base legs are independent; leverage leg first ---
low_leverage = -at_nan2zero(cs_zscore(cs_indneut(ts_rank(ts_fill(total_debt) / at_zero2nan(ts_fill(total_assets)), 250), industry)))  # low debt/assets = higher (balance-sheet quality)
fcf_yield    = ts_rank(ts_fill(free_cash_flow) / at_zero2nan(mktcap), 40)  # free-cash-flow-yield rank (cheapness)
quality_base = 0.5 * cs_zscore(fcf_yield) + 0.5 * low_leverage      # equal-weight value + quality base
near_opex    = ((days_until_next_monthly_options_expiration <= 2) | (days_since_last_monthly_options_expiration <= 2)).astype('float')  # near monthly options expiry
alpha        = np.where(near_opex, cs_zscore(-ret5), quality_base)  # expiry days -> 5-day reversal, else the quality base