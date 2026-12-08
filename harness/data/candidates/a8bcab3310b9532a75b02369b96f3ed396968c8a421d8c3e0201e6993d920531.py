# =====================================================================
# HYPOTHESIS: the clean three-state calendar switch (sibling of #07 without the
#   dislocation overlay). Expiry days trade a 5-day reversal; the pre-earnings
#   window trades earnings-proximity; otherwise a cash-flow-yield quality tilt
#   carries. Kept as its own alpha because the pure state-switched fundamental
#   has a lower-turnover, more fundamental risk profile than reversal-heavy #07.
# CANSLIM:
#   C (Current earnings) - cash-from-operations yield is the default state.
#   N (New/catalyst)     - expiry and earnings calendars drive the switch.
#   L (Leader/Laggard, inverted) - the expiry state is a 5-day reversal.
# =====================================================================
# --- independent state components (order-free) ---
cashflow_yield     = ts_rank(ts_fill(cash_from_operations) / at_zero2nan(mktcap), 30)  # 30d cash-from-ops yield rank
earnings_proximity = cs_indneut(cs_rank(-trading_days_until_next_earnings_announcement) - 1.5, industry)  # nearer earnings = higher, industry-neutral
near_opex          = ((days_until_next_monthly_options_expiration <= 2) | (days_since_last_monthly_options_expiration <= 2)).astype('float')  # within 2 days of monthly options expiry
opex_reversal      = at_zero2nan(cs_zscore(-ret5) * near_opex)      # a 5-day reversal, active only around expiry
alpha              = np.where(near_opex, opex_reversal,             # expiry days -> 5-day reversal
                       np.where(trading_days_until_next_earnings_announcement <= 5, earnings_proximity, cashflow_yield))  # else earnings-prox / cash-flow yield