# =====================================================================
# HYPOTHESIS: a quality-dominant blend. A fast (absorption + operating-income-
#   yield) mix is averaged, then combined 40/60 with a low-risk cash-flow-to-
#   assets quality leg that carries the majority weight. The design lets the
#   persistent, low-turnover quality signal anchor the book while the faster
#   absorption/value mix adds timing.
# CANSLIM:
#   C (Current earnings) - operating-income yield and CFO/assets are quality.
#   S (Supply/Demand)    - the absorption leg is a supply/demand read.
# =====================================================================
# --- independent legs (order-free), then the weighted blend ---
cfo_to_assets = cs_indneut(cs_rank(cs_winsor(ts_fill(cash_from_operations) / ts_fill(total_assets), 0.02)), sector) * (cs_rank(ts_std(ret1, 10)) <= 1.5)  # CFO/assets, sector-neutral, low-risk (anchor)
oi_yield      = ts_rank(ts_fill(operating_income) / mktcap, 30)    # operating-income-yield rank
volume_shock  = cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - 1.5  # today's volume vs its 20d norm, centered
price_shock   = cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))) - 1.5  # today's |move| vs its 20d vol, centered
absorption    = volume_shock - price_shock                         # absorption spread: heavy tape + quiet move = long
alpha         = ((absorption + oi_yield) / 2) * 0.4 + 0.6 * cfo_to_assets  # quality-dominant 40/60 blend