# =====================================================================
# HYPOTHESIS: a nested calendar switch blended with a raw earnings tilt. On
#   expiry days the book trades an intraday close-location reversal; otherwise a
#   quality mix (OI yield + low-risk CFO/assets), except that on expiry days the
#   fundamental sub-branch itself flips to a 5-day reversal. This state machine is
#   then blended 70/30 with a simple "nearer-to-earnings-is-better" tilt, so
#   earnings proximity always contributes some signal.
# CANSLIM:
#   C (Current earnings) - operating-income yield and CFO/assets are quality.
#   N (New/catalyst)     - options-expiry and earnings-proximity are the calendar states.
#   S (Supply/Demand)    - intraday close-location is an accumulation read.
# =====================================================================
# --- independent components (order-free), then the nested state machine ---
near_opex        = ((days_until_next_monthly_options_expiration <= 2) | (ts_min(days_until_next_monthly_options_expiration, 3) <= 0)).astype("float")  # days-since-expiry <= 2 rebuilt from days-until (expiry hit in last 3 days)  # near monthly options expiry
oi_yield         = ts_rank(ts_fill(operating_income) / mktcap, 30)  # operating-income-yield rank
cfo_to_assets    = cs_indneut(cs_rank(cs_winsor(ts_fill(cash_from_operations) / ts_fill(total_assets), 0.02)), industry) * (cs_rank(ts_std(close / at_zero2nan(ts_delay(close, 1)) - 1, 10)) <= 1.5)  # CFO/assets, sector-neutral, low-risk
close_location   = (close - low) / at_zero2nan(high - low)         # intraday close location within the range
location_reversal = -at_nan2zero(cs_zscore(cs_indneut(cs_winsor(ts_mean(close_location, 5), 0.02, True), industry)))  # fade the 5-day smoothed close-location
expiry_reversal  = abs(cs_zscore(-(close / at_zero2nan(ts_delay(close, 5)) - 1))) * near_opex              # 5-day reversal magnitude, active on expiry days
earnings_raw     = trading_days_until_next_earnings_announcement * 1.0  # raw days-to-earnings
earnings_tilt    = at_nan2zero(cs_zscore(-cs_winsor(earnings_raw, 0.02, True)))  # nearer earnings = higher
fundamental      = np.where(near_opex, expiry_reversal, (oi_yield + cfo_to_assets) / 2)  # expiry -> reversal, else quality mix
state_signal     = np.where(near_opex, location_reversal, fundamental)  # expiry -> location reversal, else the fundamental branch
alpha            = 0.7 * cs_rank(state_signal) + 0.3 * cs_rank(earnings_tilt)  # 70/30 blend with the earnings-proximity tilt