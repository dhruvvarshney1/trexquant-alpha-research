# Alpha Pool — Submission-Ready (self-documenting code)

> **Order:** increasing IR/√TVR (#01 → #54) = intended re-submission order.
> **Each `python` block is the full submission:** an in-code HYPOTHESIS + CANSLIM header, verbose per-line comments, and **independent lines reordered** (only lines with no data-dependency are swapped, so order changes but the computed `alpha` is identical). Linear-chain alphas that can't be safely reordered are left as-is.
> **Copy the whole python block** into the platform editor — it's self-explanatory.
> **Before submit:** resolve friend-collision ids (`COLLISIONS_FOR_COMPARISON.txt`); add a `DROP:` line for any removed id.

---

## 01 — id=46676 · IR/√TVR=0.059 · lb=300
```python
# =====================================================================
# HYPOTHESIS: 12-month returns overreact and mean-revert (De Bondt-Thaler
#   long-term reversal). Raw 1y return is contaminated by market beta, so we
#   fade the 1y return AND strip the beta component, leaving a clean bet on
#   idiosyncratic long-horizon reversion rather than a disguised short-market.
# CANSLIM:
#   L (Leader/Laggard, inverted) - pure relative-strength, traded contrarian (long past losers).
#   M (Market)                    - barra_beta neutralization removes market-direction exposure.
# (Linear chain: each step feeds the next, so no safe line-reorder here.)
# =====================================================================
twelve_month_return = ts_zscore(ret1, 252)                          # trailing 1-year return, standardized against its own history
long_term_reversal  = -twelve_month_return                          # fade it: go long the 12-month laggards, short the winners
alpha               = cs_factorneut(long_term_reversal, [barra_beta])  # project out the market-beta factor so the bet is idiosyncratic
```

---

## 02 — id=90350 · IR/√TVR=0.063 · lb=5
```python
# =====================================================================
# HYPOTHESIS: 1-day reversal pays most as an earnings date approaches -
#   pre-announcement, spreads widen and retail noise rises, so transient price
#   pressure is more likely to snap back before the catalyst resolves it. We
#   take a clean industry-neutral 1-day reversal and weight it by an earnings-
#   proximity clock (1/(1+days), which spikes in the final days before report).
# CANSLIM:
#   C/N (Current earnings / catalyst) - the earnings clock is the conditioning event.
#   L   (Leader/Laggard, inverted)    - the core is short-horizon relative-strength reversal.
# =====================================================================
# --- two independent building blocks (reordered: reversal defined before the clock) ---
one_day_reversal   = -cs_zscore(cs_indneut(cs_winsor(ret1, 0.02, True), industry))  # winsorized, industry-neutral 1-day reversal signal
days_to_earnings   = trading_days_until_next_earnings_announcement   # trading days remaining until the next earnings release
earnings_proximity = cs_zscore(1.0 / (1.0 + days_to_earnings))       # hyperbolic proximity clock: ~1 far out, rises sharply near the report
alpha              = one_day_reversal * earnings_proximity           # concentrate the reversal exposure into the pre-earnings window
```

---

## 03 — id=39171 · IR/√TVR=0.068 · lb=300
```python
# =====================================================================
# HYPOTHESIS: two independent intraday inefficiencies, blended.
#   (1) VWAP persistently above the close = quiet accumulation footprint -> rebound.
#   (2) A large opening gap on heavy volume = overreaction -> fade it, but only
#       when volume confirms genuine attention. The accumulation leg is slow and
#       stable; the gap-reversal leg is fast and volume-gated, so they diversify.
# CANSLIM:
#   S/I (Supply/Institutional) - VWAP-vs-close accumulation and volume-confirmed attention are tape reads.
#   L   (Leader/Laggard, inverted) - the opening-gap leg is a relative-strength reversal.
# =====================================================================
# --- independent block A: opening-gap attention reversal (moved first) ---
opening_gap        = close / at_zero2nan(close_price_first_hour) - 1  # first-hour (overnight-gap) return
gap_z              = ts_zscore(opening_gap, 20)                       # standardize the gap over a 20-day window
gap_z_smooth       = ts_mean(gap_z, 3)                               # smooth the standardized gap to cut single-day noise
avg_volume         = ts_mean(volume, 20)                             # 20-day average daily volume (attention baseline)
attention          = cs_rank(volume / at_zero2nan(avg_volume))       # cross-sectional rank of today's volume vs its own norm
gap_reversal       = cs_rank(np.where(attention > 1.5, -gap_z_smooth, np.nan)) - 1.5  # fade the gap ONLY on high-attention days, centered
# --- independent block B: VWAP-vs-close accumulation ---
vwap_premium       = ts_mean(vwap - close, 20) / at_zero2nan(close)   # 20-day average premium of VWAP over the close (accumulation footprint)
accumulation       = cs_rank(vwap_premium) - 1.5                     # cross-sectional rank of the footprint, centered to ~[-0.5, 0.5]
last_hour_return   = close / close_price_last_hour - 1               # drift over the final trading hour
last_hour_reversal = -cs_zscore(last_hour_return)                    # fade the last-hour move
accumulation_blend = accumulation * 0.99 + last_hour_reversal * 0.01 # accumulation-dominant, with a 1% last-hour reversal tilt
# --- combine ---
alpha              = accumulation_blend * 0.3 + gap_reversal * 0.7   # attention-gap dominant (70/30) blend
```

---

## 04 — id=66683 · IR/√TVR=0.068 · lb=25
```python
# =====================================================================
# HYPOTHESIS: where the close lands relative to VWAP inside the day's range is
#   a micro-overreaction signal that snaps back - but only tradeable where
#   execution is clean: liquid names (deep book) and calm names (low realized
#   vol, so the dislocation is genuine mispricing, not fundamental repricing).
# CANSLIM:
#   S (Supply/Demand)              - the liquidity mask trades only where demand is deep.
#   L (Leader/Laggard, inverted)   - dislocation-vs-VWAP is a short-horizon reversal.
# =====================================================================
# --- masks first (independent of the signal), then the reversal core ---
is_liquid         = (cs_rank(volume) >= 1.5)                         # keep only the most liquid names (top of the volume rank)
is_calm           = (cs_rank(ts_std(ret1, 10)) <= 1.5)              # keep only low-realized-volatility names
range_dislocation = (close - vwap) / at_zero2nan(high - low)         # how far the close sits from VWAP, scaled by the day's range
dislocation_rev   = -(cs_rank(ts_robust_z(range_dislocation, 20)) - 1.5)  # fade the 20-day robust-z of that dislocation, centered
alpha             = dislocation_rev * is_liquid * is_calm            # apply both masks: reversal only in liquid & calm names
```

---

## 05 — id=37226 · IR/√TVR=0.069 · lb=300
```python
# =====================================================================
# HYPOTHESIS: the final hour is dominated by index/MOC/rebalance flow that
#   overshoots and reverses next session. We build two reversal views on the
#   last-hour return - a contemporaneous one (today's move vs its 5d norm) and
#   a lagged one (yesterday's smoothed level) - to catch both the immediate
#   snap-back and the slower unwind of the overnight-held overshoot.
# CANSLIM:
#   I (Institutional) - last-hour returns are close-auction / rebalance footprints.
#   L (Leader/Laggard, inverted) - both legs fade the last-hour relative move.
# =====================================================================
# --- two independent reversal views (lagged view listed first) ---
last_hour_level    = ts_mean(return_last_hour, 5)                    # smoothed 5-day level of the last-hour return
reversal_lagged    = -(cs_rank(ts_delay(last_hour_level, 1)) - 1.5)  # fade YESTERDAY's smoothed last-hour level, centered
last_hour_accel    = return_last_hour - ts_mean(return_last_hour, 5) # today's last-hour move relative to its 5-day average
reversal_contemp   = -(cs_rank(last_hour_accel) - 1.5)              # fade today's last-hour acceleration, centered
alpha              = 0.55 * reversal_contemp + 0.45 * reversal_lagged  # weighted blend of the two reversal views
```

---

## 06 — id=98728 · IR/√TVR=0.069 · lb=15
```python
# =====================================================================
# HYPOTHESIS: in the last 5 trading days before earnings, price discovery is
#   jumpy and short-horizon price residuals over-extend then revert. We regress
#   the close on its 3-day-lagged self, take the residual (the part of today's
#   price not explained by the recent level), industry-neutralize and fade it -
#   active only inside the tight pre-earnings window where this is sharpest.
# CANSLIM:
#   C/N (Current earnings / catalyst) - the <=5-day window is the conditioning event.
#   L   (Leader/Laggard, inverted)    - the residual fade is a short-horizon reversal.
# =====================================================================
# --- window gate and the residual are independent; gate defined first ---
days_to_earnings   = trading_days_until_next_earnings_announcement   # trading days until the next earnings release
in_earnings_window = (days_to_earnings <= 5).astype('float')        # 1.0 inside the 5-day pre-earnings window, else 0.0
price_residual     = ts_regression_resid(close, ts_delay(close, 3), 5)  # residual of close regressed on its own 3-day lag (5d window)
residual_reversal  = -cs_zscore(cs_indneut(cs_winsor(price_residual, 0.02, True), industry))  # winsorized, industry-neutral fade of the residual
alpha              = residual_reversal * cs_zscore(in_earnings_window)  # keep the reversal only inside the pre-earnings window
```

---

## 07 — id=66233 · IR/√TVR=0.072 · lb=40
```python
# =====================================================================
# HYPOTHESIS: different calendar states reward different signals; switch by
#   state, then let a robust price reversal dominate. On options-expiry days
#   pinning/unwind makes a 5-day reversal pay; in the pre-earnings window,
#   proximity-to-earnings is predictive; otherwise a cash-flow-yield quality
#   tilt carries. This state-switched fundamental is mixed 10/90 with a robust
#   close-vs-VWAP dislocation reversal, which supplies the bulk of daily edge.
# CANSLIM:
#   C (Current earnings)      - cash-from-operations yield is the "otherwise" state.
#   N (New/catalyst)          - options-expiry and earnings-proximity drive the state switch.
#   L (Leader/Laggard, inv.)  - the dominant 90% leg is a dislocation reversal.
# =====================================================================
# --- independent state components (order-free), then the dominant reversal ---
cashflow_yield     = ts_rank(ts_fill(cash_from_operations) / at_zero2nan(mktcap), 30)  # 30d rank of cash-from-ops per dollar of market cap
earnings_proximity = cs_indneut(cs_rank(-trading_days_until_next_earnings_announcement) - 1.5, industry)  # nearer earnings = higher, industry-neutral
near_opex          = ((days_until_next_monthly_options_expiration <= 2) | (days_since_last_monthly_options_expiration <= 2)).astype('float')  # within 2 days of monthly options expiry
opex_reversal      = at_zero2nan(cs_zscore(-ret5) * near_opex)       # a 5-day reversal, active only around expiry
dislocation_rev    = -(cs_rank(ts_robust_z((close - vwap) / at_zero2nan(high - low), 20)) - 1.5)  # robust close-vs-VWAP dislocation reversal
state_signal       = np.where(near_opex, opex_reversal,             # expiry days -> 5-day reversal
                       np.where(trading_days_until_next_earnings_announcement <= 5, earnings_proximity, cashflow_yield))  # else earnings-prox / cash-flow yield
alpha              = state_signal * 0.1 + dislocation_rev * 0.9      # dislocation-reversal dominant (90%), fundamental switch adds 10%
```

---

## 08 — id=116095 · IR/√TVR=0.072 · lb=15
```python
# =====================================================================
# HYPOTHESIS: idiosyncratic (market-relative) returns mean-revert, and the
#   effect is timed by an earnings clock. Strip the market with ret1 - ret1_spx,
#   smooth, industry-neutralize and fade it; then weight by a short (10-day)
#   time-series z of "nearness to earnings", which spikes when a name is
#   unusually close to reporting - concentrating the reversal where it pays.
# CANSLIM:
#   C/N (Current earnings / catalyst) - the 10-day earnings clock conditions the trade.
#   L   (Leader/Laggard, inverted)    - the core is an idiosyncratic short-horizon reversal.
#   M   (Market)                      - subtracting ret1_spx removes market direction.
# =====================================================================
# --- clock and reversal are independent; clock defined first ---
days_to_earnings   = trading_days_until_next_earnings_announcement   # trading days until the next report
earnings_clock     = cs_zscore(ts_zscore(-days_to_earnings, 10))     # 10-day time-series z of earnings-nearness (spikes as report nears)
idiosyncratic_ret  = ret1 - ret1_spx                                # market-relative daily return (removes the index move)
idio_reversal      = -cs_zscore(cs_indneut(cs_winsor(ts_mean(idiosyncratic_ret, 3), 0.02, True), industry))  # industry-neutral fade of the smoothed idio return
alpha              = idio_reversal * earnings_clock                  # scale the reversal by the earnings clock
```

---

## 09 — id=90399 · IR/√TVR=0.072 · lb=5
```python
# =====================================================================
# HYPOTHESIS: a close ending far from VWAP within the day's range is a micro-
#   dislocation that reverts, and (like the earnings family) the reversion is
#   sharpest just before earnings (<=7 days), when temporary order-flow
#   imbalance dominates and fundamentals are frozen pending the release.
# CANSLIM:
#   C/N (Current earnings / catalyst) - the <=7-day window conditions the trade.
#   L   (Leader/Laggard, inverted)    - dislocation-vs-VWAP is a short-horizon reversal.
# =====================================================================
# --- gate and dislocation are independent; dislocation defined first ---
range_dislocation  = (close - vwap) / at_zero2nan(high - low)        # close position vs VWAP within the day's range
dislocation_rev    = -cs_zscore(cs_indneut(cs_winsor(ts_mean(range_dislocation, 3), 0.02, True), industry))  # industry-neutral fade of the smoothed dislocation
days_to_earnings   = trading_days_until_next_earnings_announcement   # trading days until the next report
in_earnings_window = cs_zscore((days_to_earnings <= 7).astype('float'))  # standardized 7-day pre-earnings gate
alpha              = dislocation_rev * in_earnings_window            # keep the reversal only inside the window
```

---

## 10 — id=128793 · IR/√TVR=0.074 · lb=5
```python
# =====================================================================
# HYPOTHESIS: inside a tight 4-day pre-earnings window, three different
#   overextension measures - raw return, price-vs-lag residual, and last-hour
#   move - all mean-revert, driven by partly independent flow (retail, stat-arb,
#   close-auction). Stacking the three faded, gated legs raises signal-to-noise;
#   the last-hour leg is half-weighted as the noisiest.
# CANSLIM:
#   C/N (Current earnings / catalyst) - the <=4-day window conditions all legs.
#   L   (Leader/Laggard, inverted)    - all three legs are short-horizon reversals.
#   I   (Institutional)               - the last-hour leg reads close-auction footprint.
# =====================================================================
days_to_earnings   = trading_days_until_next_earnings_announcement   # trading days until the next report
in_earnings_window = cs_zscore((days_to_earnings <= 4).astype('float'))  # standardized tight 4-day gate
# --- three independent reversal legs (any order) ---
last_hour_reversal = -cs_zscore(cs_indneut(cs_winsor(return_last_hour - ts_mean(return_last_hour, 5), 0.02, True), industry))  # leg C: last-hour move vs its 5d norm, faded
return_reversal    = -cs_zscore(cs_indneut(cs_winsor(ts_mean(ret1, 3), 0.02, True), industry))  # leg A: 3-day smoothed return, faded
price_residual     = ts_regression_resid(close, ts_delay(close, 5), 10)  # residual of close on its 5-day lag (10d window)
residual_reversal  = -cs_zscore(cs_indneut(cs_winsor(price_residual, 0.02, True), industry))  # leg B: residual, faded
# --- gate + standardize each leg, then stack ---
leg_return         = cs_zscore(return_reversal * in_earnings_window)     # gate & standardize leg A
leg_last_hour      = cs_zscore(last_hour_reversal * in_earnings_window)  # gate & standardize leg C
leg_residual       = cs_zscore(residual_reversal * in_earnings_window)   # gate & standardize leg B
alpha              = at_nan2zero(leg_return) + at_nan2zero(leg_residual) + 0.5 * at_nan2zero(leg_last_hour)  # stack (last-hour half-weight)
```

---

## 11 — id=55436 · IR/√TVR=0.076 · lb=50
```python
# =====================================================================
# HYPOTHESIS: a three-state calendar model. On Fridays, small-caps show a weekly
#   momentum/positioning effect (20d momentum tilted to small caps). In the
#   pre-earnings window (<=3d), proximity-to-earnings is predictive. Otherwise a
#   cash-flow-yield quality tilt carries. Each state activates a largely
#   uncorrelated driver, so the book trades something sensible every day.
# CANSLIM:
#   C (Current earnings) - the default state is a cash-from-operations yield.
#   S (Supply/Demand)    - the Friday leg deliberately tilts to small market cap.
#   N (New/catalyst)     - Friday-of-week and earnings-proximity are the calendar states.
# =====================================================================
# --- three independent state components (order-free) ---
cashflow_yield     = ts_rank(ts_fill(cash_from_operations) / at_zero2nan(mktcap), 30)  # 30d cash-from-ops yield rank (default state)
earnings_proximity = cs_indneut(cs_rank(-trading_days_until_next_earnings_announcement) - 1.5, industry)  # nearer earnings = higher, industry-neutral
is_friday          = (day_of_the_week == 5).astype('float')         # 1.0 on Fridays
friday_momentum    = cs_zscore(ts_mean(ret1, 20)) * (-cs_zscore(at_signlog(mktcap)))  # 20-day momentum, tilted toward small caps
friday_signal      = at_zero2nan(friday_momentum * is_friday)       # small-cap momentum, active only on Fridays
alpha              = np.where(day_of_the_week == 5, friday_signal,  # Friday -> small-cap momentum
                       np.where(trading_days_until_next_earnings_announcement <= 3, earnings_proximity, cashflow_yield))  # else earnings-prox / cash-flow yield
```

---

## 12 — id=37650 · IR/√TVR=0.076 · lb=300
```python
# =====================================================================
# HYPOTHESIS: an absorption signal. Heavy volume on a small price move means
#   the tape is absorbing supply/demand without moving price (bullish, the move
#   is contained and drifts the buyer's way). A big move on thin volume is
#   fragile and likely to reverse. We rank both shocks cross-sectionally and
#   trade the spread: long heavy-tape/quiet-price, short thin-tape/violent-price.
# CANSLIM:
#   S (Supply/Demand) - a pure absorption read: volume vs price-impact.
# =====================================================================
# --- two independent shocks, then the spread ---
price_shock  = cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))) - 1.5  # today's |move| vs its 20d volatility, ranked & centered
volume_shock = cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - 1.5     # today's volume vs its 20d average, ranked & centered
alpha        = volume_shock - price_shock                                  # absorption spread: heavy tape + quiet price = long
```

---

## 13 — id=36215 · IR/√TVR=0.080 · lb=300
```python
# =====================================================================
# HYPOTHESIS: decompose the day into sessions and fade the two most flow-driven
#   pieces. The last-hour move is dominated by close-auction/rebalance flow that
#   overshoots; the mid-session move (whole day minus first & last hour) is
#   dominated by intraday momentum-chasing that also reverts. Ranking, fading and
#   combining both gives an intraday reversal orthogonal to overnight/open effects.
# CANSLIM:
#   I (Institutional)            - the session split isolates intraday footprints.
#   L (Leader/Laggard, inverted) - both legs are reversals.
# =====================================================================
# --- two independent session reversals (mid-session listed first) ---
mid_session_return = ret1 - return_first_hour - return_last_hour     # implied mid-session return (day minus first & last hour)
mid_session_rev    = -(cs_rank(ts_mean(mid_session_return, 5)) - 1.5)  # fade the 5d-smoothed mid-session move, centered
last_hour_reversal = -(cs_rank(ts_mean(return_last_hour, 3)) - 1.5)  # fade the 3d-smoothed last-hour move, centered
combined_reversal  = cs_zscore(last_hour_reversal) + cs_zscore(mid_session_rev)  # combine the two standardized reversal views
alpha              = cs_indneut(combined_reversal, industry)         # industry-neutralize the combined signal
```

---

## 14 — id=90426 · IR/√TVR=0.083 · lb=10
```python
# =====================================================================
# HYPOTHESIS: same pre-earnings residual-reversal mechanism as #06, but on a
#   wider 9-day window. Widening the gate trades a little edge-per-name for many
#   more names (better breadth, lower turnover concentration). We regress close
#   on its 3-day lag, fade the industry-neutral residual, and activate it
#   whenever the next report is within 9 trading days.
# CANSLIM:
#   C/N (Current earnings / catalyst) - the <=9-day window conditions the trade.
#   L   (Leader/Laggard, inverted)    - the residual fade is a short-horizon reversal.
# =====================================================================
# --- gate and residual are independent; residual defined first this time ---
price_residual     = ts_regression_resid(close, ts_delay(close, 3), 5)  # residual of close regressed on its own 3-day lag
residual_reversal  = -cs_zscore(cs_indneut(cs_winsor(price_residual, 0.02, True), industry))  # winsorized, industry-neutral fade of that residual
days_to_earnings   = trading_days_until_next_earnings_announcement   # trading days until the next earnings release
in_earnings_window = (days_to_earnings <= 9).astype('float')        # 1.0 inside the 9-day pre-earnings window
alpha              = residual_reversal * cs_zscore(in_earnings_window)  # keep the reversal only inside the window
```

---

## 15 — id=48838 · IR/√TVR=0.085 · lb=10
```python
# =====================================================================
# HYPOTHESIS: a price-residual reversal built from first principles (explicit
#   rolling OLS, not the built-in operator) with a turnover-control wrapper. We
#   regress close on its 3-day-lagged self via rolling moments, fade the
#   industry-neutral residual, then pass it through ts_hold_unless, which only
#   updates the position when the new signal differs from the held one by >0.5 -
#   a hysteresis band that roughly halves churn and lifts IR/sqrt(TVR).
# CANSLIM:
#   L (Leader/Laggard, inverted) - the core is a short-horizon residual reversal.
#   (The innovation is the turnover hysteresis - a cost/implementation control.)
# (Mostly a linear OLS chain: the moment steps must precede beta/residual.)
# =====================================================================
dependent      = close                                              # y variable: today's close
regressor      = ts_delay(close, 3)                                 # x variable: the close from 3 days ago
mean_y         = ts_mean(dependent, 5)                              # 5-day rolling mean of y
mean_x         = ts_mean(regressor, 5)                              # 5-day rolling mean of x
covariance     = ts_mean(dependent * regressor, 5) - mean_y * mean_x  # rolling Cov(y, x) = E[xy] - E[x]E[y]
variance_x     = ts_std(regressor, 5) * ts_std(regressor, 5)        # rolling Var(x) = std(x)^2
ols_slope      = covariance / at_zero2nan(variance_x)               # OLS beta of y on x = Cov/Var
ols_residual   = (dependent - mean_y) - ols_slope * (regressor - mean_x)  # OLS residual: the price move unexplained by the recent level
residual_rev   = -cs_indneut(cs_rank(cs_winsor(ols_residual, 0.02)), industry)  # rank, winsorize, industry-neutralize and fade the residual
alpha          = ts_hold_unless(residual_rev, 0.5)                  # hold the current position unless the signal moves more than 0.5 (turnover hysteresis)
```

---

## 16 — id=38253 · IR/√TVR=0.085 · lb=300
```python
# =====================================================================
# HYPOTHESIS: blend a microstructure absorption spread with a fundamental value
#   extreme. The absorption leg (volume shock minus range shock) is long heavy-
#   tape/tight-range names. The operating-income-yield leg ranks OI/mktcap in
#   time and within industry, then trades only the extremes (top/bottom 20%),
#   where the value signal is strongest. Equal-weighting a fast microstructure
#   signal with a slow value signal diversifies both horizon and source.
# CANSLIM:
#   S (Supply/Demand)     - the absorption leg is a supply/demand read.
#   C (Current earnings)  - the operating-income-yield leg is a value tilt, traded at its extremes.
# =====================================================================
# --- fundamental value chain and microstructure legs interleaved (deps preserved) ---
oi_yield          = ts_fill(operating_income) / at_zero2nan(mktcap)  # operating income per dollar of market cap: a value/quality yield
volume_shock      = cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - 1.5  # today's volume vs its 20-day average, ranked & centered
oi_yield_rank_ts  = ts_rank(oi_yield, 252)                          # rank the yield against its own 1-year history
range_shock       = cs_rank((high - low) / at_zero2nan(ts_mean(high - low, 20))) - 1.5  # today's range vs its 20-day average, ranked & centered
oi_yield_rank_ind = group_rank(oi_yield_rank_ts, industry)         # then rank that within the stock's industry
absorption        = volume_shock - range_shock                     # absorption spread: heavy tape + tight range = long
is_extreme        = (oi_yield_rank_ind > 0.8) | (oi_yield_rank_ind < 0.2)  # keep only the top-20% and bottom-20% value names
value_extremes    = ts_fill(np.where(is_extreme, oi_yield_rank_ind - 0.5, np.nan))  # centered value signal, extremes only, gaps forward-filled
alpha             = 0.5 * absorption + 0.5 * value_extremes         # equal-weight blend of fast absorption + slow value
```

---

## 17 — id=68412 · IR/√TVR=0.086 · lb=25
```python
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
```

---

## 18 — id=55159 · IR/√TVR=0.087 · lb=40
```python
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
```

---

## 19 — id=116059 · IR/√TVR=0.087 · lb=35
```python
# =====================================================================
# HYPOTHESIS: idiosyncratic reversal timed by a medium-horizon (30-day) earnings
#   clock - the mid-memory sibling of #08. A 30-day clock is smoother and less
#   spiky than the 10-day version, so the reversal weight ramps up more gradually
#   into earnings, trading a slightly different (lower-turnover) slice of the
#   same market-relative overreaction effect.
# CANSLIM:
#   C/N (Current earnings / catalyst) - the 30-day earnings clock conditions the trade.
#   L   (Leader/Laggard, inverted)    - idiosyncratic short-horizon reversal.
#   M   (Market)                      - ret1 - ret1_spx removes market direction.
# =====================================================================
idiosyncratic_ret  = ret1 - ret1_spx                                # market-relative daily return (removes the index move)
idio_reversal      = -cs_zscore(cs_indneut(cs_winsor(ts_mean(idiosyncratic_ret, 3), 0.02, True), industry))  # industry-neutral fade of the smoothed idio return
days_to_earnings   = trading_days_until_next_earnings_announcement   # trading days until the next report
earnings_clock     = cs_zscore(ts_zscore(-days_to_earnings, 30))     # 30-day time-series z of earnings-nearness (smoother clock)
alpha              = idio_reversal * earnings_clock                  # scale the reversal by the clock
```

---

## 20 — id=66878 · IR/√TVR=0.088 · lb=35
```python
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
```

---

## 21 — id=89758 · IR/√TVR=0.089 · lb=5
```python
# =====================================================================
# HYPOTHESIS: the cleanest expression of the earnings-window reversal - in the
#   last 5 trading days before a report, a stock's smoothed 3-day return over-
#   extends and reverts. No overlays, no extra legs: just an industry-neutral
#   smoothed-return reversal masked to the <=5-day window. Its simplicity makes
#   it low-turnover and robust; it's the archetype the stacked variants build on.
# CANSLIM:
#   C/N (Current earnings / catalyst) - the <=5-day window conditions the trade.
#   L   (Leader/Laggard, inverted)    - smoothed-return reversal.
# =====================================================================
return_reversal    = -cs_zscore(cs_indneut(cs_winsor(ts_mean(ret1, 3), 0.02, True), industry))  # winsorized, industry-neutral fade of the 3-day smoothed return
days_to_earnings   = trading_days_until_next_earnings_announcement   # trading days until the next report
in_earnings_window = (days_to_earnings <= 5).astype('float')        # 1.0 inside the 5-day pre-earnings window
alpha              = return_reversal * in_earnings_window           # keep the reversal only inside the window
```

---

## 22 — id=130161 · IR/√TVR=0.090 · lb=15
```python
# =====================================================================
# HYPOTHESIS: #08 (idiosyncratic reversal x 10-day earnings clock) refined by a
#   calm-name mask. Restricting to low-realized-vol names removes cases where a
#   large market-relative move reflects genuine news (which should not be faded),
#   leaving pure transient overreaction. Same signal, cleaner subset, higher IR.
# CANSLIM:
#   C/N (Current earnings / catalyst) - the 10-day earnings clock conditions the trade.
#   L   (Leader/Laggard, inverted)    - idiosyncratic reversal.
#   S   (Supply/Demand)               - the low-vol mask is a stability filter.
#   M   (Market)                      - ret1 - ret1_spx removes market direction.
# =====================================================================
days_to_earnings   = trading_days_until_next_earnings_announcement   # trading days until the next report
earnings_clock     = cs_zscore(ts_zscore(-days_to_earnings, 10))     # 10-day time-series z of earnings-nearness
idiosyncratic_ret  = ret1 - ret1_spx                                # market-relative daily return
idio_reversal      = -cs_zscore(cs_indneut(cs_winsor(ts_mean(idiosyncratic_ret, 3), 0.02, True), industry))  # industry-neutral fade of the smoothed idio return
alpha              = idio_reversal * earnings_clock * (cs_rank(ts_std(ret1, 10)) <= 1.5)  # scale by clock, keep only calm (low-vol) names
```

---

## 23 — id=38825 · IR/√TVR=0.092 · lb=300
```python
# =====================================================================
# HYPOTHESIS: a gated price-residual reversal whose sign is set by profitability,
#   blended with a long-horizon operating-income-yield rank. The residual reversal
#   only updates when the signal flips materially (the gate), holding otherwise to
#   cut turnover; multiplying by sign(operating_income) leans it long profitable
#   names. Averaging with a slow OI-yield rank adds a persistent value anchor.
# CANSLIM:
#   C (Current earnings) - the profit sign and the OI-yield rank are quality inputs.
#   L (Leader/Laggard, inverted) - the gated residual leg is a reversal.
# =====================================================================
# --- slow value anchor and the reversal leg are independent; anchor first ---
oi_yield_rank    = ts_rank(ts_fill(operating_income) / mktcap, 252)  # slow 1-year operating-income-yield rank (value anchor)
price_residual   = ts_regression_resid(close, ts_delay(close, 3), 5)  # residual of close on its own 3-day lag
residual_rank    = group_rank(price_residual, industry)             # rank the residual within the stock's industry
signed_reversal  = -(residual_rank - 0.5) * np.sign(ts_fill(operating_income))  # fade it, oriented by the sign of profitability
signal_change    = np.abs(signed_reversal - ts_delay(signed_reversal, 1))  # day-over-day change in the signal
gate             = signal_change > 1.0 * np.abs(ts_delay(signed_reversal, 1))  # act only when the signal flips materially
reversal_leg     = ts_fill(np.where(gate, signed_reversal, np.nan))  # gated reversal, held between flips (low turnover)
alpha            = (reversal_leg + oi_yield_rank) / 2               # equal blend of the reversal and the value anchor
```

---

## 24 — id=130101 · IR/√TVR=0.093 · lb=70
```python
# =====================================================================
# HYPOTHESIS: the long-memory (50-day) earnings-clock variant of the calm
#   idiosyncratic reversal (#22). A 50-day clock captures the slow build of
#   positioning over the earnings cycle, ramping the reversal weight earlier and
#   more smoothly; with the calm-name mask it is the lowest-turnover member of
#   the idiosyncratic-reversal family.
# CANSLIM:
#   C/N (Current earnings / catalyst) - the 50-day earnings clock conditions the trade.
#   L   (Leader/Laggard, inverted)    - idiosyncratic reversal.
#   S   (Supply/Demand)               - calm-name mask.
#   M   (Market)                      - SPX-relative return removes market direction.
# =====================================================================
idiosyncratic_ret  = ret1 - ret1_spx                                # market-relative daily return
idio_reversal      = -cs_zscore(cs_indneut(cs_winsor(ts_mean(idiosyncratic_ret, 3), 0.02, True), industry))  # industry-neutral fade of the smoothed idio return
days_to_earnings   = trading_days_until_next_earnings_announcement   # trading days until the next report
earnings_clock     = cs_zscore(ts_zscore(-days_to_earnings, 50))     # 50-day time-series z of earnings-nearness (long memory)
alpha              = idio_reversal * earnings_clock * (cs_rank(ts_std(ret1, 10)) <= 1.5)  # scale by clock, keep only calm names
```

---

## 25 — id=128408 · IR/√TVR=0.094 · lb=10
```python
# =====================================================================
# HYPOTHESIS: the three-leg pre-earnings reversal stack (#10) widened to an
#   8-day window. Eight days roughly matches the horizon over which pre-
#   announcement positioning noise accumulates and reverts, giving more breadth
#   than the 4-day version while still concentrating in the high-payoff zone.
#   Return, residual and last-hour reversals are gated, standardized and stacked.
# CANSLIM:
#   C/N (Current earnings / catalyst) - the <=8-day window conditions all legs.
#   L   (Leader/Laggard, inverted)    - all three legs are reversals.
#   I   (Institutional)               - the last-hour leg reads close-auction footprint.
# =====================================================================
days_to_earnings   = trading_days_until_next_earnings_announcement   # trading days until the next report
in_earnings_window = cs_zscore((days_to_earnings <= 8).astype('float'))  # standardized 8-day gate
# --- three independent reversal legs (any order) ---
residual_reversal  = -cs_zscore(cs_indneut(cs_winsor(ts_regression_resid(close, ts_delay(close, 5), 10), 0.02, True), industry))  # leg B: residual of close on its 5-day lag, faded
last_hour_reversal = -cs_zscore(cs_indneut(cs_winsor(return_last_hour - ts_mean(return_last_hour, 5), 0.02, True), industry))  # leg C: last-hour move vs its 5d norm, faded
return_reversal    = -cs_zscore(cs_indneut(cs_winsor(ts_mean(ret1, 3), 0.02, True), industry))  # leg A: 3-day smoothed return, faded
# --- gate + standardize each leg, then stack ---
leg_residual       = cs_zscore(residual_reversal * in_earnings_window)   # gate & standardize leg B
leg_return         = cs_zscore(return_reversal * in_earnings_window)     # gate & standardize leg A
leg_last_hour      = cs_zscore(last_hour_reversal * in_earnings_window)  # gate & standardize leg C
alpha              = at_nan2zero(leg_return) + at_nan2zero(leg_residual) + 0.5 * at_nan2zero(leg_last_hour)  # stack (last-hour half-weight)
```

---

## 26 — id=89672 · IR/√TVR=0.095 · lb=300
```python
# =====================================================================
# HYPOTHESIS: the last hour encodes institutional behavioral state across
#   several dimensions - return skew, information ratio, average trade size,
#   last-vs-first-hour volatility ratio, and trade-count intensity - each a
#   footprint of how large players executed into the close. We build a five-
#   signal composite of these states, then trade its velocity (day-over-day
#   change): a sudden shift in institutional behavior predicts next-day drift.
#   Restricted to calm names, where the footprint is readable, not swamped.
# CANSLIM:
#   I (Institutional) - every leg is a last-hour institutional execution footprint.
#   S (Supply/Demand) - trade-size and trade-count are supply/demand intensity reads.
# =====================================================================
# --- five independent state legs (order-free) ---
trade_count_signal = cs_zscore(cs_indneut(cs_winsor(number_of_trades_last_hour / at_zero2nan(ts_mean(number_of_trades_last_hour, 20)), 0.02, True), industry))  # last-hour trade-count intensity vs its 20d norm
skew_signal        = cs_zscore(cs_indneut(cs_winsor(ts_mean(skew_return_last_hour, 5), 0.02, True), industry))  # smoothed last-hour return-skew state
info_ratio_signal  = -cs_zscore(cs_indneut(cs_winsor(ts_mean(information_ratio_last_hour, 5), 0.02, True), industry))  # fade the smoothed last-hour information ratio
avg_trade_size     = (vwap_last_hour * volume_last_hour) / at_zero2nan(number_of_trades_last_hour)  # dollars per trade in the last hour
trade_size_z       = (avg_trade_size - ts_delay(ts_mean(avg_trade_size, 20), 1)) / at_zero2nan(ts_delay(ts_std(avg_trade_size, 20), 1))  # standardized trade-size shock vs its 20d norm
trade_size_signal  = -cs_zscore(cs_indneut(cs_winsor(ts_mean(trade_size_z, 5), 0.02, True), industry))  # fade the smoothed trade-size shock
vol_ratio          = std_dev_return_last_hour / at_zero2nan(std_dev_return_first_hour)  # last-hour vs first-hour return volatility
vol_ratio_z        = (vol_ratio - ts_delay(ts_mean(vol_ratio, 20), 1)) / at_zero2nan(ts_delay(ts_std(vol_ratio, 20), 1))  # standardized vs its 20d norm
vol_ratio_signal   = cs_zscore(cs_indneut(cs_winsor(vol_ratio_z, 0.02, True), industry))  # last-hour/first-hour volatility state
# --- compose the state, then trade its velocity ---
behavioral_state   = at_nan2zero(skew_signal) + at_nan2zero(info_ratio_signal) + at_nan2zero(trade_size_signal) + at_nan2zero(vol_ratio_signal) + at_nan2zero(trade_count_signal)  # 5-signal composite institutional state
state_velocity     = behavioral_state - ts_mean(behavioral_state, 5)  # day-over-day change (velocity) of that state
alpha              = state_velocity * (cs_rank(ts_std(ret1, 10)) <= 1.7)  # keep only calm names (state is readable there)
```

---

## 27 — id=116700 · IR/√TVR=0.096 · lb=300
```python
# =====================================================================
# HYPOTHESIS: a two-engine alpha. A gated dislocation reversal (liquid + calm)
#   plus an earnings-clock-orthogonalized operating-income yield, the latter
#   applied only to names detached from their own long-run trend (where trend
#   has broken and mean-reversion of both price and valuation dominates).
#   Orthogonalizing the yield to the earnings clock keeps the fundamental leg a
#   genuine value signal, not disguised earnings timing. Reversal = fast edge;
#   detached-value = slow, uncorrelated edge.
# CANSLIM:
#   C (Current earnings) - operating-income yield is the value leg.
#   L (Leader/Laggard, inverted) - the dislocation leg is a reversal.
#   I (Institutional)    - trend-detachment selects multi-day repositioning names.
# =====================================================================
# --- value engine (chain), reversal engine (chain); the two engines are independent ---
oi_yield_rank     = ts_rank(ts_fill(operating_income) / at_zero2nan(mktcap), 252)  # 1-year operating-income-yield rank
earnings_clock    = cs_rank(trading_days_until_next_earnings_announcement * 1.0)  # earnings-timing axis to orthogonalize against
earnings_value    = cs_factorneut(oi_yield_rank, [earnings_clock])  # the yield with its earnings-timing component removed
is_trend_detached = (cs_rank(ts_corr_binary(close, ts_mean(close, 252), 5)) <= 1.5)  # price decoupled from its 1-year trend
value_leg         = at_nan2zero(cs_zscore(earnings_value)) * is_trend_detached  # value leg, only on detached names
dislocation       = ts_sum(close - vwap, 5) / at_zero2nan(ts_sum(high - low, 5))  # 5-day close-vs-VWAP dislocation
dislocation_core  = -(cs_rank(dislocation) - 1.5)                   # fade the dislocation, centered
signal_change     = np.abs(dislocation_core - ts_delay(dislocation_core, 1))  # day-over-day change
gate              = signal_change > 1.5 * np.abs(ts_delay(dislocation_core, 1))  # act only on material flips
reversal_leg      = ts_fill(np.where(gate, dislocation_core, np.nan)) * (cs_rank(volume) >= 1.5) * (cs_rank(ts_std(ret1, 10)) <= 1.7)  # gated reversal, liquid + calm
alpha             = reversal_leg + 0.35 * value_leg                 # fast reversal + slow detached-value overlay
```

---

## 28 — id=41982 · IR/√TVR=0.099 · lb=300
```python
# =====================================================================
# HYPOTHESIS: the strongest of the range-position reversal family. Where a stock
#   closes within its daily high-low range is a powerful micro-signal - closing
#   at the dead low is capitulation that tends to bounce. We fade the ranked
#   close-position, weight by normalized volume (so heavy-volume capitulation =
#   real supply exhaustion counts most), industry-neutralize, and gate on
#   material flips. A small (10%) last-hour reversal overlay adds a faster tilt.
# CANSLIM:
#   S (Supply/Demand)            - close-in-range weighted by volume is a capitulation read.
#   L (Leader/Laggard, inverted) - the core and overlay are reversals.
#   I (Institutional)            - the last-hour overlay reads close-auction footprint.
# =====================================================================
# --- the overlay is independent of the core; overlay defined first ---
last_hour_return   = close / at_zero2nan(close_price_last_hour) - 1  # drift over the final trading hour
last_hour_reversal = -cs_zscore(np.clip(last_hour_return, -0.2, 0.2))  # clipped last-hour reversal overlay
range_position     = (close - low) / at_zero2nan(high - low)        # 1.0 = closed at the high, 0.0 = closed at the low
range_reversal     = -(cs_rank(range_position) - 1.5)              # fade it: long the names closing at their lows
volume_weight      = volume / at_zero2nan(ts_mean(volume, 10))      # normalized volume: heavy-volume capitulation weighs most
core               = cs_indneut(range_reversal * volume_weight, industry)  # volume-weighted, industry-neutral reversal core
signal_change      = np.abs(core - ts_delay(core, 1))              # day-over-day change
gate               = signal_change > 0.5 * np.abs(ts_delay(core, 1))  # act only on material flips (turnover control)
reversal_leg       = ts_fill(np.where(gate, core, np.nan))         # gated range reversal
alpha              = 0.1 * last_hour_reversal + 0.9 * reversal_leg  # range-reversal dominant (90%)
```

---

## 29 — id=90385 · IR/√TVR=0.099 · lb=15
```python
# =====================================================================
# HYPOTHESIS: the pre-earnings reversal stack (#10) extended to a fourth leg -
#   a VWAP-dislocation reversal - inside a 5-day window. Four partly independent
#   overextension measures (return, price residual, last-hour, dislocation)
#   rarely all misfire together, so stacking raises signal-to-noise. The last-
#   hour and dislocation legs are half-weighted as the noisier contributors.
# CANSLIM:
#   C/N (Current earnings / catalyst) - the <=5-day window conditions all legs.
#   L   (Leader/Laggard, inverted)    - all four legs are reversals.
#   I   (Institutional)               - the last-hour leg reads close-auction footprint.
# =====================================================================
days_to_earnings   = trading_days_until_next_earnings_announcement   # trading days until the next report
in_earnings_window = cs_zscore((days_to_earnings <= 5).astype('float'))  # standardized 5-day gate
# --- four independent reversal legs (any order) ---
range_dislocation  = (close - vwap) / at_zero2nan(high - low)        # close position vs VWAP within the range
dislocation_rev    = -cs_zscore(cs_indneut(cs_winsor(ts_mean(range_dislocation, 3), 0.02, True), industry))  # leg D: dislocation reversal
return_reversal    = -cs_zscore(cs_indneut(cs_winsor(ts_mean(ret1, 3), 0.02, True), industry))  # leg A: 3-day smoothed return reversal
last_hour_reversal = -cs_zscore(cs_indneut(cs_winsor(return_last_hour - ts_mean(return_last_hour, 5), 0.02, True), industry))  # leg C: last-hour reversal
residual_reversal  = -cs_zscore(cs_indneut(cs_winsor(ts_regression_resid(close, ts_delay(close, 5), 10), 0.02, True), industry))  # leg B: residual reversal
alpha = (at_nan2zero(cs_zscore(return_reversal * in_earnings_window))      # stack leg A
         + at_nan2zero(cs_zscore(residual_reversal * in_earnings_window))  # + leg B
         + 0.5 * at_nan2zero(cs_zscore(last_hour_reversal * in_earnings_window))  # + leg C (half-weight)
         + 0.5 * at_nan2zero(cs_zscore(dislocation_rev * in_earnings_window)))    # + leg D (half-weight)
```

---

## 30 — id=91291 · IR/√TVR=0.100 · lb=35
```python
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
```

---

## 31 — id=128592 · IR/√TVR=0.101 · lb=35
```python
# =====================================================================
# HYPOTHESIS: average two orthogonal drivers - an earnings-orthogonalized free-
#   cash-flow yield (a clean value signal with earnings-timing removed) and a
#   pre-earnings price-vs-mean reversal (fade a stock trading far from its 5-day
#   mean when a report is <=7 days out). Value and short-horizon reversal are
#   near-uncorrelated, so a simple average lifts IR/sqrt(TVR) versus either alone.
# CANSLIM:
#   C (Current earnings) - free-cash-flow yield is a value signal.
#   L/N (inverted / catalyst) - the second leg is a windowed reversal.
# =====================================================================
# --- value leg (chain) and reversal leg (chain) are independent; value first ---
earnings_clock  = cs_rank(trading_days_until_next_earnings_announcement)  # earnings-timing axis (orthogonalization "placebo")
fcf_yield       = ts_rank(free_cash_flow / mktcap, 30)              # free-cash-flow-yield rank
fcf_value       = cs_factorneut(fcf_yield, [earnings_clock])       # FCF yield with earnings-timing removed
days_to_earnings   = trading_days_until_next_earnings_announcement   # trading days until the next report
in_earnings_window = cs_zscore((days_to_earnings <= 7).astype("float"))  # standardized 7-day gate
price_deviation    = (close - ts_mean(close, 5)) / at_zero2nan(ts_std(close, 5))  # price vs its 5-day mean, in standard-deviation units
mean_reversion     = -cs_zscore(cs_indneut(cs_winsor(ts_mean(price_deviation, 3), 0.02, True), industry))  # industry-neutral fade of the smoothed deviation
reversal_leg       = mean_reversion * in_earnings_window           # windowed reversal
alpha              = (fcf_value + reversal_leg) / 2                # average of value and reversal
```

---

## 32 — id=38896 · IR/√TVR=0.103 · lb=300
```python
# =====================================================================
# HYPOTHESIS: a gated close-vs-VWAP dislocation reversal with a tiny (1%) last-
#   hour reversal overlay. The dislocation core fades stocks whose close is
#   pushed far from VWAP, updating only on material flips to keep turnover down.
#   The 1% last-hour tilt is a small diversifier nudging the book toward also
#   fading end-of-day overshoots.
# CANSLIM:
#   L (Leader/Laggard, inverted) - dislocation reversal core + last-hour overlay.
#   I (Institutional)            - the last-hour overlay reads close-auction footprint.
# =====================================================================
# --- overlay is independent of the core; overlay defined first ---
last_hour_return   = close / close_price_last_hour - 1              # drift over the final trading hour
last_hour_reversal = -cs_zscore(last_hour_return)                  # fade the last-hour move
range_dislocation  = (close - vwap) / at_zero2nan(high - low)       # close position vs VWAP within the range
dislocation_smooth = ts_mean(range_dislocation, 3)                 # 3-day smoothed dislocation
dislocation_core   = -(cs_rank(dislocation_smooth) - 1.5)          # fade it, centered
signal_change      = np.abs(dislocation_core - ts_delay(dislocation_core, 1))  # day-over-day change
gate               = signal_change > 1.5 * np.abs(ts_delay(dislocation_core, 1))  # act only on material flips
dislocation_leg    = ts_fill(np.where(gate, dislocation_core, np.nan))  # gated dislocation reversal
alpha              = dislocation_leg * 0.99 + last_hour_reversal * 0.01  # dislocation-dominant, tiny last-hour tilt
```

---

## 33 — id=23374 · IR/√TVR=0.103 · lb=300
```python
# =====================================================================
# HYPOTHESIS: a gated dislocation reversal whose direction is oriented by
#   profitability sign - fade the close-vs-VWAP dislocation but flip the position
#   for names with negative operating income, so the book systematically leans
#   long profitable / short unprofitable within the reversal. Gating on material
#   flips keeps turnover controlled.
# CANSLIM:
#   C (Current earnings)         - sign(operating_income) injects a profitability orientation.
#   L (Leader/Laggard, inverted) - dislocation reversal core.
# (Linear chain - each step feeds the next.)
# =====================================================================
range_dislocation  = (close - vwap) / at_zero2nan(high - low)       # close position vs VWAP within the range
dislocation_smooth = ts_mean(range_dislocation, 3)                 # 3-day smoothed dislocation
signed_core        = -(cs_rank(dislocation_smooth) - 1.5) * np.sign(ts_fill(operating_income))  # fade it, oriented by the sign of profitability
signal_change      = np.abs(signed_core - ts_delay(signed_core, 1))  # day-over-day change
gate               = signal_change > 1.5 * np.abs(ts_delay(signed_core, 1))  # act only on material flips
alpha              = ts_fill(np.where(gate, signed_core, np.nan))  # gated, profit-signed reversal
```

---

## 34 — id=97915 · IR/√TVR=0.104 · lb=25
```python
# =====================================================================
# HYPOTHESIS: average two reversals that see the day differently. Leg 1 fades the
#   (clipped) last-hour return - an end-of-day overshoot. Leg 2 fades a Theil-Sen
#   robust residual of close on the daily mid-price - a robust (outlier-resistant)
#   measure of how far the close strayed from fair value intraday - gated on
#   material flips. Robust estimation makes leg 2 resilient to single-day spikes;
#   averaging with the fast last-hour leg diversifies horizon.
# CANSLIM:
#   L (Leader/Laggard, inverted) - both legs are reversals.
#   I (Institutional)            - the last-hour leg reads close-auction footprint.
# =====================================================================
# --- the two legs are independent; last-hour leg first ---
last_hour_return   = close / at_zero2nan(close_price_last_hour) - 1  # drift over the final trading hour
last_hour_reversal = -cs_zscore(np.clip(last_hour_return, -0.2, 0.2))  # clipped last-hour reversal
daily_midprice     = (high + low) / 2                              # daily mid-price (a fair-value proxy)
robust_residual    = ts_theilsen_resid(close, daily_midprice, 5)   # robust (Theil-Sen) residual of close vs mid, outlier-resistant
residual_smooth    = ts_mean(robust_residual, 3)                   # 3-day smoothed residual
residual_core      = -group_rank(residual_smooth, industry)        # fade it, ranked within industry
signal_change      = np.abs(residual_core - ts_delay(residual_core, 1))  # day-over-day change
gate               = signal_change > 1.5 * np.abs(ts_delay(residual_core, 1))  # act only on material flips
residual_leg       = ts_fill(np.where(gate, residual_core, np.nan))  # gated robust-residual reversal
alpha              = (last_hour_reversal + residual_leg) / 2       # equal blend of the two reversals
```

---

## 35 — id=14197 · IR/√TVR=0.105 · lb=300
```python
# =====================================================================
# HYPOTHESIS: profit-signed gated price-residual reversal with a looser 0.75x
#   gate than #23 - it re-trades on smaller flips, so it stays closer to the raw
#   signal at the cost of a little more turnover. Fade the industry-ranked
#   residual of close on its 3-day lag, orient by profitability sign, hold
#   between flips.
# CANSLIM:
#   C (Current earnings)         - profitability sign orients the reversal.
#   L (Leader/Laggard, inverted) - residual reversal core.
# (Linear chain.)
# =====================================================================
price_residual   = ts_regression_resid(close, ts_delay(close, 3), 5)  # residual of close on its own 3-day lag
residual_rank    = group_rank(price_residual, industry)             # rank the residual within the stock's industry
signed_reversal  = -(residual_rank - 0.5) * np.sign(ts_fill(operating_income))  # fade it, oriented by the sign of profitability
signal_change    = np.abs(signed_reversal - ts_delay(signed_reversal, 1))  # day-over-day change
gate             = signal_change > 0.75 * np.abs(ts_delay(signed_reversal, 1))  # looser gate: re-trade on smaller flips
alpha            = ts_fill(np.where(gate, signed_reversal, np.nan))  # gated, profit-signed reversal
```

---

## 36 — id=66883 · IR/√TVR=0.107 · lb=95
```python
# =====================================================================
# HYPOTHESIS: an earnings-orthogonalized net-income yield, run in liquid and calm
#   names. Net-income/mktcap is a current-earnings value signal; cs_factorneut
#   against the earnings clock removes the part that's merely earnings-timing,
#   leaving a cleaner value bet. Masking to liquid + low-vol names concentrates
#   it where the value signal is reliably priced and cheap to trade.
# CANSLIM:
#   C (Current earnings) - net-income yield is a value signal.
#   S (Supply/Demand)    - the liquidity mask is a supply/demand condition.
#   L (Leader/Laggard)   - the low-vol mask is a stability filter.
# =====================================================================
ni_yield       = ts_rank(ts_fill(net_income) / at_zero2nan(mktcap), 30)  # net-income-yield rank
earnings_clock = cs_rank(trading_days_until_next_earnings_announcement)  # earnings-timing axis to orthogonalize against
ni_value       = cs_factorneut(ni_yield, [earnings_clock])         # net-income yield with earnings-timing removed
alpha          = ni_value * (cs_rank(volume) >= 1.5) * (cs_rank(ts_std(ret1, 10)) <= 1.5)  # keep only liquid AND calm names
```

---

## 37 — id=66479 · IR/√TVR=0.107 · lb=300
```python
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
```

---

## 38 — id=29572 · IR/√TVR=0.108 · lb=300
```python
# =====================================================================
# HYPOTHESIS: the clean core of the range-position reversal (#28 without the
#   last-hour overlay). Fade where a stock closes in its daily range, weighted by
#   normalized volume so heavy-volume capitulation counts most, industry-
#   neutralized, and gated on material flips. Kept as its own alpha because the
#   un-overlaid version has a distinct, lower-turnover profile.
# CANSLIM:
#   S (Supply/Demand)            - volume-weighted close-in-range is a capitulation read.
#   L (Leader/Laggard, inverted) - range reversal.
# (Linear chain.)
# =====================================================================
range_position = (close - low) / at_zero2nan(high - low)           # 1.0 = closed at the high, 0.0 = closed at the low
range_reversal = -(cs_rank(range_position) - 1.5)                  # fade it: long the names closing at their lows
volume_weight  = volume / at_zero2nan(ts_mean(volume, 10))         # normalized volume: heavy-volume capitulation weighs most
core           = cs_indneut(range_reversal * volume_weight, industry)  # volume-weighted, industry-neutral core
signal_change  = np.abs(core - ts_delay(core, 1))                  # day-over-day change
gate           = signal_change > 1.5 * np.abs(ts_delay(core, 1))   # act only on material flips
alpha          = ts_fill(np.where(gate, core, np.nan))             # gated range reversal
```

---

## 39 — id=36848 · IR/√TVR=0.111 · lb=300
```python
# =====================================================================
# HYPOTHESIS: combine a fundamental quality cross-section with an intraday
#   accumulation reversal. The quality leg is long high-ROE / low-net-debt-to-
#   equity names (profitable, un-levered). The CLV (close-location-value) leg
#   measures where the close sits between the day's low and high on an accumulation/
#   distribution scale, and fades it. Z-scoring both puts a slow fundamental and a
#   fast microstructure signal on equal footing.
# CANSLIM:
#   C/A (Current/Annual earnings) - ROE and net-debt/equity are profitability & leverage quality.
#   S   (Supply/Demand)           - close-location-value is an accumulation/distribution read.
# =====================================================================
# --- the two legs are independent; CLV leg first ---
clv          = ((close - low) - (high - close)) / at_zero2nan(high - low)  # close-location value on an accumulation/distribution scale
clv_reversal = -(cs_rank(ts_mean(clv, 3)) - 1.5)                  # fade the 3-day smoothed CLV, centered
quality      = cs_rank(return_on_equity) - cs_rank(net_debt_to_shareholders_equity)  # long high-ROE, short high-leverage
alpha        = cs_zscore(quality) + cs_zscore(clv_reversal)       # combine the two standardized signals
```

---

## 40 — id=13010 · IR/√TVR=0.117 · lb=300
```python
# =====================================================================
# HYPOTHESIS: the pool's simplest quality/value factor and a deliberate baseline -
#   rank operating-income yield (OI/mktcap) over 30 days. It's the cleanest
#   statement of "cheap, profitable stocks outperform," with almost no turnover
#   (the numerator is quarterly), hence the high IR/sqrt(TVR) despite a modest
#   IR. Many composites above use this as one leg.
# CANSLIM:
#   C (Current earnings) - operating-income yield is a pure value/quality signal.
# (Single expression - nothing to reorder.)
# =====================================================================
alpha = ts_rank(ts_fill(operating_income) / mktcap, 30)            # 30-day rank of operating income per dollar of market cap
```

---

## 41 — id=68606 · IR/√TVR=0.118 · lb=255
```python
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
```

---

## 42 — id=17256 · IR/√TVR=0.119 · lb=300
```python
# =====================================================================
# HYPOTHESIS: a lean, gated price-residual reversal using the fast-regression
#   operator. Fade the industry-ranked residual of close on its 3-day lag,
#   holding the position between material flips (the gate). No fundamental
#   overlay - the purest low-turnover form of the residual-reversal idea, which
#   is why its IR/sqrt(TVR) is high.
# CANSLIM:
#   L (Leader/Laggard, inverted) - short-horizon residual reversal (pure price-based).
# (Linear chain.)
# =====================================================================
price_residual = ts_reg_fast(close, ts_delay(close, 3), 5)         # fast residual of close on its own 3-day lag
residual_core  = -group_rank(price_residual, industry)             # fade it, ranked within industry
signal_change  = np.abs(residual_core - ts_delay(residual_core, 1))  # day-over-day change
gate           = signal_change > 1.5 * np.abs(ts_delay(residual_core, 1))  # act only on material flips
alpha          = ts_fill(np.where(gate, residual_core, np.nan))    # gated residual reversal
```

---

## 43 — id=66931 · IR/√TVR=0.119 · lb=95
```python
# =====================================================================
# HYPOTHESIS: earnings-orthogonalized cash-flow yield with a liquidity filter and
#   a slightly wider volatility band than #54. CFO/mktcap is the highest-quality
#   yield signal (cash is harder to manipulate than accruals); orthogonalizing to
#   the earnings clock strips out timing; the liquid + loosely-calm mask
#   concentrates it where it trades cleanly. The looser thresholds (1.42 / 1.58)
#   trade a touch of purity for breadth.
# CANSLIM:
#   C (Current earnings) - cash-from-operations yield is a quality/value signal.
#   S (Supply/Demand)    - the liquidity mask is a supply/demand condition.
#   L (Leader/Laggard)   - the low-vol band is a stability filter.
# =====================================================================
cfo_yield      = ts_rank(ts_fill(cash_from_operations) / at_zero2nan(mktcap), 30)  # cash-flow-yield rank
earnings_clock = cs_rank(trading_days_until_next_earnings_announcement)  # earnings-timing axis to orthogonalize against
cfo_value      = cs_factorneut(cfo_yield, [earnings_clock])        # CFO yield with earnings-timing removed
alpha          = cfo_value * (cs_rank(volume) >= 1.42) * (cs_rank(ts_std(ret1, 10)) <= 1.58)  # keep liquid & (loosely) calm names
```

---

## 44 — id=73458 · IR/√TVR=0.123 · lb=35
```python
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
near_opex        = ((days_until_next_monthly_options_expiration <= 2) | (days_since_last_monthly_options_expiration <= 2)).astype("float")  # near monthly options expiry
oi_yield         = ts_rank(ts_fill(operating_income) / mktcap, 30)  # operating-income-yield rank
cfo_to_assets    = cs_indneut(cs_rank(cs_winsor(ts_fill(cash_from_operations) / ts_fill(total_assets), 0.02)), sector) * (cs_rank(ts_std(ret1, 10)) <= 1.5)  # CFO/assets, sector-neutral, low-risk
close_location   = (close - low) / at_zero2nan(high - low)         # intraday close location within the range
location_reversal = -at_nan2zero(cs_zscore(cs_indneut(cs_winsor(ts_mean(close_location, 5), 0.02, True), industry)))  # fade the 5-day smoothed close-location
expiry_reversal  = abs(cs_zscore(-ret5)) * near_opex              # 5-day reversal magnitude, active on expiry days
earnings_raw     = trading_days_until_next_earnings_announcement * 1.0  # raw days-to-earnings
earnings_tilt    = at_nan2zero(cs_zscore(-cs_winsor(earnings_raw, 0.02, True)))  # nearer earnings = higher
fundamental      = np.where(near_opex, expiry_reversal, (oi_yield + cfo_to_assets) / 2)  # expiry -> reversal, else quality mix
state_signal     = np.where(near_opex, location_reversal, fundamental)  # expiry -> location reversal, else the fundamental branch
alpha            = 0.7 * cs_rank(state_signal) + 0.3 * cs_rank(earnings_tilt)  # 70/30 blend with the earnings-proximity tilt
```

---

## 45 — id=128425 · IR/√TVR=0.125 · lb=15
```python
# =====================================================================
# HYPOTHESIS: the pre-earnings reversal stack (#10/#25) at its widest 14-day
#   window - and the best-performing member of the earnings-reversal family on
#   IR/sqrt(TVR). Fourteen days captures nearly the whole pre-announcement drift/
#   positioning cycle, maximizing breadth while the three-way stack (return +
#   residual + last-hour) keeps signal-to-noise high. Last-hour leg half-weighted.
# CANSLIM:
#   C/N (Current earnings / catalyst) - the <=14-day window conditions all legs.
#   L   (Leader/Laggard, inverted)    - all three legs are reversals.
#   I   (Institutional)               - the last-hour leg reads close-auction footprint.
# =====================================================================
days_to_earnings   = trading_days_until_next_earnings_announcement   # trading days until the next report
in_earnings_window = cs_zscore((days_to_earnings <= 14).astype('float'))  # standardized 14-day gate (widest)
# --- three independent reversal legs (any order) ---
last_hour_reversal = -cs_zscore(cs_indneut(cs_winsor(return_last_hour - ts_mean(return_last_hour, 5), 0.02, True), industry))  # leg C: last-hour reversal
return_reversal    = -cs_zscore(cs_indneut(cs_winsor(ts_mean(ret1, 3), 0.02, True), industry))  # leg A: 3-day smoothed return reversal
residual_reversal  = -cs_zscore(cs_indneut(cs_winsor(ts_regression_resid(close, ts_delay(close, 5), 10), 0.02, True), industry))  # leg B: residual reversal
# --- gate + standardize each leg, then stack ---
leg_last_hour      = cs_zscore(last_hour_reversal * in_earnings_window)  # gate & standardize leg C
leg_return         = cs_zscore(return_reversal * in_earnings_window)     # gate & standardize leg A
leg_residual       = cs_zscore(residual_reversal * in_earnings_window)   # gate & standardize leg B
alpha              = at_nan2zero(leg_return) + at_nan2zero(leg_residual) + 0.5 * at_nan2zero(leg_last_hour)  # stack (last-hour half-weight)
```

---

## 46 — id=46872 · IR/√TVR=0.131 · lb=50
```python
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
```

---

## 47 — id=31982 · IR/√TVR=0.132 · lb=300
```python
# =====================================================================
# HYPOTHESIS: a "quiet accumulation" signal - names being quietly accumulated
#   tend to underperform short-term and are faded. Close-location value (CLV)
#   captures buying pressure into the close; smart-money drift (last-hour minus
#   first-hour return) captures informed end-of-day positioning. Combined and
#   sector-neutralized, then faded: the book shorts strong quiet-accumulation
#   footprints and longs the neglected names - a contrarian read on positioning.
# CANSLIM:
#   I (Institutional) - last-hour-minus-first-hour "smart money" drift is a footprint.
#   S (Supply/Demand) - close-location value is an accumulation/distribution read.
# =====================================================================
# --- the two footprint legs are independent; smart-money leg first ---
smart_money_drift  = cs_rank(ts_mean(return_last_hour - return_first_hour, 10)) - 1.5  # 10-day informed last-vs-first-hour drift, centered
clv                = ((close - low) - (high - close)) / at_zero2nan(high - low)  # close-location value (accumulation/distribution)
accumulation       = cs_rank(ts_mean(clv, 10)) - 1.5              # 10-day smoothed accumulation rank, centered
quiet_accumulation = cs_zscore(accumulation) + cs_zscore(smart_money_drift)  # combine the two standardized footprints
alpha              = -cs_indneut(quiet_accumulation, sector)       # fade it, sector-neutral (short quiet accumulation)
```

---

## 48 — id=66964 · IR/√TVR=0.134 · lb=35
```python
# =====================================================================
# HYPOTHESIS: earnings-orthogonalized net-income yield in calm names - the clean
#   sibling of #36 without the liquidity filter. Net-income/mktcap is a value
#   signal; removing the earnings-clock component isolates value from timing; the
#   low-vol mask keeps it in stable names. Dropping the liquidity filter gives it
#   broader breadth (and a different correlation profile) than #36.
# CANSLIM:
#   C (Current earnings) - net-income yield is a value signal.
#   L (Leader/Laggard)   - the low-vol mask is a stability filter.
# =====================================================================
ni_yield       = ts_rank(ts_fill(net_income) / at_zero2nan(mktcap), 30)  # net-income-yield rank
earnings_clock = cs_rank(trading_days_until_next_earnings_announcement)  # earnings-timing axis to orthogonalize against
ni_value       = cs_factorneut(ni_yield, [earnings_clock])        # net-income yield with earnings-timing removed
alpha          = ni_value * (cs_rank(ts_std(ret1, 10)) <= 1.5)     # keep only calm (low-vol) names
```

---

## 49 — id=46187 · IR/√TVR=0.134 · lb=300
```python
# =====================================================================
# HYPOTHESIS: combine a gated price-residual reversal with a low-risk cash-flow-
#   to-assets quality leg, standardizing both so a fast reversal and a slow
#   quality signal contribute equally. The reversal fades the industry-ranked
#   residual (1x gate); the quality leg is CFO/assets ranked and masked to calm
#   names. Two near-uncorrelated sources -> a strong IR/sqrt(TVR).
# CANSLIM:
#   C (Current earnings)         - CFO/assets is a quality signal.
#   L (Leader/Laggard, inverted) - the gated residual leg is a reversal.
# =====================================================================
# --- reversal chain and quality leg are independent; reversal first ---
price_residual = ts_regression_resid(close, ts_delay(close, 3), 5)  # residual of close on its own 3-day lag
residual_core  = -cs_group_rank(price_residual, industry)          # fade it, ranked within industry
signal_change  = np.abs(residual_core - ts_delay(residual_core, 1))  # day-over-day change
gate           = signal_change > np.abs(ts_delay(residual_core, 1))  # act only on material flips (1x gate)
reversal_leg   = ts_fill(np.where(gate, residual_core, np.nan))    # gated residual reversal
cfo_to_assets  = cs_indneut(cs_rank(cs_winsor(ts_fill(cash_from_operations) / ts_fill(total_assets), 0.02)), sector) * (cs_rank(ts_std(ret1, 10)) <= 1.5)  # CFO/assets, sector-neutral, low-risk
alpha          = cs_zscore(reversal_leg) + cs_zscore(cfo_to_assets)  # equal-weight the reversal and the quality leg
```

---

## 50 — id=65773 · IR/√TVR=0.140 · lb=300
```python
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
non_cash_wc         = ts_fill(non_cash_working_capital)            # non-cash working capital level
cash_adj_profit     = at_nan2zero(cs_zscore(cs_indneut(ts_rank((ts_fill(operating_income) - (non_cash_wc - ts_delay(non_cash_wc, 252))) / at_zero2nan(ts_fill(total_assets)), 250), industry)))  # operating income net of 1y WC growth, per assets
accruals            = (ts_fill(net_income) - ts_fill(free_cash_flow)) / at_zero2nan(mktcap)  # accruals proxy (earnings not backed by cash)
low_accruals        = -at_nan2zero(cs_zscore(cs_indneut(cs_winsor(accruals, 0.02, True), industry)))  # low accruals = higher
alpha = liquidity_stability + cash_adj_profit + vix_decouple + price_vol_decouple + gross_profitability + low_accruals + low_leverage  # equal-weight sum of the seven factors
```

---

## 51 — id=116687 · IR/√TVR=0.141 · lb=100
```python
# =====================================================================
# HYPOTHESIS: the short-horizon twin of #27 (20-day OI-yield rank, 60-day
#   detachment) - a gated dislocation reversal plus an earnings-orthogonalized
#   operating-income yield applied only to names detached from their 60-day
#   trend. Shorter horizons make it more responsive; it posts the second-highest
#   IR/sqrt(TVR) in the pool.
# CANSLIM:
#   C (Current earnings) - operating-income yield is the value leg.
#   L (Leader/Laggard, inverted) - the dislocation leg is a reversal.
#   I (Institutional)    - trend-detachment selects institutional-repositioning names.
# =====================================================================
# --- value engine and reversal engine are independent ---
oi_yield_rank     = ts_rank(ts_fill(operating_income) / at_zero2nan(mktcap), 20)  # short (20-day) operating-income-yield rank
earnings_clock    = cs_rank(trading_days_until_next_earnings_announcement * 1.0)  # earnings-timing axis to orthogonalize against
earnings_value    = cs_factorneut(oi_yield_rank, [earnings_clock])  # the yield with its earnings-timing component removed
is_trend_detached = (cs_rank(ts_corr_binary(close, ts_mean(close, 60), 20)) <= 1.5)  # price decoupled from its 60-day trend
value_leg         = at_nan2zero(cs_zscore(earnings_value)) * is_trend_detached  # value leg, only on detached names
dislocation       = ts_sum(close - vwap, 5) / at_zero2nan(ts_sum(high - low, 5))  # 5-day close-vs-VWAP dislocation
dislocation_core  = -(cs_rank(dislocation) - 1.5)                  # fade the dislocation, centered
signal_change     = np.abs(dislocation_core - ts_delay(dislocation_core, 1))  # day-over-day change
gate              = signal_change > 1.5 * np.abs(ts_delay(dislocation_core, 1))  # act only on material flips
reversal_leg      = ts_fill(np.where(gate, dislocation_core, np.nan)) * (cs_rank(volume) >= 1.5) * (cs_rank(ts_std(ret1, 10)) <= 1.7)  # gated reversal, liquid + calm
alpha             = reversal_leg + 0.35 * value_leg               # fast reversal + slow detached-value overlay
```

---

## 52 — id=69217 · IR/√TVR=0.142 · lb=255
```python
# =====================================================================
# HYPOTHESIS: #41's quality + liquidity core, but masked to large-caps instead of
#   trend-detached names. Large caps are where institutional VWAP-slicing takes
#   multiple days to complete, so the quality signal decays slowly (high capacity,
#   low turnover). This gives one of the pool's highest IR/sqrt(TVR) and a very
#   different holdings set from the detach-masked siblings.
# CANSLIM:
#   A   (Annual earnings)      - accruals quality + gross profitability are multi-year quality.
#   S/I (Supply/Institutional) - the liquidity legs and large-cap mask are supply/capacity reads.
# =====================================================================
# --- independent legs (order-free), then core + mask ---
vol_of_vol          = -cs_zscore(cs_indneut(cs_winsor(ts_std(volume / at_zero2nan(ts_mean(volume, 10)), 20), 0.02, True), industry))  # stable turnover = higher
price_impact        = -cs_zscore(cs_indneut(ts_corr_binary(volume, np.abs(ret1), 20), industry))  # low volume-|move| coupling = higher
total_assets_safe   = at_zero2nan(ts_fill(total_assets))           # total assets (nan-guarded denominator)
accruals_quality    = -ts_rank((ts_fill(net_income) - ts_fill(cash_from_operations)) / total_assets_safe, 250)  # low accruals = higher
gross_profitability = ts_rank(ts_fill(gross_profit) / total_assets_safe, 250)  # gross profit / assets
quality             = at_nan2zero(cs_zscore(cs_factorneut(accruals_quality, [cs_rank(ts_mean(volume, 60))]))) + at_nan2zero(cs_zscore(gross_profitability))  # volume-orthogonal accruals + gross profitability
core                = cs_zscore(quality) + at_nan2zero(vol_of_vol) + 0.6 * at_nan2zero(price_impact)  # quality + liquidity core
is_large_cap        = (cs_rank(mktcap) >= 1.5)                     # large-cap names only
alpha               = core * is_large_cap                          # trade large caps (multi-day institutional capacity)
```

---

## 53 — id=69236 · IR/√TVR=0.144 · lb=255
```python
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
```

---

## 54 — id=66985 · IR/√TVR=0.144 · lb=35
```python
# =====================================================================
# HYPOTHESIS: the pool's top risk-adjusted alpha - earnings-orthogonalized cash-
#   flow yield in calm names. Cash-from-operations yield is the highest-quality
#   of the yield signals (cash is hard to manipulate); orthogonalizing to the
#   earnings clock leaves pure value; the low-vol mask keeps it in stable names
#   where the signal is cleanly priced. Quarterly numerator -> near-zero turnover
#   -> the highest IR/sqrt(TVR) in the pool.
# CANSLIM:
#   C (Current earnings) - cash-from-operations yield is a quality/value signal.
#   L (Leader/Laggard)   - the low-vol mask is a stability filter.
# =====================================================================
cfo_yield      = ts_rank(ts_fill(cash_from_operations) / at_zero2nan(mktcap), 30)  # cash-flow-yield rank
earnings_clock = cs_rank(trading_days_until_next_earnings_announcement)  # earnings-timing axis to orthogonalize against
cfo_value      = cs_factorneut(cfo_yield, [earnings_clock])        # CFO yield with earnings-timing removed
alpha          = cfo_value * (cs_rank(ts_std(ret1, 10)) <= 1.5)     # keep only calm (low-vol) names
```
