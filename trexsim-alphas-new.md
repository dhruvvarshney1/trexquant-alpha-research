# Trexsim Alpha Database

A locally maintained database of Trexsim alpha experiments.

---
<!-- alpha-tracker:uuid:0615b4a58d8644b39b56fd2d18278e8c -->
<!-- alpha-meta:{"uuid":"0615b4a58d8644b39b56fd2d18278e8c","simulatedOn":"October 8, 2026 at 10:49:30","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 745082

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.046 | 0.062 | 0.738 | 25.7 | 0.054 | 1.00x1.00 | 714x722 | 557 | 238 |

<details><summary>Code</summary>

```python
alpha = -1 * ts_rank(cs_rank(low), 9)
```

</details>

---

<!-- alpha-tracker:uuid:e4a4fa55d83e4663b1b2b95a05632d46 -->
<!-- alpha-meta:{"uuid":"e4a4fa55d83e4663b1b2b95a05632d46","simulatedOn":"October 8, 2026 at 10:48:59","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 745073

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.052 | 0.029 | 0.486 | 9.4 | 0.074 | 1.00x1.00 | 773x771 | 842 | 342 |

<details><summary>Code</summary>

```python
alpha = -1 * ts_corr_binary(cs_rank(open), cs_rank(volume), 10)
```

</details>

---

<!-- alpha-tracker:uuid:cb900913703d4341bad9fafdd12001bb -->
<!-- alpha-meta:{"uuid":"cb900913703d4341bad9fafdd12001bb","simulatedOn":"October 8, 2026 at 10:47:11","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 745051

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.059 | 0.027 | 0.569 | 8 | 0.078 | 1.00x1.00 | 769x771 | 764 | 325 |

<details><summary>Code</summary>

```python
var1 = cs_rank(ts_diff(np.log(volume), 2))
var2 = cs_rank((close - open) / open)
alpha = -1 * ts_corr_binary(var1, var2, 6)
```

</details>

---

<!-- alpha-tracker:uuid:853e7f0e67914d38ab86529fcd90e6ae -->
<!-- alpha-meta:{"uuid":"853e7f0e67914d38ab86529fcd90e6ae","simulatedOn":"October 8, 2026 at 10:34:33","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"subindustry","region":"us","universe":null}} -->
## Alpha 744742

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.057 | 0.072 | 0.598 | 27.9 | 0.073 | 1.00x1.00 | 740x740 | 703 | 300 |

<details><summary>Code</summary>

```python
peer_shock = cs_indneut(ts_sum(ret1, 5), subindustry)
shock_z = ts_zscore(peer_shock, 60)
volume_ratio = volume / at_zero2nan(ts_mean(volume, 20))
liquidity_confirmation = cs_rank(volume_ratio)
signal = -shock_z * (0.5 + liquidity_confirmation)
alpha = cs_scale(cs_indneut(cs_rank(cs_winsor(signal, 0.02, False)), subindustry))
```

</details>

---

<!-- alpha-tracker:uuid:51920850f62d409d893a7dddb965bc9c -->
<!-- alpha-meta:{"uuid":"51920850f62d409d893a7dddb965bc9c","simulatedOn":"October 8, 2026 at 10:31:52","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"subindustry","region":"us","universe":null}} -->
## Alpha 744681

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.038 | 0.049 | 0.601 | 29.1 | 0.049 | 1.00x1.00 | 436x436 | 432 | 186 |

<details><summary>Code</summary>

```python
peer_move = cs_indneut(ts_sum(ret1, 5), subindustry)
peer_reversal = -ts_zscore(peer_move, 45)
cash_yield = ts_fill(cash_from_operations) / at_zero2nan(mktcap)
value_signal = cs_zscore(cs_indneut(cash_yield, subindustry))
volume_ratio = volume / at_zero2nan(ts_mean(volume, 20))
liquidity_signal = cs_rank(volume_ratio)
combined = peer_reversal * (0.5 + liquidity_signal) + 0.50 * value_signal
alpha = cs_scale(cs_indneut(cs_rank(cs_winsor(combined, 0.02, False)), subindustry))
```

</details>

---

<!-- alpha-tracker:uuid:00d0dc377d9a4683953648232763708a -->
<!-- alpha-meta:{"uuid":"00d0dc377d9a4683953648232763708a","simulatedOn":"October 8, 2026 at 10:22:57","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"subindustry","region":"us","universe":null}} -->
## Alpha 744497

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.057 | 0.08 | 0.59 | 31.1 | 0.074 | 1.00x1.00 | 741x741 | 626 | 274 |

<details><summary>Code</summary>

```python
peer_move = cs_indneut(ret5, subindustry)
volume_shock = volume / at_zero2nan(ts_mean(volume, 20))
dislocation = -peer_move * cs_rank(volume_shock)
alpha = cs_scale(cs_indneut(cs_rank(dislocation), subindustry))
```

</details>

---

<!-- alpha-tracker:uuid:8ddefaaaf23f49c0a4076a657613c59e -->
<!-- alpha-meta:{"uuid":"8ddefaaaf23f49c0a4076a657613c59e","simulatedOn":"October 8, 2026 at 10:22:45","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 744492

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.026 | 0.047 | 0.404 | 41.7 | 0.042 | 1.00x1.00 | 775x773 | 1016 | 431 |

<details><summary>Code</summary>

```python
peer_move = cs_indneut(ret10, industry)
size_weight = cs_rank(at_signlog(mktcap))
signal = -peer_move * size_weight
alpha = cs_scale(cs_indneut(cs_rank(signal), industry))
```

</details>

---

<!-- alpha-tracker:uuid:b0bc05d9a69649adac146f2b4ab2f774 -->
<!-- alpha-meta:{"uuid":"b0bc05d9a69649adac146f2b4ab2f774","simulatedOn":"October 8, 2026 at 10:22:10","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"subindustry","region":"us","universe":null}} -->
## Alpha 744480

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.043 | 0.06 | 0.189 | 27.3 | 0.098 | 1.00x1.00 | 741x741 | 1553 | 637 |

<details><summary>Code</summary>

```python
peer_move = cs_indneut(ret5, subindustry)
spread_persistence = ts_mean_exp(peer_move, 20, 0.10)
alpha = cs_scale(cs_indneut(cs_rank(-spread_persistence), subindustry))
```

</details>

---

<!-- alpha-tracker:uuid:f41e0629cfac41ee978dcc45fc250476 -->
<!-- alpha-meta:{"uuid":"f41e0629cfac41ee978dcc45fc250476","simulatedOn":"October 8, 2026 at 10:21:40","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"subindustry","region":"us","universe":null}} -->
## Alpha 744465

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.052 | 0.07 | 0.436 | 30.6 | 0.078 | 1.00x1.00 | 739x739 | 898 | 376 |

<details><summary>Code</summary>

```python
peer_move = cs_indneut(ret10, subindustry)
peer_vol = ts_std(peer_move, 30)
normalized_spread = peer_move / at_zero2nan(peer_vol)
alpha = cs_scale(cs_indneut(cs_rank(-normalized_spread), subindustry))
```

</details>

---

<!-- alpha-tracker:uuid:4ba83e37a35142c1b21371d935f2c07e -->
<!-- alpha-meta:{"uuid":"4ba83e37a35142c1b21371d935f2c07e","simulatedOn":"October 8, 2026 at 10:18:26","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 744399

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.027 | 0.021 | 0.608 | 11.5 | 0.034 | 1.00x1.00 | 773x773 | 564 | 243 |

<details><summary>Code</summary>

```python
stock_market_corr = ts_corr_binary(ret1, ret1_spx, 60)
corr_shift = stock_market_corr - ts_mean(stock_market_corr, 120)
dislocation = -corr_shift * ts_zscore(ret5, 30)
alpha = cs_scale(cs_indneut(cs_rank(dislocation), industry))
```

</details>

---

<!-- alpha-tracker:uuid:bacd24bcc53d42aebee04585794c17e7 -->
<!-- alpha-meta:{"uuid":"bacd24bcc53d42aebee04585794c17e7","simulatedOn":"October 8, 2026 at 10:18:05","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 744391

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.051 | 0.072 | 0.398 | 30.7 | 0.081 | 1.00x1.00 | 773x773 | 1040 | 448 |

<details><summary>Code</summary>

```python
peer_deviation = cs_indneut(ts_mean(ret5, 3), industry)
reversion = -ts_zscore(peer_deviation, 20)
alpha = cs_scale(cs_indneut(cs_rank(reversion), industry))
```

</details>

---

<!-- alpha-tracker:uuid:a3c0d8fbf330496cad90dabf7a22f953 -->
<!-- alpha-meta:{"uuid":"a3c0d8fbf330496cad90dabf7a22f953","simulatedOn":"October 8, 2026 at 10:17:50","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 744383

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.018 | 0.021 | 0.355 | 25 | 0.031 | 1.00x1.00 | 773x773 | 1104 | 469 |

<details><summary>Code</summary>

```python
short_rel = cs_indneut(ret5, industry)
medium_rel = cs_indneut(ret20, industry)
divergence = short_rel - ts_mean(medium_rel, 10)
reversal = -ts_zscore(divergence, 30)
alpha = cs_scale(cs_indneut(cs_rank(reversal), industry))
```

</details>

---

<!-- alpha-tracker:uuid:23f15600edeb4f169b859ac72d6c193e -->
<!-- alpha-meta:{"uuid":"23f15600edeb4f169b859ac72d6c193e","simulatedOn":"October 8, 2026 at 10:17:38","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 744377

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.053 | 0.07 | 0.613 | 30.6 | 0.067 | 1.00x1.00 | 772x772 | 716 | 307 |

<details><summary>Code</summary>

```python
market_beta = ts_corr_binary(ret1, ret1_spx, 60)
market_residual = ret1 - market_beta * ret1_spx
residual_signal = -ts_zscore(ts_mean(market_residual, 5), 60)
alpha = cs_scale(cs_indneut(cs_rank(residual_signal), industry))
```

</details>

---

<!-- alpha-tracker:uuid:184e3669bb524277a0c333c2ebd993b6 -->
<!-- alpha-meta:{"uuid":"184e3669bb524277a0c333c2ebd993b6","simulatedOn":"October 8, 2026 at 10:17:12","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"subindustry","region":"us","universe":null}} -->
## Alpha 744368

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.045 | 0.053 | 0.283 | 25.9 | 0.084 | 1.00x1.00 | 740x739 | 1338 | 575 |

<details><summary>Code</summary>

```python
subpeer_deviation = cs_indneut(ts_mean(ret10, 3), subindustry)
reversion = -ts_zscore(subpeer_deviation, 30)
alpha = cs_scale(cs_indneut(cs_rank(reversion), subindustry))
```

</details>

---

<!-- alpha-tracker:uuid:83a6ea8ab49549e1bda77cbcc2e1d792 -->
<!-- alpha-meta:{"uuid":"83a6ea8ab49549e1bda77cbcc2e1d792","simulatedOn":"October 8, 2026 at 10:15:25","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 744325

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.051 | 0.072 | 0.398 | 30.7 | 0.081 | 1.00x1.00 | 773x773 | 1040 | 448 |

<details><summary>Code</summary>

```python
peer_deviation = cs_indneut(ts_mean(ret5, 3), industry)
reversion = -ts_zscore(peer_deviation, 20)
alpha = cs_scale(cs_indneut(cs_rank(reversion), industry))
```

</details>

---

<!-- alpha-tracker:uuid:465959ddb0a047568ed4374144855d5e -->
<!-- alpha-meta:{"uuid":"465959ddb0a047568ed4374144855d5e","simulatedOn":"October 8, 2026 at 07:24:40","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 718750

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.104 | 0.074 | 0.52 | 9.5 | 0.144 | 0.97x0.97 | 230x228 | 246 | 103 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:4e1c787ff1fb40169b2a2c3337fa1a4f -->
<!-- alpha-meta:{"uuid":"4e1c787ff1fb40169b2a2c3337fa1a4f","simulatedOn":"October 8, 2026 at 07:12:59","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 718747

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.075 | 0.053 | 0.287 | 8.3 | 0.141 | 1.00x1.00 | 393x375 | 448 | 203 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:f5a87a45d46f4674a5bc5431e43269c2 -->
<!-- alpha-meta:{"uuid":"f5a87a45d46f4674a5bc5431e43269c2","simulatedOn":"October 8, 2026 at 06:41:00","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 718743

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.114 | 0.084 | 0.721 | 12.3 | 0.135 | 1.00x1.00 | 423x429 | 434 | 189 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:2f6185d342f44a838d8f3f0e5d76cb6d -->
<!-- alpha-meta:{"uuid":"2f6185d342f44a838d8f3f0e5d76cb6d","simulatedOn":"October 8, 2026 at 05:11:08","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 718740

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.074 | 0.06 | 0.249 | 17.4 | 0.149 | 1.00x1.00 | 747x735 | 1116 | 426 |

<details><summary>Code</summary>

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
cash_adj_profit     = at_nan2zero(cs_zscore(cs_indneut(ts_rank(ts_fill(operating_income) / at_zero2nan(ts_fill(total_assets)), 250), industry)))  # operating income net of 1y WC growth, per assets
accruals            = (ts_fill(net_income) - ts_fill(free_cash_flow)) / at_zero2nan(ts_fill(total_assets))  # scaled by assets (reuses total_assets; keeps <=10 data variables)  # accruals proxy (earnings not backed by cash)
low_accruals        = -at_nan2zero(cs_zscore(cs_indneut(cs_winsor(accruals, 0.02, True), industry)))  # low accruals = higher
alpha = liquidity_stability + cash_adj_profit + vix_decouple + price_vol_decouple + gross_profitability + low_accruals + low_leverage  # equal-weight sum of the seven factors
```

</details>

---

<!-- alpha-tracker:uuid:7e287264b93a43558d0ba29529063f8f -->
<!-- alpha-meta:{"uuid":"7e287264b93a43558d0ba29529063f8f","simulatedOn":"October 8, 2026 at 08:19:49","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 718739

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.103 | 0.061 | 0.435 | 6.1 | 0.156 | 1.00x1.00 | 391x402 | 334 | 148 |

<details><summary>Code</summary>

```python
# --- helper operators (built from TrexSim built-ins) ---
def ts_regression_resid(y, x, d):  # rolling OLS residual of y on x over d days (built from ts_mean)
    mx = ts_mean(x, d); my = ts_mean(y, d)
    b = (ts_mean(y * x, d) - my * mx) / at_zero2nan(ts_mean(x * x, d) - mx * mx)
    return (y - my) - b * (x - mx)
def cs_group_rank(x, g):  # rank of x within each group, scaled to [0, 1]
    out = np.full(np.shape(x), np.nan)
    for gv in np.unique(g[np.isfinite(g)]):
        r = cs_rank(np.where(g == gv, x, np.nan)) - 1.0
        out = np.where(g == gv, r, out)
    return out
# --- alpha ---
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

</details>

---

<!-- alpha-tracker:uuid:b597b563d923453dac4c3758d26561f9 -->
<!-- alpha-meta:{"uuid":"b597b563d923453dac4c3758d26561f9","simulatedOn":"October 8, 2026 at 04:40:41","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 718736

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.098 | 0.061 | 0.529 | 12.1 | 0.134 | 0.99x0.99 | 333x328 | 324 | 136 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:33948fa9b205461cbb05709a0a43f35d -->
<!-- alpha-meta:{"uuid":"33948fa9b205461cbb05709a0a43f35d","simulatedOn":"October 8, 2026 at 04:37:29","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"sector","region":"us","universe":null}} -->
## Alpha 718730

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.106 | 0.069 | 0.668 | 5.8 | 0.13 | 1.00x1.00 | 353x357 | 310 | 133 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:a1cfff0d9f91408da90bff0f40a8da5a -->
<!-- alpha-meta:{"uuid":"a1cfff0d9f91408da90bff0f40a8da5a","simulatedOn":"October 8, 2026 at 04:25:13","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 718728

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.118 | 0.113 | 0.944 | 10.1 | 0.122 | 0.94x0.94 | 772x774 | 294 | 103 |

<details><summary>Code</summary>

```python
# --- helper operators (built from TrexSim built-ins) ---
def ts_regression_resid(y, x, d):  # rolling OLS residual of y on x over d days (built from ts_mean)
    mx = ts_mean(x, d); my = ts_mean(y, d)
    b = (ts_mean(y * x, d) - my * mx) / at_zero2nan(ts_mean(x * x, d) - mx * mx)
    return (y - my) - b * (x - mx)
# --- alpha ---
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

</details>

---

<!-- alpha-tracker:uuid:b955c9b9d51541cf80bf196a934d8ffd -->
<!-- alpha-meta:{"uuid":"b955c9b9d51541cf80bf196a934d8ffd","simulatedOn":"October 7, 2026 at 11:44:09","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 718726

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.098 | 0.086 | 0.622 | 7.3 | 0.124 | 1.00x1.00 | 457x454 | 411 | 189 |

<details><summary>Code</summary>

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
```

</details>

---

<!-- alpha-tracker:uuid:03258840a3304584914fc6b6051bd610 -->
<!-- alpha-meta:{"uuid":"03258840a3304584914fc6b6051bd610","simulatedOn":"October 8, 2026 at 04:12:53","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 718721

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.099 | 0.089 | 0.695 | 9.9 | 0.119 | 0.80x0.80 | 121x121 | 177 | 72 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:1c5094a317f34f3f801c2395e4d25dd6 -->
<!-- alpha-meta:{"uuid":"1c5094a317f34f3f801c2395e4d25dd6","simulatedOn":"October 8, 2026 at 05:56:36","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 718719

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.086 | 0.048 | 0.406 | 12.4 | 0.134 | 1.00x1.00 | 753x766 | 502 | 216 |

<details><summary>Code</summary>

```python
# --- helper operators (built from TrexSim built-ins) ---
def ts_reg_fast(y, x, d):  # fast rolling OLS residual of y on x (same estimator as ts_regression_resid)
    mx = ts_mean(x, d); my = ts_mean(y, d)
    b = (ts_mean(y * x, d) - my * mx) / at_zero2nan(ts_mean(x * x, d) - mx * mx)
    return (y - my) - b * (x - mx)
def group_rank(x, g):  # rank of x within each group, scaled to [0, 1]
    out = np.full(np.shape(x), np.nan)
    for gv in np.unique(g[np.isfinite(g)]):
        r = cs_rank(np.where(g == gv, x, np.nan)) - 1.0
        out = np.where(g == gv, r, out)
    return out
# --- alpha ---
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

</details>

---

<!-- alpha-tracker:uuid:3db78842873048d9bcdb7459a865131f -->
<!-- alpha-meta:{"uuid":"3db78842873048d9bcdb7459a865131f","simulatedOn":"October 8, 2026 at 03:58:19","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 718716

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.07 | 0.05 | 0.358 | 6.8 | 0.117 | 1.00x1.00 | 393x374 | 395 | 174 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:9dbf39ed6d6e47f6a9a1ab2e8c4a868e -->
<!-- alpha-meta:{"uuid":"9dbf39ed6d6e47f6a9a1ab2e8c4a868e","simulatedOn":"October 8, 2026 at 03:27:02","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"market","region":"us","universe":null}} -->
## Alpha 718712

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.075 | 0.058 | 0.408 | 7.8 | 0.117 | 1.00x1.00 | 515x523 | 614 | 262 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:e0f1430fad17412b99774592c1170522 -->
<!-- alpha-meta:{"uuid":"e0f1430fad17412b99774592c1170522","simulatedOn":"October 8, 2026 at 03:37:06","settings":{"delay":null,"lookback":null,"mode":"slow","neutralization":null,"region":"us","universe":null}} -->
## Alpha 718708

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.087 | 0.084 | 0.61 | 14.3 | 0.111 | 0.98x0.98 | 235x232 | 219 | 96 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:f6ae18b4202045dfaf8f75b6cce9ad7f -->
<!-- alpha-meta:{"uuid":"f6ae18b4202045dfaf8f75b6cce9ad7f","simulatedOn":"October 8, 2026 at 03:29:30","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 718704

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.099 | 0.081 | 0.837 | 10.7 | 0.108 | 1.00x1.00 | 774x771 | 457 | 195 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:5493bae6b32049cabf133cce5af7405b -->
<!-- alpha-meta:{"uuid":"5493bae6b32049cabf133cce5af7405b","simulatedOn":"October 7, 2026 at 22:20:20","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 718700

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.078 | 0.104 | 0.529 | 17.7 | 0.107 | 1.00x1.00 | 529x526 | 447 | 258 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:f22c86514dc0490aaa325fad378b358c -->
<!-- alpha-meta:{"uuid":"f22c86514dc0490aaa325fad378b358c","simulatedOn":"October 8, 2026 at 03:19:13","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 718699

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.09 | 0.067 | 0.717 | 10.9 | 0.107 | 0.80x0.80 | 125x123 | 206 | 86 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:240397855ace40308134fe026ad33802 -->
<!-- alpha-meta:{"uuid":"240397855ace40308134fe026ad33802","simulatedOn":"October 8, 2026 at 03:03:59","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 718696

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.101 | 0.065 | 0.922 | 6.3 | 0.105 | 1.00x1.00 | 510x511 | 323 | 142 |

<details><summary>Code</summary>

```python
# --- helper operators (built from TrexSim built-ins) ---
def ts_regression_resid(y, x, d):  # rolling OLS residual of y on x over d days (built from ts_mean)
    mx = ts_mean(x, d); my = ts_mean(y, d)
    b = (ts_mean(y * x, d) - my * mx) / at_zero2nan(ts_mean(x * x, d) - mx * mx)
    return (y - my) - b * (x - mx)
def group_rank(x, g):  # rank of x within each group, scaled to [0, 1]
    out = np.full(np.shape(x), np.nan)
    for gv in np.unique(g[np.isfinite(g)]):
        r = cs_rank(np.where(g == gv, x, np.nan)) - 1.0
        out = np.where(g == gv, r, out)
    return out
# --- alpha ---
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

</details>

---

<!-- alpha-tracker:uuid:90c5ec6139d247868006b926b20d61cb -->
<!-- alpha-meta:{"uuid":"90c5ec6139d247868006b926b20d61cb","simulatedOn":"October 8, 2026 at 00:51:07","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 718693

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.113 | 0.132 | 0.875 | 20.8 | 0.121 | 0.34x0.34 | 253x260 | 550 | 229 |

<details><summary>Code</summary>

```python
# --- helper operators (built from TrexSim built-ins) ---
def ts_theilsen_resid(y, x, d):  # robust residual approximation: median-centred residual of y on x over d days
    mx = ts_median(x, d); my = ts_median(y, d)
    b = (ts_mean(y * x, d) - ts_mean(y, d) * ts_mean(x, d)) / at_zero2nan(ts_mean(x * x, d) - ts_mean(x, d) * ts_mean(x, d))
    return (y - my) - b * (x - mx)
def group_rank(x, g):  # rank of x within each group, scaled to [0, 1]
    out = np.full(np.shape(x), np.nan)
    for gv in np.unique(g[np.isfinite(g)]):
        r = cs_rank(np.where(g == gv, x, np.nan)) - 1.0
        out = np.where(g == gv, r, out)
    return out
# --- alpha ---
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

</details>

---

<!-- alpha-tracker:uuid:fe5600c68319408786fec88bfd5c22b5 -->
<!-- alpha-meta:{"uuid":"fe5600c68319408786fec88bfd5c22b5","simulatedOn":"October 7, 2026 at 22:00:24","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 718688

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.086 | 0.054 | 0.692 | 11.7 | 0.103 | 1.00x1.00 | 524x522 | 310 | 139 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:5e84461f58b64ea6809f331c3be17668 -->
<!-- alpha-meta:{"uuid":"5e84461f58b64ea6809f331c3be17668","simulatedOn":"October 7, 2026 at 22:02:07","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 718684

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.102 | 0.097 | 0.979 | 10.7 | 0.103 | 0.34x0.34 | 264x264 | 553 | 237 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:4feabe628c0c478da13d1e27783a7c7b -->
<!-- alpha-meta:{"uuid":"4feabe628c0c478da13d1e27783a7c7b","simulatedOn":"October 7, 2026 at 21:47:06","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"sector","region":"us","universe":null}} -->
## Alpha 718683

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.083 | 0.071 | 0.683 | 10.1 | 0.1 | 0.94x0.94 | 350x355 | 188 | 81 |

<details><summary>Code</summary>

```python
# --- helper operators (built from TrexSim built-ins) ---
def ts_regression_resid(y, x, d):  # rolling OLS residual of y on x over d days (built from ts_mean)
    mx = ts_mean(x, d); my = ts_mean(y, d)
    b = (ts_mean(y * x, d) - my * mx) / at_zero2nan(ts_mean(x * x, d) - mx * mx)
    return (y - my) - b * (x - mx)
# --- alpha ---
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

</details>

---

<!-- alpha-tracker:uuid:ee5ddfd9688346ed8214d3758bda2277 -->
<!-- alpha-meta:{"uuid":"ee5ddfd9688346ed8214d3758bda2277","simulatedOn":"October 7, 2026 at 21:20:05","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 718681

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.097 | 0.102 | 0.998 | 13.8 | 0.097 | 0.92x0.92 | 775x773 | 290 | 102 |

<details><summary>Code</summary>

```python
# --- helper operators (built from TrexSim built-ins) ---
def ts_regression_resid(y, x, d):  # rolling OLS residual of y on x over d days (built from ts_mean)
    mx = ts_mean(x, d); my = ts_mean(y, d)
    b = (ts_mean(y * x, d) - my * mx) / at_zero2nan(ts_mean(x * x, d) - mx * mx)
    return (y - my) - b * (x - mx)
# --- alpha ---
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

</details>

---

<!-- alpha-tracker:uuid:c2a8cb11c98f4388ae43afa61d3bac36 -->
<!-- alpha-meta:{"uuid":"c2a8cb11c98f4388ae43afa61d3bac36","simulatedOn":"October 7, 2026 at 20:56:00","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 718678

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.12 | 0.16 | 1.488 | 16.6 | 0.099 | 0.34x0.34 | 265x265 | 437 | 190 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:2d8198ccb22541538e5dc54905af89bc -->
<!-- alpha-meta:{"uuid":"2d8198ccb22541538e5dc54905af89bc","simulatedOn":"October 7, 2026 at 20:46:25","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 718676

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.083 | 0.06 | 0.749 | 17.8 | 0.096 | 1.00x1.00 | 422x428 | 390 | 170 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:1caeaa4c01094b1c986edc53bf7748da -->
<!-- alpha-meta:{"uuid":"1caeaa4c01094b1c986edc53bf7748da","simulatedOn":"October 7, 2026 at 19:00:56","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 718674

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.106 | 0.052 | 1.235 | 6.1 | 0.095 | 1.00x1.00 | 538x542 | 293 | 123 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:505bb12e2366470b845e61068513812b -->
<!-- alpha-meta:{"uuid":"505bb12e2366470b845e61068513812b","simulatedOn":"October 7, 2026 at 18:34:42","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 718673

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.109 | 0.109 | 0.964 | 11.3 | 0.111 | 0.93x0.93 | 773x773 | 290 | 101 |

<details><summary>Code</summary>

```python
# --- helper operators (built from TrexSim built-ins) ---
def ts_regression_resid(y, x, d):  # rolling OLS residual of y on x over d days (built from ts_mean)
    mx = ts_mean(x, d); my = ts_mean(y, d)
    b = (ts_mean(y * x, d) - my * mx) / at_zero2nan(ts_mean(x * x, d) - mx * mx)
    return (y - my) - b * (x - mx)
# --- alpha ---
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

</details>

---

<!-- alpha-tracker:uuid:c2bd553fbeb74302a358be7a2aa3c2cb -->
<!-- alpha-meta:{"uuid":"c2bd553fbeb74302a358be7a2aa3c2cb","simulatedOn":"October 7, 2026 at 18:25:07","settings":{"delay":null,"lookback":null,"mode":"slow","neutralization":"market","region":"us","universe":null}} -->
## Alpha 718671

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.086 | 0.047 | 0.964 | 9.6 | 0.088 | 0.97x0.97 | 383x382 | 214 | 87 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:5c25b29b2d96436a900ee4a5b132e32e -->
<!-- alpha-meta:{"uuid":"5c25b29b2d96436a900ee4a5b132e32e","simulatedOn":"October 7, 2026 at 20:15:46","settings":{"delay":null,"lookback":null,"mode":"slow","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 718669

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.075 | 0.047 | 0.694 | 5.7 | 0.09 | 1.00x1.00 | 521x523 | 421 | 183 |

<details><summary>Code</summary>

```python
# --- helper operators (built from TrexSim built-ins) ---
def ts_regression_resid(y, x, d):  # rolling OLS residual of y on x over d days (built from ts_mean)
    mx = ts_mean(x, d); my = ts_mean(y, d)
    b = (ts_mean(y * x, d) - my * mx) / at_zero2nan(ts_mean(x * x, d) - mx * mx)
    return (y - my) - b * (x - mx)
def group_rank(x, g):  # rank of x within each group, scaled to [0, 1]
    out = np.full(np.shape(x), np.nan)
    for gv in np.unique(g[np.isfinite(g)]):
        r = cs_rank(np.where(g == gv, x, np.nan)) - 1.0
        out = np.where(g == gv, r, out)
    return out
# --- alpha ---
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

</details>

---

<!-- alpha-tracker:uuid:2413e94eee4240469e7f7e08c693738b -->
<!-- alpha-meta:{"uuid":"2413e94eee4240469e7f7e08c693738b","simulatedOn":"October 7, 2026 at 17:48:53","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"market","region":"us","universe":null}} -->
## Alpha 718661

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.081 | 0.06 | 1.008 | 20.9 | 0.081 | 0.95x0.95 | 383x382 | 231 | 92 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:a0a3d9ee49a747e3897486b2e37bccba -->
<!-- alpha-meta:{"uuid":"a0a3d9ee49a747e3897486b2e37bccba","simulatedOn":"October 7, 2026 at 17:40:21","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 718659

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.091 | 0.244 | 1.169 | 41.8 | 0.085 | 0.37x0.37 | 68x68 | 9 | 4 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:060c00416d264d1892002e493a2873f6 -->
<!-- alpha-meta:{"uuid":"060c00416d264d1892002e493a2873f6","simulatedOn":"October 7, 2026 at 18:14:19","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"market","region":"us","universe":null}} -->
## Alpha 718656

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.077 | 0.077 | 0.77 | 11.6 | 0.088 | 0.61x0.61 | 78x78 | 141 | 58 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:e3df53752bd248c6bfd0458505ca7530 -->
<!-- alpha-meta:{"uuid":"e3df53752bd248c6bfd0458505ca7530","simulatedOn":"October 7, 2026 at 17:38:23","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"market","region":"us","universe":null}} -->
## Alpha 718655

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.082 | 0.057 | 0.983 | 15.4 | 0.083 | 0.99x0.99 | 743x743 | 287 | 119 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:431cc9ff1582439b8495a7dc5c1bb9b2 -->
<!-- alpha-meta:{"uuid":"431cc9ff1582439b8495a7dc5c1bb9b2","simulatedOn":"October 7, 2026 at 17:32:57","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 718652

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.079 | 0.113 | 0.749 | 23.1 | 0.091 | 1.00x1.00 | 534x544 | 430 | 198 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:558662ce130240e496593c1811b43d32 -->
<!-- alpha-meta:{"uuid":"558662ce130240e496593c1811b43d32","simulatedOn":"October 7, 2026 at 17:25:12","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 718651

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.077 | 0.102 | 0.979 | 13.4 | 0.078 | 0.97x0.97 | 207x208 | 186 | 79 |

<details><summary>Code</summary>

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

</details>

---

<!-- alpha-tracker:uuid:ba8b9914195e4a57889ba882323fc171 -->
<!-- alpha-meta:{"uuid":"ba8b9914195e4a57889ba882323fc171","simulatedOn":"October 7, 2026 at 01:16:48","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706402

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.111 | 0.062 | 0.242 | 5.7 | 0.226 | 1.00x1.00 | 775x775 | 1161 | 521 |

<details><summary>Code</summary>

```python
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
f_ta = ts_fill(total_assets)
f_tl = ts_fill(total_liabilities)
f_debt = ts_fill(total_debt)
f_ni = ts_fill(net_income)
f_cfo = ts_fill(cash_from_operations)
r_ff = (return_first_hour * return_last_hour)
r_ate = (f_ta / at_zero2nan(f_ta - f_tl))
r_lev = ts_norm((ts_norm(r_ate, 250) - f_cicap), 10)
c_lev = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_lev), industry))))
r_cf_debt = at_signlog(ts_norm((ts_norm(f_cfo, 63) - f_debt), 10))
s_cf_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_cf_debt), industry))))
r_ni_z = (-1.0 * (at_signlog(ts_zscore(f_ni, 15))))
s_ni_z = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_ni_z, 0.02, False))), industry))))
r_fh_mom = ts_mean_exp((return_first_hour * ts_mean_exp(r_ff, 42, 0.05)), 15, 0.13)
s_fh_mom = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_fh_mom), industry))))
c_neg = at_nan2zero(cs_zscore(cs_scale(cs_indneut((-1.0) * (s_cf_debt + s_ni_z + s_fh_mom), industry))))
r_accr = (-ts_delay((f_ni - f_cfo) / at_zero2nan(f_ta), 5))
s_accr = at_nan2zero(cs_zscore(cs_winsor(r_accr, 0.02, False)))
r_noa = (-ts_delay(((f_ta - ts_fill(cash_and_short_term_investments)) - (f_tl - at_nan2zero(f_debt))) / at_zero2nan(ts_delay(f_ta, 250)), 5))
s_noa = at_nan2zero(cs_zscore(cs_winsor(r_noa, 0.02, False)))
c_quality = at_nan2zero(cs_zscore(cs_scale(cs_indneut(s_accr + s_noa, industry))))
alpha = cs_scale(cs_indneut(ts_mean(c_lev + c_neg + c_quality, 3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:dffdf3fec91341c9920b4542458b3427 -->
<!-- alpha-meta:{"uuid":"dffdf3fec91341c9920b4542458b3427","simulatedOn":"October 7, 2026 at 00:54:04","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706390

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.127 | 0.077 | 0.316 | 4.4 | 0.226 | 1.00x1.00 | 778x771 | 1042 | 427 |

<details><summary>Code</summary>

```python
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
r_ff = (return_first_hour * return_last_hour)
r_ret1 = ((close / at_zero2nan(ts_delay(close, 1))) - 1.0)
r_range = ((high - low) / at_zero2nan(close))
r_lev = ts_norm((ts_norm(ts_fill(asset_to_equity_ratio), 250) - f_cicap), 10)
c_lev = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_lev), industry))))
r_fh3 = ts_mean_exp((return_first_hour * r_ff), 15, 0.13)
s_fh3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_fh3), industry))))
r_oig = at_signlog(at_signlog(ts_fill(operating_income_growth)))
s_oig = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_oig, 0.02, False))), industry))))
r_ir = ts_mean_exp(((information_ratio_first_hour * ts_mean_exp(r_ff, 5, 0.40)) * ts_mean_exp(r_ff, 42, 0.05)), 15, 0.13)
s_ir = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_ir), industry))))
c_intra = at_nan2zero(cs_zscore(cs_scale(cs_indneut((-1.0) * s_fh3 + s_oig + s_ir, industry))))
r_liq_sum = ts_sum(f_cicap, 250)
r_liq = ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(r_liq_sum, 21, 0.10), 42), 126) - f_cicap), 10), 5)
c_liq = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_liq, 0.02, False))), industry))))
r_px = (ts_norm(close, 21) + (ts_norm(r_range, 3) + ts_max((ts_norm(r_range, 5) + ts_max(r_ret1, 250)), 250)))
c_px = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_px, 0.02, False))), industry))))
alpha = cs_scale(cs_indneut(ts_mean(c_lev + c_intra + c_liq + (-c_px), 3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:4e720f546413484fb2dd3fc197360b57 -->
<!-- alpha-meta:{"uuid":"4e720f546413484fb2dd3fc197360b57","simulatedOn":"October 6, 2026 at 23:59:33","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706372

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.105 | 0.067 | 0.193 | 5.1 | 0.238 | 1.00x1.00 | 473x473 | 518 | 226 |

<details><summary>Code</summary>

```python
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
c_mom_cf = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank((ret20 * ts_fill(cash_flow_to_total_liabilities))), industry))))
r_lev = ts_norm((ts_norm(ts_fill(asset_to_equity_ratio), 126) - f_cicap), 10)
c_lev = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_lev), industry))))
r_oig_inv = (at_signlog(at_signlog(ts_fill(operating_income_growth))) / at_zero2nan(ts_fill(inventory_to_total_assets_ratio)))
c_oig_inv = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_oig_inv, 0.02, False))), industry))))
alpha = cs_scale(cs_indneut(-c_mom_cf + c_lev + c_oig_inv, industry))
```

</details>

---

<!-- alpha-tracker:uuid:c5cad2dcb3d54002bc8021e5cf6aaa2c -->
<!-- alpha-meta:{"uuid":"c5cad2dcb3d54002bc8021e5cf6aaa2c","simulatedOn":"October 6, 2026 at 23:47:29","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706365

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.116 | 0.069 | 0.187 | 3.9 | 0.268 | 1.00x1.00 | 509x506 | 578 | 248 |

<details><summary>Code</summary>

```python
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
c_mom_cf = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank((ret20 * ts_fill(cash_flow_to_total_liabilities))), industry))))
r_lev = ts_norm((ts_norm(ts_fill(asset_to_equity_ratio), 126) - f_cicap), 10)
c_lev = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_lev), industry))))
r_oig_inv = (at_signlog(at_signlog(ts_fill(operating_income_growth))) / at_zero2nan(ts_fill(inventory_to_total_assets_ratio)))
c_oig_inv = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_oig_inv, 0.02, False))), industry))))
alpha = cs_scale(cs_indneut(-c_mom_cf + c_lev + c_oig_inv, industry))
```

</details>

---

<!-- alpha-tracker:uuid:82f944d85eef4868a58394fa5fd10be1 -->
<!-- alpha-meta:{"uuid":"82f944d85eef4868a58394fa5fd10be1","simulatedOn":"October 6, 2026 at 23:55:46","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 706339

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.062 | 0.034 | 0.413 | 7.4 | 0.096 | 1.00x1.00 | 750x794 | 586 | 255 |

<details><summary>Code</summary>

```python
vwap = (high + low + close) / 3.0
r_corr = ts_corr_binary(cs_rank(volume), cs_rank(vwap), 5)
alpha = 1.0 * ((-1) * ts_max(cs_rank(r_corr), 5))
```

</details>

---

<!-- alpha-tracker:uuid:2e2bba7d3fb84b80921d73f1ea8554bd -->
<!-- alpha-meta:{"uuid":"2e2bba7d3fb84b80921d73f1ea8554bd","simulatedOn":"October 6, 2026 at 23:55:27","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 706338

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.059 | 0.061 | 0.198 | 15.5 | 0.133 | 1.00x1.00 | 783x748 | 1446 | 446 |

<details><summary>Code</summary>

```python
vwap = (high + low + close) / 3.0
r_dev = ((ts_sum(close, 7) / 7) - close)
r_dev_abs = np.nansum(np.abs(r_dev), axis=0, keepdims=True)
r_dev_scaled = r_dev / np.where(r_dev_abs == 0, np.nan, r_dev_abs)
r_corr = ts_corr_binary(vwap, ts_delay(close, 5), 230)
r_corr_abs = np.nansum(np.abs(r_corr), axis=0, keepdims=True)
r_corr_scaled = r_corr / np.where(r_corr_abs == 0, np.nan, r_corr_abs)
alpha = 1.0 * (cs_rank((r_dev_scaled + (20 * r_corr_scaled))))
```

</details>

---

<!-- alpha-tracker:uuid:8614fa96294e4ea58b59164c672d1ad9 -->
<!-- alpha-meta:{"uuid":"8614fa96294e4ea58b59164c672d1ad9","simulatedOn":"October 6, 2026 at 23:45:11","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706337

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.073 | 0.062 | 0.326 | 8.6 | 0.128 | 1.00x1.00 | 775x775 | 1457 | 617 |

<details><summary>Code</summary>

```python
vwap = (high + low + close) / 3.0
r_dlogvol = ts_diff(np.log(np.abs(volume) + 1e-9), 2)
r_oc_ret = (close - open) / open
r_corr = ts_corr_binary(cs_rank(r_dlogvol), cs_rank(r_oc_ret), 6)
c_corr = at_nan2zero(cs_zscore(ts_mean(cs_rank(((-1.0) * r_corr)), 5)))
r_vwap_rank = ts_rank(cs_indneut(vwap, industry), 8)
c_vwap = at_nan2zero(cs_zscore(ts_mean(cs_rank(((-1.0) * r_vwap_rank)), 5)))
alpha = 1.0 * (cs_indneut(c_corr + c_vwap, industry))
```

</details>

---

<!-- alpha-tracker:uuid:5e6fd5a59e43422b830b617337e69d7e -->
<!-- alpha-meta:{"uuid":"5e6fd5a59e43422b830b617337e69d7e","simulatedOn":"October 6, 2026 at 23:55:12","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706334

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.072 | 0.048 | 0.137 | 12.4 | 0.193 | 1.00x1.00 | 772x777 | 921 | 366 |

<details><summary>Code</summary>

```python
f_ta = ts_fill(total_assets)
r_accr = (-ts_delay((ts_fill(net_income) - ts_fill(cash_from_operations)) / at_zero2nan(f_ta), 1))
c_accr = at_nan2zero(cs_zscore(cs_winsor(r_accr, 0.02, False)))
r_noa = (-ts_delay(((f_ta - ts_fill(cash_and_short_term_investments)) - (ts_fill(total_liabilities) - at_nan2zero(ts_fill(long_term_borrowings)))) / at_zero2nan(ts_delay(f_ta, 250)), 1))
c_noa = at_nan2zero(cs_zscore(cs_winsor(r_noa, 0.02, False)))
c_earn = at_nan2zero(cs_zscore(cs_winsor((-trading_days_until_next_earnings_announcement), 0.02, False)))
c_gp = at_nan2zero(cs_zscore(cs_winsor((ts_delay(ts_fill(gross_profit) / at_zero2nan(f_ta), 5)), 0.02, False)))
alpha = cs_scale(cs_indneut(c_accr + c_noa + c_earn + c_gp, industry))
```

</details>

---

<!-- alpha-tracker:uuid:7ddfd320686643a6a9a6977737aee971 -->
<!-- alpha-meta:{"uuid":"7ddfd320686643a6a9a6977737aee971","simulatedOn":"October 6, 2026 at 23:45:05","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706333

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.075 | 0.048 | 0.158 | 7 | 0.188 | 1.00x1.00 | 770x779 | 1919 | 735 |

<details><summary>Code</summary>

```python
c_cg = at_nan2zero(cs_zscore((-1.0) * (cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_fill(cash_generation_to_cash_requirements_ratio), 0.02, False))), industry)))))
z_oig = at_nan2zero(cs_zscore(cs_winsor(ts_fill(operating_income_growth), 0.02, False)))
z_cftl = at_nan2zero(cs_zscore(cs_winsor(ts_fill(cash_flow_to_total_liabilities), 0.02, False)))
z_sta = at_nan2zero(cs_zscore(cs_winsor(ts_fill(sales_to_total_assets_ratio), 0.02, False)))
z_cata = at_nan2zero(cs_zscore(cs_winsor(ts_fill(current_assets_to_total_assets_ratio), 0.02, False)))
z_invta = at_nan2zero(cs_zscore(cs_winsor(ts_fill(inventory_to_total_assets_ratio), 0.02, False)))
c_quality = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(z_oig + z_cftl + z_sta + z_cata + z_invta)), industry))))
r_lh = ts_mean_exp(at_signlog(ts_rank(return_last_hour, 250)), 42, 0.05)
c_lh = at_nan2zero(cs_zscore((-1.0) * (cs_scale(cs_indneut(cs_rank(r_lh), industry)))))
alpha = cs_scale(cs_indneut(c_cg + c_quality + c_lh, industry))
```

</details>

---

<!-- alpha-tracker:uuid:035d91282b6548e08a16d177e8a97fec -->
<!-- alpha-meta:{"uuid":"035d91282b6548e08a16d177e8a97fec","simulatedOn":"October 6, 2026 at 23:54:58","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706330

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.093 | 0.053 | 0.178 | 5.5 | 0.221 | 1.00x1.00 | 786x763 | 848 | 323 |

<details><summary>Code</summary>

```python
f_debt = ts_fill(total_debt)
f_cgr = ts_fill(cash_generation_to_cash_requirements_ratio)
f_ey = ts_fill(earnings_yield)
f_pm = ts_fill(profit_margin)
r_range = ((high - low) / at_zero2nan(close))
c_pm_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog((ts_norm(f_pm, 126) - ts_norm(f_debt, 5)))), industry))))
c_val = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank((ts_sum(f_cgr, 21) + (f_ey + f_pm))), industry))))
c_invta = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_fill(inventory_to_total_assets_ratio)), industry))))
r_px = ((r_range * ts_norm(volume, 63)) + (ts_norm(r_range, 3) + ts_max(ts_norm(volume, 63), 250)))
c_px = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_px, 0.02, False))), industry))))
c_cg = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(f_cgr, 21), 42)), industry))))
c_ey_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((f_ey - f_debt), 10))), industry))))
alpha = cs_scale(cs_indneut(c_pm_debt - c_val + c_invta - c_px + c_cg - c_ey_debt, industry))
```

</details>

---

<!-- alpha-tracker:uuid:9caa68fe71d8431798d40086fe894160 -->
<!-- alpha-meta:{"uuid":"9caa68fe71d8431798d40086fe894160","simulatedOn":"October 6, 2026 at 23:54:29","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706329

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.092 | 0.044 | 0.387 | 5.4 | 0.148 | 1.00x1.00 | 637x646 | 579 | 222 |

<details><summary>Code</summary>

```python
f_ey = ts_fill(earnings_yield)
c_ni_skew = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_skew(ts_mean_exp(ts_fill(net_income), 126, 0.05), 8)), industry))))
r_ey_debt = at_signlog(ts_norm((ts_norm((ts_norm(f_ey, 42) + ts_fill(current_assets_to_total_assets_ratio)), 21) - ts_fill(total_debt)), 10))
c_ey_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_ey_debt), industry))))
r_ey_cg = at_signlog(ts_norm((f_ey - ts_fill(cash_generation_to_cash_requirements_ratio)), 10))
c_ey_cg = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_ey_cg), industry))))
alpha = cs_scale(cs_indneut(c_ni_skew - c_ey_debt + c_ey_cg, industry))
```

</details>

---

<!-- alpha-tracker:uuid:6a674ab6493e45d1a6b07b702ffecafd -->
<!-- alpha-meta:{"uuid":"6a674ab6493e45d1a6b07b702ffecafd","simulatedOn":"October 6, 2026 at 23:48:59","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706327

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.086 | 0.053 | 0.378 | 6.9 | 0.14 | 1.00x1.00 | 775x775 | 601 | 265 |

<details><summary>Code</summary>

```python
r_ff = (return_first_hour * return_last_hour)
r_cg_debt = at_signlog(ts_norm((ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt)), 10))
c_cg_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_cg_debt), industry))))
r_ni_z = (-1.0 * (at_signlog(ts_zscore(ts_fill(net_income), 15))))
c_ni_z = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_ni_z, 0.02, False))), industry))))
r_fh_mom = ts_mean_exp((return_first_hour * ts_mean_exp(r_ff, 42, 0.05)), 15, 0.13)
c_fh_mom = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_fh_mom), industry))))
alpha = cs_scale(cs_indneut((-1.0) * (c_cg_debt + c_ni_z + c_fh_mom), industry))
```

</details>

---

<!-- alpha-tracker:uuid:dff2b4ea1a7d427987b2677753901136 -->
<!-- alpha-meta:{"uuid":"dff2b4ea1a7d427987b2677753901136","simulatedOn":"October 6, 2026 at 23:48:38","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706325

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.096 | 0.069 | 0.326 | 9.5 | 0.168 | 1.00x1.00 | 779x770 | 698 | 313 |

<details><summary>Code</summary>

```python
r_ff = (return_first_hour * return_last_hour)
r_range = ((high - low) / at_zero2nan(close))
r_cg_debt = at_signlog(ts_norm((ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt)), 10))
c_cg_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_cg_debt), industry))))
r_fh_mom = ts_mean_exp((return_first_hour * ts_mean_exp(r_ff, 42, 0.05)), 15, 0.13)
c_fh_mom = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_fh_mom), industry))))
r_px = (ts_norm(close, 21) * (ts_norm(r_range, 3) + ts_max((r_range + ts_norm(volume, 63)), 250)))
c_px = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_px, 0.02, False))), industry))))
alpha = cs_scale(cs_indneut((-1.0) * (c_cg_debt + c_fh_mom + c_px), industry))
```

</details>

---

<!-- alpha-tracker:uuid:3ad968d68f764c53b24b6f188a99ad1f -->
<!-- alpha-meta:{"uuid":"3ad968d68f764c53b24b6f188a99ad1f","simulatedOn":"October 6, 2026 at 23:44:47","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706320

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.084 | 0.066 | 0.326 | 10 | 0.147 | 1.00x1.00 | 780x770 | 614 | 278 |

<details><summary>Code</summary>

```python
r_ff = (return_first_hour * return_last_hour)
r_fh3 = ts_mean_exp((return_first_hour * r_ff), 15, 0.13)
c_fh3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_fh3), industry))))
r_oig = at_signlog(at_signlog(ts_fill(operating_income_growth)))
c_oig = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_oig, 0.02, False))), industry))))
r_ir = ts_mean_exp(((information_ratio_first_hour * ts_mean_exp(r_ff, 5, 0.40)) * ts_mean_exp(r_ff, 42, 0.05)), 15, 0.13)
c_ir = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_ir), industry))))
alpha = cs_scale(cs_indneut((-1.0) * c_fh3 + c_oig + c_ir, industry))
```

</details>

---

<!-- alpha-tracker:uuid:66b108f409774e6aa970fdcb9d7e74ba -->
<!-- alpha-meta:{"uuid":"66b108f409774e6aa970fdcb9d7e74ba","simulatedOn":"October 6, 2026 at 23:44:43","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706319

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.08 | 0.043 | 0.127 | 8 | 0.223 | 1.00x1.00 | 589x577 | 531 | 198 |

<details><summary>Code</summary>

```python
f_debt = ts_fill(total_debt)
r_cg_debt = at_signlog(ts_norm((ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63) - f_debt), 10))
c_cg_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_cg_debt), industry))))
c_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(f_debt, 21), 42)), industry))))
r_oig = at_signlog(at_signlog(ts_fill(operating_income_growth)))
c_oig = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_oig, 0.02, False))), industry))))
alpha = cs_scale(cs_indneut((-1.0) * c_cg_debt - c_debt + c_oig, industry))
```

</details>

---

<!-- alpha-tracker:uuid:d6a31af110b1406abf6c662da037a033 -->
<!-- alpha-meta:{"uuid":"d6a31af110b1406abf6c662da037a033","simulatedOn":"October 6, 2026 at 23:44:38","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706318

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.096 | 0.057 | 0.161 | 5.3 | 0.238 | 1.00x1.00 | 373x372 | 388 | 180 |

<details><summary>Code</summary>

```python
f_cgr = ts_fill(cash_generation_to_cash_requirements_ratio)
c_cg = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(f_cgr, 21), 42), 42)), industry))))
r_cg_debt = ts_norm(at_signlog(ts_norm((ts_norm(f_cgr, 63) - ts_fill(total_debt)), 10)), 42)
c_cg_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_cg_debt), industry))))
r_oig_cg = (at_signlog(ts_fill(operating_income_growth)) / at_zero2nan(f_cgr))
c_oig_cg = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_oig_cg, 0.02, False))), industry))))
alpha = cs_scale(cs_indneut(c_cg - c_cg_debt - c_oig_cg, industry))
```

</details>

---

<!-- alpha-tracker:uuid:3a394629d8344f9588eec158595a47b2 -->
<!-- alpha-meta:{"uuid":"3a394629d8344f9588eec158595a47b2","simulatedOn":"October 6, 2026 at 23:48:15","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706315

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.088 | 0.049 | 0.198 | 4.4 | 0.198 | 1.00x1.00 | 496x471 | 482 | 213 |

<details><summary>Code</summary>

```python
r_nd = ts_norm(at_signlog(ts_norm((ts_fill(net_income) - ts_fill(total_debt)), 10)), 42)
c_nd = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_nd), industry))))
r_vol_inv = (at_signlog(std_dev_return_first_hour) / at_zero2nan(ts_fill(inventory_to_total_assets_ratio)))
c_vol_inv = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_vol_inv, 0.02, False))), industry))))
alpha = cs_scale(cs_indneut((-1.0) * (c_nd + c_vol_inv), industry))
```

</details>

---

<!-- alpha-tracker:uuid:ce58a114042f43b18e0147bc2e8e3613 -->
<!-- alpha-meta:{"uuid":"ce58a114042f43b18e0147bc2e8e3613","simulatedOn":"October 6, 2026 at 23:48:01","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706313

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.091 | 0.044 | 0.192 | 5.3 | 0.209 | 1.00x1.00 | 516x509 | 424 | 161 |

<details><summary>Code</summary>

```python
f_debt = ts_fill(total_debt)
r_nd = (ts_fill(net_income) - f_debt)
c_cg = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 42)), industry))))
c_nd = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(r_nd, 10)), industry))))
r_nd_long = ts_norm(at_signlog(ts_norm((ts_norm(ts_norm(r_nd, 42), 42) - f_debt), 10)), 42)
c_nd_long = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_nd_long), industry))))
alpha = cs_scale(cs_indneut(c_cg - c_nd - c_nd_long, industry))
```

</details>

---

<!-- alpha-tracker:uuid:88b551ce00cb4d5791b089473845e93b -->
<!-- alpha-meta:{"uuid":"88b551ce00cb4d5791b089473845e93b","simulatedOn":"October 6, 2026 at 23:47:57","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706310

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.07 | 0.036 | 0.189 | 7 | 0.162 | 1.00x1.00 | 613x621 | 588 | 266 |

<details><summary>Code</summary>

```python
r_cta = ts_norm(ts_norm(ts_fill(cash_to_total_assets_ratio), 21), 42)
c_cta = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_cta, 0.02, False))), industry))))
r_oig_cg = (at_signlog((at_signlog(ts_fill(operating_income_growth)) / at_zero2nan(ts_fill(cash_generation_to_cash_requirements_ratio)))) / at_zero2nan(ts_fill(inventory_to_total_assets_ratio)))
c_oig_cg = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_oig_cg, 0.02, False))), industry))))
c_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(total_debt), 21), 21), 10)), industry))))
alpha = cs_scale(cs_indneut(c_cta - c_oig_cg - c_debt, industry))
```

</details>

---

<!-- alpha-tracker:uuid:3faf6b7fcfb94c29b59377c8435e0ad0 -->
<!-- alpha-meta:{"uuid":"3faf6b7fcfb94c29b59377c8435e0ad0","simulatedOn":"October 6, 2026 at 23:44:25","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706307

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.086 | 0.05 | 0.198 | 7.4 | 0.194 | 1.00x1.00 | 606x626 | 559 | 229 |

<details><summary>Code</summary>

```python
f_ni = ts_fill(net_income)
r_ni_ta = ts_norm(at_signlog(ts_norm((f_ni - ts_fill(total_assets)), 10)), 42)
c_ni_ta = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_ni_ta), industry))))
r_ni_debt = at_signlog(ts_norm((ts_norm(ts_norm(at_signlog(ts_norm((f_ni - ts_fill(total_debt)), 10)), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct)), 10))
c_ni_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_ni_debt, 0.02, False))), industry))))
r_oig_inv = (ts_fill(operating_income_growth) / at_zero2nan(ts_fill(inventory_to_total_assets_ratio)))
c_oig_inv = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_oig_inv, 0.02, False))), industry))))
alpha = cs_scale(cs_indneut((-1.0) * c_ni_ta + c_ni_debt + c_oig_inv, industry))
```

</details>

---

<!-- alpha-tracker:uuid:80d25e7200c34aa8bd0b5c93494ef65c -->
<!-- alpha-meta:{"uuid":"80d25e7200c34aa8bd0b5c93494ef65c","simulatedOn":"October 6, 2026 at 23:47:44","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706301

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.087 | 0.066 | 0.216 | 11.2 | 0.186 | 0.93x0.93 | 348x332 | 265 | 125 |

<details><summary>Code</summary>

```python
f_invta = ts_fill(inventory_to_total_assets_ratio)
r_inv = at_signlog(ts_norm((ts_norm(ts_norm(ts_mean_exp((-1.0 * (ts_fill(inventories))), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct)), 10))
c_inv = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_inv, 0.02, False))), industry))))
r_ebit_g = (ts_fill(ebit_year_over_year_growth) / at_zero2nan(f_invta))
c_ebit_g = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_ebit_g, 0.02, False))), industry))))
r_opex = (at_signlog(days_until_next_monthly_options_expiration) / at_zero2nan(f_invta))
c_opex = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_opex, 0.02, False))), industry))))
alpha = cs_scale(cs_indneut(c_inv + c_ebit_g - c_opex, industry))
```

</details>

---

<!-- alpha-tracker:uuid:26cc6ff2588f461887f5885648ca5f17 -->
<!-- alpha-meta:{"uuid":"26cc6ff2588f461887f5885648ca5f17","simulatedOn":"October 6, 2026 at 23:43:56","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706299

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.105 | 0.068 | 0.35 | 4.9 | 0.178 | 1.00x1.00 | 625x627 | 450 | 168 |

<details><summary>Code</summary>

```python
f_ni = ts_fill(net_income)
c_mom_roa = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank((ret20 * ts_fill(return_on_assets))), industry))))
r_ni_debt = at_signlog(ts_norm(ts_norm((f_ni - ts_fill(total_debt)), 10), 10))
c_ni_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_ni_debt), industry))))
r_ni_cash = at_signlog(ts_norm((ts_norm(ts_norm(ts_mean_exp(f_ni, 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct)), 10))
c_ni_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_ni_cash, 0.02, False))), industry))))
alpha = cs_scale(cs_indneut((-1.0) * c_mom_roa - c_ni_debt + c_ni_cash, industry))
```

</details>

---

<!-- alpha-tracker:uuid:afdff7c0b2c34541bab67779589032a0 -->
<!-- alpha-meta:{"uuid":"afdff7c0b2c34541bab67779589032a0","simulatedOn":"October 6, 2026 at 23:47:41","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706296

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.085 | 0.057 | 0.247 | 5.5 | 0.17 | 1.00x1.00 | 404x404 | 437 | 188 |

<details><summary>Code</summary>

```python
c_mom_cf = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank((ret20 * ts_fill(cash_flow_to_total_liabilities))), industry))))
r_cg_debt = ts_norm(at_signlog(ts_norm((ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt)), 10)), 42)
c_cg_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_cg_debt), industry))))
alpha = cs_scale(cs_indneut((-1.0) * (c_mom_cf + c_cg_debt), industry))
```

</details>

---

<!-- alpha-tracker:uuid:ffb98f20b46b4066a59f1102ff612198 -->
<!-- alpha-meta:{"uuid":"ffb98f20b46b4066a59f1102ff612198","simulatedOn":"October 6, 2026 at 23:47:26","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706294

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.076 | 0.04 | 0.217 | 6.8 | 0.164 | 1.00x1.00 | 622x639 | 476 | 235 |

<details><summary>Code</summary>

```python
f_debt = ts_fill(total_debt)
c_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_fill(balance_sheet_cash_near_cash_items), 42)), industry))))
r_dmc = ts_norm(at_signlog(ts_norm((ts_norm(ts_fill(debt_to_market_cap), 63) - f_debt), 10)), 42)
c_dmc = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_dmc), industry))))
c_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(f_debt, 21), 21), 10)), industry))))
alpha = cs_scale(cs_indneut(c_cash - c_dmc - c_debt, industry))
```

</details>

---

<!-- alpha-tracker:uuid:850e5f3d6a484dc78e8495a3e3f2353a -->
<!-- alpha-meta:{"uuid":"850e5f3d6a484dc78e8495a3e3f2353a","simulatedOn":"October 6, 2026 at 23:47:08","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706293

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.107 | 0.056 | 0.197 | 6.7 | 0.242 | 1.00x1.00 | 582x574 | 504 | 218 |

<details><summary>Code</summary>

```python
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
r_lev = ts_norm((ts_norm(ts_fill(asset_to_equity_ratio), 126) - f_cicap), 10)
c_lev = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_lev), industry))))
r_inv = ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp((-1.0 * (ts_fill(inventories))), 21, 0.10), 42), 126) - f_cicap), 10), 8)
c_inv = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_inv), industry))))
r_eq = ((ts_fill(total_shareholders_equity) - ts_fill(return_on_equity)) * ts_fill(normalized_roe))
r_eq_cash = at_signlog(ts_norm((ts_norm(ts_delay(ts_mean_exp(r_eq, 21, 0.10), 42), 126) - f_cicap), 10))
c_eq_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_eq_cash), industry))))
c_ebitda_g = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_rank(ts_fill(ebitda_growth_pct), 250), 42)), industry))))
alpha = cs_scale(cs_indneut(c_lev + c_inv + c_eq_cash + c_ebitda_g, industry))
```

</details>

---

<!-- alpha-tracker:uuid:7209e50955e14f9ba1ecf9b467210ebe -->
<!-- alpha-meta:{"uuid":"7209e50955e14f9ba1ecf9b467210ebe","simulatedOn":"October 6, 2026 at 23:43:38","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706291

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.089 | 0.047 | 0.29 | 10.3 | 0.165 | 1.00x1.00 | 483x462 | 335 | 144 |

<details><summary>Code</summary>

```python
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
r_debt_cash = ts_norm((ts_norm(ts_norm((ts_norm(ts_fill(total_debt), 126) - f_cicap), 21), 42) - f_cicap), 10)
c_debt_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_debt_cash), industry))))
r_lev_cash = ts_norm(ts_norm((ts_norm(ts_mean(ts_norm((ts_norm(ts_fill(asset_to_equity_ratio), 126) - f_cicap), 10), 42), 126) - f_cicap), 10), 8)
c_lev_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_lev_cash), industry))))
alpha = cs_scale(cs_indneut(c_debt_cash + c_lev_cash, industry))
```

</details>

---

<!-- alpha-tracker:uuid:6a49d0e068bd41ca811577bbd111739a -->
<!-- alpha-meta:{"uuid":"6a49d0e068bd41ca811577bbd111739a","simulatedOn":"October 6, 2026 at 23:43:38","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706289

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.079 | 0.049 | 0.325 | 12.2 | 0.138 | 0.92x0.92 | 501x461 | 277 | 104 |

<details><summary>Code</summary>

```python
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
r_debt = ts_norm((ts_norm(ts_norm(ts_fill(total_debt), 10), 126) - f_cicap), 10)
c_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_debt), industry))))
r_tie = ts_norm((ts_norm(ts_norm((ts_rank(ts_mean_exp(ts_fill(times_interest_earned_ratio), 3, 0.50), 250) - f_cicap), 10), 126) - f_cicap), 10)
c_tie = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_tie), industry))))
r_lev_chg = ts_norm((ts_diff(ts_norm((ts_norm(ts_fill(asset_to_equity_ratio), 126) - f_cicap), 10), 1) - f_cicap), 10)
c_lev_chg = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_lev_chg), industry))))
alpha = cs_scale(cs_indneut(c_debt + c_tie + c_lev_chg, industry))
```

</details>

---

<!-- alpha-tracker:uuid:ea6f7eed3c564f21aef70ad0cbcd2d36 -->
<!-- alpha-meta:{"uuid":"ea6f7eed3c564f21aef70ad0cbcd2d36","simulatedOn":"October 6, 2026 at 23:43:33","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706287

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.094 | 0.055 | 0.263 | 6.8 | 0.182 | 0.99x0.99 | 503x476 | 295 | 104 |

<details><summary>Code</summary>

```python
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
r_liq_sum = ts_sum((ts_fill(cash_ratio) + ts_fill(income_tax_expenses)), 250)
r_liq = ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(r_liq_sum, 21, 0.10), 42), 126) - f_cicap), 10), 8)
c_liq = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_liq, 0.02, False))), industry))))
r_cg_cash = ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_generation_to_cash_requirements_ratio), 21, 0.10), 42), 126) - f_cicap), 10)
c_cg_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_cg_cash), industry))))
alpha = cs_scale(cs_indneut(c_liq + c_cg_cash, industry))
```

</details>

---

<!-- alpha-tracker:uuid:1790999afd9e4ce6a4f73fdb28e29d1f -->
<!-- alpha-meta:{"uuid":"1790999afd9e4ce6a4f73fdb28e29d1f","simulatedOn":"October 6, 2026 at 23:43:26","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706285

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.116 | 0.069 | 0.187 | 3.9 | 0.268 | 1.00x1.00 | 509x506 | 578 | 248 |

<details><summary>Code</summary>

```python
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
c_mom_cf = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank((ret20 * ts_fill(cash_flow_to_total_liabilities))), industry))))
r_lev = ts_norm((ts_norm(ts_fill(asset_to_equity_ratio), 126) - f_cicap), 10)
c_lev = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_lev), industry))))
r_oig_inv = (at_signlog(at_signlog(ts_fill(operating_income_growth))) / at_zero2nan(ts_fill(inventory_to_total_assets_ratio)))
c_oig_inv = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_oig_inv, 0.02, False))), industry))))
alpha = cs_scale(cs_indneut(-c_mom_cf + c_lev + c_oig_inv, industry))
```

</details>

---

<!-- alpha-tracker:uuid:f60136891cbd48aaab3b3667266c5b29 -->
<!-- alpha-meta:{"uuid":"f60136891cbd48aaab3b3667266c5b29","simulatedOn":"October 6, 2026 at 23:46:45","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706282

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.219 | 0.133 | 0.213 | 3.7 | 0.474 | 1.00x1.00 | 776x773 | 1002 | 439 |

<details><summary>Code</summary>

```python
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
f_debt = ts_fill(total_debt)
r_ff = (return_first_hour * return_last_hour)
c_shs = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_std(ts_fill(shsout), 126)), industry))))
r_debt_cash = ts_norm((ts_norm(ts_norm((ts_norm(f_debt, 126) - f_cicap), 21), 42) - f_cicap), 10)
s_debt_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_debt_cash), industry))))
r_lev_cash = ts_norm(ts_norm((ts_norm(ts_mean(ts_norm((ts_norm(f_debt, 126) - f_cicap), 10), 42), 126) - f_cicap), 10), 8)
s_lev_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_lev_cash), industry))))
c_balance = at_nan2zero(cs_zscore(cs_scale(cs_indneut(s_debt_cash + s_lev_cash, industry))))
r_fh3 = ts_mean_exp((return_first_hour * r_ff), 15, 0.13)
s_fh3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_fh3), industry))))
r_oig = at_signlog(at_signlog(ts_fill(operating_income_growth)))
s_oig = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_oig, 0.02, False))), industry))))
r_ir = ts_mean_exp(((information_ratio_first_hour * ts_mean_exp(r_ff, 5, 0.40)) * ts_mean_exp(r_ff, 42, 0.05)), 15, 0.13)
s_ir = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_ir), industry))))
c_intra = at_nan2zero(cs_zscore(cs_scale(cs_indneut((-1.0) * s_fh3 + s_oig + s_ir, industry))))
r_fh_lh = (((return_first_hour + vwap_last_hour) - at_signsqrt(return_last_hour)) + ts_zscore(ts_diff(volume_first_hour, 1), 42))
c_fh_lh = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_fh_lh, 0.02, False))), industry))))
alpha = cs_scale(cs_indneut(c_shs + c_balance + c_intra + (-c_fh_lh), industry))
```

</details>

---

<!-- alpha-tracker:uuid:b61aea3c8794468fbd74309278bdb61e -->
<!-- alpha-meta:{"uuid":"b61aea3c8794468fbd74309278bdb61e","simulatedOn":"October 6, 2026 at 23:46:38","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706279

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.206 | 0.132 | 0.234 | 3.9 | 0.426 | 1.00x1.00 | 776x773 | 1885 | 800 |

<details><summary>Code</summary>

```python
r_ff = (return_first_hour * return_last_hour)
c_shs = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_std(ts_fill(shsout), 126)), industry))))
r_fh3 = ts_mean_exp((return_first_hour * r_ff), 15, 0.13)
s_fh3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_fh3), industry))))
r_oig = at_signlog(at_signlog(ts_fill(operating_income_growth)))
s_oig = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_oig, 0.02, False))), industry))))
r_ir = ts_mean_exp(((information_ratio_first_hour * ts_mean_exp(r_ff, 5, 0.40)) * ts_mean_exp(r_ff, 42, 0.05)), 15, 0.13)
s_ir = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_ir), industry))))
c_intra = at_nan2zero(cs_zscore(cs_scale(cs_indneut((-1.0) * s_fh3 + s_oig + s_ir, industry))))
r_px = (ts_norm(close, 21) + (ts_norm(((high - low) / at_zero2nan(close)), 5) + ts_std(ts_norm(volume, 63), 250)))
c_px = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_px, 0.02, False))), industry))))
r_fh_lh = (((return_first_hour + close) - at_signsqrt(return_last_hour)) + ts_zscore(ts_diff(volume, 1), 42))
c_fh_lh = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_fh_lh, 0.02, False))), industry))))
alpha = cs_scale(cs_indneut(ts_mean(c_shs + c_intra + (-c_px) + (-c_fh_lh), 3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:590b168cd3794323a9077fb7075f2a90 -->
<!-- alpha-meta:{"uuid":"590b168cd3794323a9077fb7075f2a90","simulatedOn":"October 6, 2026 at 23:46:04","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706274

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.107 | 0.073 | 0.342 | 6.8 | 0.184 | 1.00x1.00 | 778x771 | 650 | 280 |

<details><summary>Code</summary>

```python
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
f_debt = ts_fill(total_debt)
r_ff = (return_first_hour * return_last_hour)
r_debt_cash = ts_norm((ts_norm(ts_norm((ts_norm(f_debt, 126) - f_cicap), 21), 42) - f_cicap), 10)
s_debt_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_debt_cash), industry))))
r_lev_cash = ts_norm(ts_norm((ts_norm(ts_mean(ts_norm((ts_norm(ts_fill(asset_to_equity_ratio), 126) - f_cicap), 10), 42), 126) - f_cicap), 10), 8)
s_lev_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_lev_cash), industry))))
c_balance = at_nan2zero(cs_zscore(cs_scale(cs_indneut(s_debt_cash + s_lev_cash, industry))))
r_fh3 = ts_mean_exp((return_first_hour * r_ff), 15, 0.13)
s_fh3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_fh3), industry))))
r_oig = at_signlog(at_signlog(ts_fill(operating_income_growth)))
s_oig = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_oig, 0.02, False))), industry))))
r_ir = ts_mean_exp(((information_ratio_first_hour * ts_mean_exp(r_ff, 5, 0.40)) * ts_mean_exp(r_ff, 42, 0.05)), 15, 0.13)
s_ir = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_ir), industry))))
c_intra = at_nan2zero(cs_zscore(cs_scale(cs_indneut((-1.0) * s_fh3 + s_oig + s_ir, industry))))
alpha = cs_scale(cs_indneut(c_balance + c_intra, industry))
```

</details>

---

<!-- alpha-tracker:uuid:5614d2c2d9744628985a391a6aeb1e65 -->
<!-- alpha-meta:{"uuid":"5614d2c2d9744628985a391a6aeb1e65","simulatedOn":"October 6, 2026 at 23:45:56","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706272

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.128 | 0.08 | 0.284 | 7.6 | 0.241 | 1.00x1.00 | 778x771 | 1194 | 490 |

<details><summary>Code</summary>

```python
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
r_ff = (return_first_hour * return_last_hour)
r_ret1 = ((close / at_zero2nan(ts_delay(close, 1))) - 1.0)
r_range = ((high - low) / at_zero2nan(close))
r_lev = ts_norm((ts_norm(ts_fill(asset_to_equity_ratio), 250) - f_cicap), 10)
c_lev = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_lev), industry))))
r_fh3 = ts_mean_exp((return_first_hour * r_ff), 15, 0.13)
s_fh3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_fh3), industry))))
r_oig = at_signlog(at_signlog(ts_fill(operating_income_growth)))
s_oig = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_oig, 0.02, False))), industry))))
r_ir = ts_mean_exp(((information_ratio_first_hour * ts_mean_exp(r_ff, 5, 0.40)) * ts_mean_exp(r_ff, 42, 0.05)), 15, 0.13)
s_ir = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_ir), industry))))
c_intra = at_nan2zero(cs_zscore(cs_scale(cs_indneut((-1.0) * s_fh3 + s_oig + s_ir, industry))))
r_liq_sum = ts_sum(f_cicap, 250)
r_liq = ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(r_liq_sum, 21, 0.10), 42), 126) - f_cicap), 10), 5)
c_liq = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_liq, 0.02, False))), industry))))
r_px = (ts_norm(close, 21) + (ts_norm(r_range, 3) + ts_max((ts_norm(r_range, 5) + ts_max(r_ret1, 250)), 250)))
c_px = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_px, 0.02, False))), industry))))
alpha = cs_scale(cs_indneut(ts_mean(c_lev + c_intra + c_liq + (-c_px), 3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:e93147443cb6457b957198ddca21d098 -->
<!-- alpha-meta:{"uuid":"e93147443cb6457b957198ddca21d098","simulatedOn":"October 6, 2026 at 23:45:34","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706270

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.1 | 0.055 | 0.384 | 5.9 | 0.162 | 1.00x1.00 | 777x772 | 990 | 420 |

<details><summary>Code</summary>

```python
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
f_cgr = ts_fill(cash_generation_to_cash_requirements_ratio)
f_debt = ts_fill(total_debt)
r_ff = (return_first_hour * return_last_hour)
r_skew = at_signlog(ts_mean_exp((skew_return_last_hour + skew_return_first_hour), 5, 0.40))
c_skew = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_skew, 0.02, False))), industry))))
r_cg_debt = at_signlog(ts_norm((ts_norm(f_cgr, 63) - f_debt), 10))
s_cg_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_cg_debt), industry))))
r_fh_mom = ts_mean_exp((return_first_hour * ts_mean_exp(r_ff, 42, 0.05)), 15, 0.13)
s_fh_mom = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_fh_mom), industry))))
c_neg = at_nan2zero(cs_zscore(cs_scale(cs_indneut((-1.0) * (s_cg_debt + s_fh_mom), industry))))
r_liq_sum = ts_sum(ts_fill(income_tax_expenses), 250)
r_liq = ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(r_liq_sum, 21, 0.10), 42), 126) - f_cicap), 10), 5)
c_liq = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_liq, 0.02, False))), industry))))
r_gna = ts_norm((ts_norm(ts_norm((ts_rank(ts_mean_exp(ts_fill(general_and_admin_expense), 3, 0.50), 250) - f_cicap), 10), 126) - f_cicap), 10)
c_gna = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_gna), industry))))
alpha = cs_scale(cs_indneut(ts_mean(c_skew + c_neg + c_liq + c_gna, 3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:6a1b5c0da13448d18beafeca0bbab1d3 -->
<!-- alpha-meta:{"uuid":"6a1b5c0da13448d18beafeca0bbab1d3","simulatedOn":"October 6, 2026 at 23:43:21","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706269

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.101 | 0.071 | 0.434 | 6.6 | 0.154 | 1.00x1.00 | 775x773 | 1234 | 521 |

<details><summary>Code</summary>

```python
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
f_cgr = ts_fill(cash_generation_to_cash_requirements_ratio)
f_debt = ts_fill(total_debt)
f_invta = ts_fill(inventory_to_total_assets_ratio)
r_ret20 = ((close / at_zero2nan(ts_delay(close, 20))) - 1.0)
r_oig_inv = (at_signlog(ts_fill(operating_income_growth)) / at_zero2nan(f_invta))
s_oig_inv = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_oig_inv, 0.02, False))), industry))))
r_cg_debt = ts_norm(at_signlog(ts_norm((ts_norm(f_cgr, 63) - f_debt), 10)), 42)
s_cg_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_cg_debt), industry))))
c_growth = at_nan2zero(cs_zscore(cs_scale(cs_indneut(s_oig_inv - s_cg_debt, industry))))
r_debt_cash = ts_norm((ts_norm(ts_norm((ts_norm(f_debt, 126) - f_cicap), 21), 42) - f_cicap), 10)
s_debt_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_debt_cash), industry))))
r_lev_cash = ts_norm(ts_norm((ts_norm(ts_mean(ts_norm((ts_norm(f_debt, 126) - f_cicap), 10), 42), 126) - f_cicap), 10), 8)
s_lev_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_lev_cash), industry))))
c_balance = at_nan2zero(cs_zscore(cs_scale(cs_indneut(s_debt_cash + s_lev_cash, industry))))
r_oc_skew = ts_skew((close - open) / at_zero2nan(open), 8)
c_oc_skew = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_oc_skew, 0.02, False))), industry))))
r_px = (ts_norm(close, 21) * (ts_norm(((high - low) / at_zero2nan(close)), 3) + ts_max(ts_mean(r_ret20, 10), 250)))
c_px = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_px, 0.02, False))), industry))))
alpha = cs_scale(cs_indneut(ts_mean(c_growth + c_balance + c_oc_skew + (-c_px), 3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:1cac66433549495d8ec48670a4749271 -->
<!-- alpha-meta:{"uuid":"1cac66433549495d8ec48670a4749271","simulatedOn":"October 6, 2026 at 23:44:08","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706256

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.114 | 0.073 | 0.285 | 6.3 | 0.214 | 1.00x1.00 | 778x772 | 942 | 377 |

<details><summary>Code</summary>

```python
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
f_cgr = ts_fill(cash_generation_to_cash_requirements_ratio)
r_ff = (return_first_hour * return_last_hour)
r_fh3 = ts_mean_exp((return_first_hour * r_ff), 15, 0.13)
s_fh3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_fh3), industry))))
r_oig = at_signlog(at_signlog(ts_fill(operating_income_growth)))
s_oig = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_oig, 0.02, False))), industry))))
r_ir = ts_mean_exp(((information_ratio_first_hour * ts_mean_exp(r_ff, 5, 0.40)) * ts_mean_exp(r_ff, 42, 0.05)), 15, 0.13)
s_ir = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_ir), industry))))
c_intra = at_nan2zero(cs_zscore(cs_scale(cs_indneut((-1.0) * s_fh3 + s_oig + s_ir, industry))))
r_cta = ts_norm(ts_norm(ts_norm(ts_fill(cash_to_total_assets_ratio), 5), 10), 8)
c_cta = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_cta, 0.02, False))), industry))))
c_mom_cg = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank((ret20 * f_cgr)), industry))))
r_lev_chg = ts_norm((ts_diff(ts_norm((ts_norm(ts_fill(asset_to_equity_ratio), 126) - f_cicap), 10), 1) - f_cicap), 10)
c_lev_chg = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_lev_chg), industry))))
alpha = cs_scale(cs_indneut(ts_mean(c_intra + c_cta + c_mom_cg + c_lev_chg, 3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:1e2c1551f87f4e54adc8962c67f42bbb -->
<!-- alpha-meta:{"uuid":"1e2c1551f87f4e54adc8962c67f42bbb","simulatedOn":"October 6, 2026 at 23:42:49","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706209

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.103 | 0.068 | 0.27 | 4.5 | 0.198 | 1.00x1.00 | 793x757 | 1251 | 518 |

<details><summary>Code</summary>

```python
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
f_cgr = ts_fill(cash_generation_to_cash_requirements_ratio)
r_ff = (return_first_hour * return_last_hour)
r_ret20 = ((close / at_zero2nan(ts_delay(close, 20))) - 1.0)
r_range = ((high - low) / at_zero2nan(close))
r_liq_sum = ts_sum(f_cgr, 250)
r_liq = ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(r_liq_sum, 21, 0.10), 42), 126) - f_cicap), 10), 8)
s_liq = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_liq, 0.02, False))), industry))))
r_cg_cash = ts_norm((ts_norm(ts_mean(ts_mean_exp(f_cgr, 21, 0.10), 42), 126) - f_cicap), 10)
s_cg_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_cg_cash), industry))))
c_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(s_liq + s_cg_cash, industry))))
r_fh_corr = ts_mean_exp((ts_mean_exp((return_first_hour * ts_mean_exp(r_ff, 3, 0.50)), 5, 0.40) * ts_corr_binary(return_last_hour, at_signlog(skew_return_first_hour), 8)), 15, 0.13)
c_fh_corr = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_fh_corr, 0.02, False))), industry))))
c_mom_cg = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank((r_ret20 * f_cgr)), industry))))
r_rng_vol = (ts_norm(r_range, 3) + (ts_norm(r_range, 3) * ts_max(ts_norm(volume, 63), 250)))
c_rng_vol = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_rng_vol, 0.02, False))), industry))))
alpha = cs_scale(cs_indneut(ts_mean(c_cash + c_fh_corr + c_mom_cg + (-c_rng_vol), 3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:987b8efd8d934610966349c996d8f52f -->
<!-- alpha-meta:{"uuid":"987b8efd8d934610966349c996d8f52f","simulatedOn":"October 6, 2026 at 23:41:22","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706206

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.097 | 0.053 | 0.199 | 6.6 | 0.218 | 1.00x1.00 | 776x774 | 1373 | 613 |

<details><summary>Code</summary>

```python
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
f_ta = ts_fill(total_assets)
f_tl = ts_fill(total_liabilities)
f_debt = ts_fill(total_debt)
f_ni = ts_fill(net_income)
f_cfo = ts_fill(cash_from_operations)
r_ff = (return_first_hour * return_last_hour)
r_ate = (f_ta / at_zero2nan(f_ta - f_tl))
r_lev = ts_norm((ts_norm(r_ate, 250) - f_cicap), 10)
c_lev = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_lev), industry))))
r_cf_debt = at_signlog(ts_norm((ts_norm(f_cfo, 63) - f_debt), 10))
s_cf_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_cf_debt), industry))))
r_ni_z = (-1.0 * (at_signlog(ts_zscore(f_ni, 15))))
s_ni_z = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_ni_z, 0.02, False))), industry))))
r_fh_mom = ts_mean_exp((return_first_hour * ts_mean_exp(r_ff, 42, 0.05)), 15, 0.13)
s_fh_mom = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_fh_mom), industry))))
c_neg = at_nan2zero(cs_zscore(cs_scale(cs_indneut((-1.0) * (s_cf_debt + s_ni_z + s_fh_mom), industry))))
r_accr = (-ts_delay((f_ni - f_cfo) / at_zero2nan(f_ta), 5))
s_accr = at_nan2zero(cs_zscore(cs_winsor(r_accr, 0.02, False)))
r_noa = (-ts_delay(((f_ta - ts_fill(cash_and_short_term_investments)) - (f_tl - at_nan2zero(f_debt))) / at_zero2nan(ts_delay(f_ta, 250)), 5))
s_noa = at_nan2zero(cs_zscore(cs_winsor(r_noa, 0.02, False)))
c_quality = at_nan2zero(cs_zscore(cs_scale(cs_indneut(s_accr + s_noa, industry))))
alpha = cs_scale(cs_indneut(ts_mean(c_lev + c_neg + c_quality, 3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:afe1630aeced4296aa5a88e601401945 -->
<!-- alpha-meta:{"uuid":"afe1630aeced4296aa5a88e601401945","simulatedOn":"October 6, 2026 at 23:39:28","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706203

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.09 | 0.073 | 0.284 | 7.9 | 0.169 | 1.00x1.00 | 781x768 | 872 | 352 |

<details><summary>Code</summary>

```python
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
f_cgr = ts_fill(cash_generation_to_cash_requirements_ratio)
f_debt = ts_fill(total_debt)
f_ni = ts_fill(net_income)
r_ff = (return_first_hour * return_last_hour)
r_cg_debt = at_signlog(ts_norm((ts_norm(f_cgr, 63) - f_debt), 10))
s_cg_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_cg_debt), industry))))
r_fh_mom = ts_mean_exp((return_first_hour * ts_mean_exp(r_ff, 42, 0.05)), 15, 0.13)
s_fh_mom = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_fh_mom), industry))))
c_neg = at_nan2zero(cs_zscore(cs_scale(cs_indneut((-1.0) * (s_cg_debt + s_fh_mom), industry))))
r_liq_sum = ts_sum((ts_fill(cash_ratio) + ts_fill(income_tax_expenses)), 250)
r_liq = ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(r_liq_sum, 21, 0.10), 42), 126) - f_cicap), 10), 5)
c_liq = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_liq, 0.02, False))), industry))))
r_ni_debt = at_signlog(ts_norm(ts_norm((f_ni - f_debt), 10), 10))
c_ni_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_ni_debt), industry))))
r_fh_ff = ts_mean_exp((ts_mean_exp((return_first_hour * ts_mean_exp(r_ff, 21, 0.10)), 5, 0.40) * r_ff), 15, 0.13)
c_fh_ff = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_fh_ff, 0.02, False))), industry))))
alpha = cs_scale(cs_indneut(ts_mean(c_neg + c_liq + (-c_ni_debt) + c_fh_ff, 3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:3a66ece59ad74a0c8a241ff00a1e03ad -->
<!-- alpha-meta:{"uuid":"3a66ece59ad74a0c8a241ff00a1e03ad","simulatedOn":"October 6, 2026 at 23:38:35","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706186

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.118 | 0.073 | 0.237 | 4.3 | 0.243 | 1.00x1.00 | 560x541 | 653 | 256 |

<details><summary>Code</summary>

```python
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
f_invta = ts_fill(inventory_to_total_assets_ratio)
f_cgr = ts_fill(cash_generation_to_cash_requirements_ratio)
f_ni = ts_fill(net_income)
f_debt = ts_fill(total_debt)
r_liq_sum = ts_sum((ts_fill(cash_ratio) + ts_fill(income_tax_expenses)), 250)
r_liq = ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(r_liq_sum, 21, 0.10), 8), 126) - f_cicap), 10), 8)
c_liq = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_liq, 0.02, False))), industry))))
r_nig = (at_signlog(ts_fill(net_income_growth_pct)) / at_zero2nan(f_invta))
c_nig = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_nig, 0.02, False))), industry))))
c_mom_cg = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank((ret20 * f_cgr)), industry))))
r_ni_debt = ts_norm((f_ni - f_debt), 10)
c_ni_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_ni_debt, 0.02, False))), industry))))
alpha = cs_scale(cs_indneut(ts_mean(c_liq + c_nig + c_mom_cg + (-c_ni_debt), 3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:685fb40a4a3741478c6c3ed733166562 -->
<!-- alpha-meta:{"uuid":"685fb40a4a3741478c6c3ed733166562","simulatedOn":"October 6, 2026 at 23:35:09","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 706091

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.128 | 0.082 | 0.377 | 5.1 | 0.209 | 1.00x1.00 | 779x770 | 564 | 228 |

<details><summary>Code</summary>

```python
f_cicap = ts_fill(cash_and_investments_to_current_assets_pct)
f_ate = ts_fill(asset_to_equity_ratio)
f_cgr = ts_fill(cash_generation_to_cash_requirements_ratio)
f_debt = ts_fill(total_debt)
r_ff = (return_first_hour * return_last_hour)
r_lev = ts_norm((ts_norm(f_ate, 250) - f_cicap), 10)
c_lev = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_lev), industry))))
r_cg_debt = at_signlog(ts_norm((ts_norm(f_cgr, 63) - f_debt), 10))
s_cg_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_cg_debt), industry))))
r_fh_mom = ts_mean_exp((return_first_hour * ts_mean_exp(r_ff, 42, 0.05)), 15, 0.13)
s_fh_mom = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(r_fh_mom), industry))))
c_neg = at_nan2zero(cs_zscore(cs_scale(cs_indneut((-1.0) * (s_cg_debt + s_fh_mom), industry))))
r_skew_mix = at_signlog((skew_return_first_hour + std_dev_return_last_hour))
r_fh_corr = ts_mean_exp((ts_mean_exp((return_first_hour * ts_mean_exp(r_ff, 3, 0.50)), 5, 0.40) * ts_corr_binary(return_last_hour, r_skew_mix, 8)), 15, 0.13)
c_fh_corr = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_fh_corr, 0.02, False))), industry))))
r_liq_sum = ts_sum(ts_fill(income_tax_expenses), 250)
r_liq = ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(r_liq_sum, 21, 0.10), 42), 126) - f_cicap), 10), 5)
c_liq = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(r_liq, 0.02, False))), industry))))
alpha = cs_scale(cs_indneut(c_lev + c_neg + c_fh_corr + c_liq, industry))
```

</details>

---

<!-- alpha-tracker:uuid:6ff70c0edc8044859ceb22ab2445ee89 -->
<!-- alpha-meta:{"uuid":"6ff70c0edc8044859ceb22ab2445ee89","simulatedOn":"October 6, 2026 at 23:42:18","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 700911

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.094 | 0.069 | 0.391 | 7.7 | 0.151 | 1.00x1.00 | 773x777 | 857 | 360 |

<details><summary>Code</summary>

```python
shares_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_std(ts_fill(shsout), 126)), industry))))


cash_debt_mix = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * (at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-1.0 * at_signlog(ts_zscore(ts_fill(net_income), 15)), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))), industry))))


earnings_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_fill(operating_income)) / at_zero2nan(ts_fill(trailing_12_month_diluted_eps)), 0.02, False))), industry))))


debt_intraday = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(total_debt), 21), 8), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 3, 0.50), 15, 0.13) * (return_first_hour * return_last_hour), 15, 0.13), 0.02, False))), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(total_debt), 42), 42)), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * cs_rank(volume / at_zero2nan(ts_fill(shsout))), industry)))), industry))))


alpha = cs_scale(cs_indneut(shares_signal + cash_debt_mix + earnings_signal + debt_intraday, industry))
```

</details>

---

<!-- alpha-tracker:uuid:6db1de24b45b49c6a1bb2edb9ea77618 -->
<!-- alpha-meta:{"uuid":"6db1de24b45b49c6a1bb2edb9ea77618","simulatedOn":"October 6, 2026 at 22:53:06","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"market","region":"us","universe":null}} -->
## Alpha 700884

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.092 | 0.058 | 0.12 | 7.2 | 0.265 | 1.00x1.00 | 572x576 | 993 | 476 |

<details><summary>Code</summary>

```python
# Leg 1: Cash Flow Yield (Operating Cash Flow to Market Cap)
leg1 = cs_scale(cs_indneut(cs_rank(ts_zscore(at_nan2zero(ts_fill(trailing_12_months_cash_from_operations) / at_zero2nan(mktcap)), 60)), industry))


# Leg 2: Sloan Balance Sheet Accrual Reversal (Low accruals = high earnings quality)
accruals = (ts_fill(net_income) - ts_fill(cash_from_operations)) / at_zero2nan(ts_fill(total_assets))
leg2 = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-ts_delay(accruals, 5), 0.02, False))), industry))


# Leg 3: Interest Coverage Safety
leg3 = cs_scale(cs_indneut(cs_rank(ts_norm(ts_fill(times_interest_earned_ratio), 100)), industry))


# Leg 4: Gross Profitability (Gross Profit / Total Assets)
leg4 = cs_scale(cs_indneut(cs_rank(ts_norm(ts_fill(gross_profit) / at_zero2nan(ts_fill(total_assets)), 100)), industry))


# Combined Z-score sum & outer industry neutralization
combined = at_nan2zero(cs_zscore(leg1)) + at_nan2zero(cs_zscore(leg2)) + at_nan2zero(cs_zscore(leg3)) + at_nan2zero(cs_zscore(leg4))
alpha = cs_scale(cs_indneut(combined, industry))
```

</details>

---

<!-- alpha-tracker:uuid:307f4feeb08142249601ef9ee0a4934a -->
<!-- alpha-meta:{"uuid":"307f4feeb08142249601ef9ee0a4934a","simulatedOn":"October 6, 2026 at 22:33:54","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"subindustry","region":"us","universe":null}} -->
## Alpha 700882

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.09 | 0.04 | 1.384 | 3.9 | 0.077 | 1.00x1.00 | 741x741 | 317 | 134 |

<details><summary>Code</summary>

```python
# Midpoint of the last hour range
last_hour_mid = (high_price_last_hour + low_price_last_hour) / 2.0


# Normalized VWAP deviation from range midpoint
vwap_mid_dislocation = (vwap_last_hour - last_hour_mid) / at_zero2nan(high_price_last_hour - low_price_last_hour)


# Fade execution aggression (short overbought execution bias, long oversold)
raw_signal = -at_nan2zero(vwap_mid_dislocation)


# Winsorize, subindustry-neutralize, and z-score scale
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(raw_signal, 0.02, False))), subindustry))
```

</details>

---

<!-- alpha-tracker:uuid:25604ed60d3e49c3a2d4bf0829d0f8db -->
<!-- alpha-meta:{"uuid":"25604ed60d3e49c3a2d4bf0829d0f8db","simulatedOn":"October 6, 2026 at 22:26:47","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 700881

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.082 | 0.044 | 0.344 | 7.5 | 0.14 | 1.00x1.00 | 774x774 | 1235 | 521 |

<details><summary>Code</summary>

```python
fundamental_raw = at_signlog(ts_fill(operating_income_growth)) / at_zero2nan(ts_fill(inventory_to_total_assets_ratio))
fundamental_winsor = cs_winsor(fundamental_raw, 0.02, False)
fundamental_z = at_nan2zero(cs_zscore(fundamental_winsor))
fundamental_neut = cs_indneut(fundamental_z, industry)
fundamental_scaled = cs_scale(fundamental_neut)
fundamental_component = at_nan2zero(cs_zscore(fundamental_scaled))


cashgen_63 = ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63)
cash_debt_diff = cashgen_63 - ts_fill(total_debt)
cash_debt_norm10 = ts_norm(cash_debt_diff, 10)
cash_debt_log = at_signlog(cash_debt_norm10)
cash_debt_norm42 = ts_norm(cash_debt_log, 42)
cash_debt_rank = cs_rank(cash_debt_norm42)
cash_debt_neut = cs_indneut(cash_debt_rank, industry)
cash_debt_scaled = cs_scale(cash_debt_neut)
cash_debt_component = at_nan2zero(cs_zscore(cash_debt_scaled))


fundamental_combined = fundamental_component - cash_debt_component
fundamental_neut = cs_indneut(fundamental_combined, industry)
fundamental_scaled = cs_scale(fundamental_neut)
fundamental_quality = at_nan2zero(cs_zscore(fundamental_scaled))


debt_base = ts_norm(ts_fill(total_debt), 126)
debt_gap = debt_base - ts_fill(cash_and_investments_to_current_assets_pct)
debt_norm21 = ts_norm(debt_gap, 21)
debt_norm42 = ts_norm(debt_norm21, 42)
debt_spread = debt_norm42 - ts_fill(cash_and_investments_to_current_assets_pct)
debt_final = ts_norm(debt_spread, 10)
debt_rank = cs_rank(debt_final)
debt_neut = cs_indneut(debt_rank, industry)
debt_scaled = cs_scale(debt_neut)
debt_signal = at_nan2zero(cs_zscore(debt_scaled))


asset_base = ts_norm(ts_fill(asset_to_equity_ratio), 126)
asset_gap = asset_base - ts_fill(cash_and_investments_to_current_assets_pct)
asset_norm10 = ts_norm(asset_gap, 10)
asset_trend = ts_norm(asset_norm10, 42)
asset_spread = ts_norm(asset_trend, 126) - ts_fill(cash_and_investments_to_current_assets_pct)
asset_final = ts_norm(asset_spread, 10)
asset_rank_input = ts_norm(asset_final, 8)
asset_rank = cs_rank(asset_rank_input)
asset_neut = cs_indneut(asset_rank, industry)
asset_scaled = cs_scale(asset_neut)
asset_signal = at_nan2zero(cs_zscore(asset_scaled))


debt_asset_combined = debt_signal + asset_signal
alpha = cs_scale(alpha_neut)
```

</details>

---

<!-- alpha-tracker:uuid:b7eedb6e514d41df86eb6a2bfc39b67e -->
<!-- alpha-meta:{"uuid":"b7eedb6e514d41df86eb6a2bfc39b67e","simulatedOn":"October 6, 2026 at 21:58:11","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 700879

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.056 | 0.041 | 0.257 | 7.9 | 0.11 | 1.00x1.00 | 787x760 | 787 | 319 |

<details><summary>Code</summary>

```python
cash_tax_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_sum(ts_fill(cash_ratio) + ts_fill(income_tax_expenses), 250), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_generation_to_cash_requirements_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry)))), industry))))


intraday_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 3, 0.50), 5, 0.40) * ts_corr_binary(return_last_hour, at_signlog(skew_return_first_hour + std_dev_return_last_hour), 8), 15, 0.13), 0.02, False))), industry))))


return_cash_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ret20 * ts_fill(cash_generation_to_cash_requirements_ratio)), industry))))


combined = cash_tax_signal + intraday_signal + return_cash_signal


alpha = cs_scale(cs_indneut(ts_mean(combined, 3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:097a555d15794a958328c1e2e0f5ddb2 -->
<!-- alpha-meta:{"uuid":"097a555d15794a958328c1e2e0f5ddb2","simulatedOn":"October 6, 2026 at 21:31:06","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 700874

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.071 | 0.055 | 0.29 | 8.4 | 0.132 | 1.00x1.00 | 774x775 | 869 | 362 |

<details><summary>Code</summary>

```python
asset_cash_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(asset_to_equity_ratio), 250) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


cash_debt_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * (at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-1.0 * at_signlog(ts_zscore(ts_fill(net_income), 15)), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))), industry))))


intraday_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13) * (return_first_hour * return_last_hour), 15, 0.13), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(ts_mean(asset_cash_signal + cash_debt_signal + intraday_signal, 3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:e52ad5f10b7d4ddab0e9b82d90d5681c -->
<!-- alpha-meta:{"uuid":"e52ad5f10b7d4ddab0e9b82d90d5681c","simulatedOn":"October 6, 2026 at 21:11:37","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 700872

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.074 | 0.058 | 0.326 | 7.4 | 0.13 | 1.00x1.00 | 778x771 | 779 | 324 |

<details><summary>Code</summary>

```python
cash_debt_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry))))


intraday_quality_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))


intraday_momentum_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 21, 0.10), 5, 0.40) * (return_first_hour * return_last_hour), 15, 0.13), 0.02, False))), industry))))


cash_tax_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_sum(ts_fill(cash_ratio) + ts_fill(income_tax_expenses), 250), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 5), 0.02, False))), industry))))


income_debt_signal = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(net_income) - ts_fill(total_debt), 10), 10))), industry))))


combined = -cash_debt_signal - intraday_quality_signal + intraday_momentum_signal + cash_tax_signal + income_debt_signal


alpha = cs_scale(cs_indneut(ts_mean(combined, 3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:a1b58ff663d54717b160dd4ddae365fc -->
<!-- alpha-meta:{"uuid":"a1b58ff663d54717b160dd4ddae365fc","simulatedOn":"October 6, 2026 at 20:47:15","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 700870

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.115 | 0.072 | 0.241 | 5.1 | 0.234 | 1.00x1.00 | 532x522 | 557 | 222 |

<details><summary>Code</summary>

```python
cash_tax_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_sum(ts_fill(cash_ratio) + ts_fill(income_tax_expenses), 250), 21, 0.10), 8), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


growth_inventory_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_fill(net_income_growth_pct)) / at_zero2nan(ts_fill(inventory_to_total_assets_ratio)), 0.02, False))), industry))))


return_cash_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ret20 * ts_fill(cash_generation_to_cash_requirements_ratio)), industry))))


income_debt_signal = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_fill(net_income) - ts_fill(total_debt), 10), 0.02, False))), industry))))


combined = cash_tax_signal + growth_inventory_signal + return_cash_signal + income_debt_signal


alpha = cs_scale(cs_indneut(ts_mean(combined, 3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:2c3053aa6e8647d2a929bbe5b7f156fe -->
<!-- alpha-meta:{"uuid":"2c3053aa6e8647d2a929bbe5b7f156fe","simulatedOn":"October 6, 2026 at 20:32:34","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 700868

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.076 | 0.054 | 0.487 | 4.8 | 0.11 | 1.00x1.00 | 778x772 | 471 | 188 |

<details><summary>Code</summary>

```python
cash_quality_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry))))


intraday_quality_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * (at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))), industry))))


intraday_binary_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 3, 0.50), 5, 0.40) * ts_corr_binary(return_last_hour, at_signlog(skew_return_first_hour + std_dev_return_last_hour), 8), 15, 0.13), 0.02, False))), industry))))


cash_tax_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_sum(ts_fill(cash_ratio) + ts_fill(income_tax_expenses), 250), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 5), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(intraday_quality_signal + intraday_binary_signal + cash_tax_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:74b73de5152b46768209bc9e58fcf1a6 -->
<!-- alpha-meta:{"uuid":"74b73de5152b46768209bc9e58fcf1a6","simulatedOn":"October 6, 2026 at 19:59:21","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 700866

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.122 | 0.065 | 0.366 | 4.5 | 0.201 | 1.00x1.00 | 776x773 | 993 | 408 |

<details><summary>Code</summary>

```python
quality_intraday = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * (at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-1.0 * at_signlog(ts_zscore(ts_fill(net_income), 15)), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))), industry))))


cash_tax_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_sum(ts_fill(cash_ratio) + ts_fill(income_tax_expenses), 250), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 5), 0.02, False))), industry))))


interest_coverage_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_rank(ts_mean_exp(ts_fill(times_interest_earned_ratio), 3, 0.50), 250) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 5)), industry))))


intraday_skew_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_skew(ts_fill(return_first_hour), 8), 0.02, False))), industry))))


combined = quality_intraday + cash_tax_signal + interest_coverage_signal + intraday_skew_signal


alpha = cs_scale(cs_indneut(ts_mean(combined, 3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:81217fc9e16e4460b6fa971722869c18 -->
<!-- alpha-meta:{"uuid":"81217fc9e16e4460b6fa971722869c18","simulatedOn":"October 6, 2026 at 19:22:56","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 700863

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.094 | 0.069 | 0.527 | 6.2 | 0.129 | 1.00x1.00 | 787x762 | 365 | 143 |

<details><summary>Code</summary>

```python
intraday_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 63, 0.05), 5, 0.40) * (return_last_hour * at_signlog(skew_return_first_hour + std_dev_return_last_hour)), 15, 0.13), 0.02, False))), industry))))


cash_assets_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_fill(cash_to_total_assets_ratio), 5), 10), 8), 0.02, False))), industry))))


debt_cash_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(total_debt), 10), 250) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


return_cash_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ret20 * ts_fill(cash_generation_to_cash_requirements_ratio)), industry))))


alpha = cs_scale(cs_indneut(intraday_signal + cash_assets_signal + debt_cash_signal + return_cash_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:b79889ea6f794fe892b9b165a3cae5f5 -->
<!-- alpha-meta:{"uuid":"b79889ea6f794fe892b9b165a3cae5f5","simulatedOn":"October 6, 2026 at 19:30:56","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 700856

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.118 | 0.064 | 0.274 | 4.1 | 0.225 | 1.00x1.00 | 775x774 | 1031 | 429 |

<details><summary>Code</summary>

```python
cash_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * (at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))), industry))))


cash_level = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)), industry))))


cash_change = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_and_investments_to_current_assets_pct), 10), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


income_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(at_signlog(ts_rank(ts_fill(net_income) - ts_fill(total_debt), 10)), 42)), industry))))


combined = cash_debt + cash_level + cash_change + income_debt
smoothed = ts_mean_exp(combined, 5, 0.30)
alpha = cs_scale(cs_indneut(smoothed, industry))
```

</details>

---

<!-- alpha-tracker:uuid:ce2c113b80df40c981a232f098a37154 -->
<!-- alpha-meta:{"uuid":"ce2c113b80df40c981a232f098a37154","simulatedOn":"October 6, 2026 at 17:48:47","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"subindustry","region":"us","universe":null}} -->
## Alpha 699371

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.078 | 0.051 | 1.429 | 8.3 | 0.065 | 1.00x1.00 | 742x740 | 273 | 115 |

<details><summary>Code</summary>

```python
# Volatility expansion ratio: closing hour vol vs opening hour vol, normalized by 20d daily vol
vol_expansion = (std_dev_return_last_hour / at_zero2nan(std_dev_return_first_hour + 1e-6)) / at_zero2nan(ts_std(ret1, 20))


# Reversal signal: fade EOD return, weighted by volatility expansion intensity
raw_signal = -return_last_hour * at_nan2zero(vol_expansion)


# Raw intraday signal: winsorize, subindustry-neutralize, and z-score scale (no EMA smoothing)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(raw_signal, 0.02, False))), subindustry))
```

</details>

---

<!-- alpha-tracker:uuid:f7bd8ccaff3b4769ba34199cd696a435 -->
<!-- alpha-meta:{"uuid":"f7bd8ccaff3b4769ba34199cd696a435","simulatedOn":"October 6, 2026 at 17:41:15","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"subindustry","region":"us","universe":null}} -->
## Alpha 699358

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.1 | 0.065 | 1.413 | 8 | 0.085 | 1.00x1.00 | 742x740 | 276 | 116 |

<details><summary>Code</summary>

```python
# Volatility expansion ratio: closing hour vol vs opening hour vol, normalized by 20d daily vol
vol_expansion = (std_dev_return_last_hour / at_zero2nan(std_dev_return_first_hour + 1e-6)) / at_zero2nan(ts_std(ret1, 20))


# Reversal signal: fade EOD return, weighted by volatility expansion intensity
raw_signal = -return_last_hour * at_nan2zero(vol_expansion)


# Raw intraday signal: winsorize, subindustry-neutralize, and z-score scale (no EMA smoothing)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(raw_signal, 0.02, False))), subindustry))
```

</details>

---

<!-- alpha-tracker:uuid:83203364a2c34344aef3915206b25dcb -->
<!-- alpha-meta:{"uuid":"83203364a2c34344aef3915206b25dcb","simulatedOn":"October 6, 2026 at 17:39:11","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"subindustry","region":"us","universe":null}} -->
## Alpha 699327

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.1 | -0.065 | 1.413 | 104.8 | -0.085 | 1.00x1.00 | 740x742 | 276 | 116 |

<details><summary>Code</summary>

```python
# Volatility expansion ratio: closing hour vol vs opening hour vol, normalized by 20d daily vol
vol_expansion = (std_dev_return_last_hour / at_zero2nan(std_dev_return_first_hour + 1e-6)) / at_zero2nan(ts_std(ret1, 20))


# Directional signal: EOD return weighted by volatility expansion intensity
raw_signal = return_last_hour * at_nan2zero(vol_expansion)


# Raw intraday signal: winsorize, subindustry-neutralize, and z-score scale (no EMA smoothing)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(raw_signal, 0.02, False))), subindustry))
```

</details>

---

<!-- alpha-tracker:uuid:eee0a59a5199455da63690a367064adf -->
<!-- alpha-meta:{"uuid":"eee0a59a5199455da63690a367064adf","simulatedOn":"October 6, 2026 at 17:38:56","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"market","region":"us","universe":null}} -->
## Alpha 699323

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.081 | 0.05 | 0.11 | 7.1 | 0.245 | 1.00x1.00 | 604x609 | 1049 | 490 |

<details><summary>Code</summary>

```python
# Leg 1: Cash Flow Yield (Operating Cash Flow to Market Cap)
leg1 = cs_scale(cs_indneut(cs_rank(ts_zscore(at_nan2zero(ts_fill(trailing_12_months_cash_from_operations) / at_zero2nan(mktcap)), 60)), industry))


# Leg 2: Sloan Balance Sheet Accrual Reversal (Low accruals = high earnings quality)
accruals = (ts_fill(net_income) - ts_fill(cash_from_operations)) / at_zero2nan(ts_fill(total_assets))
leg2 = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-ts_delay(accruals, 5), 0.02, False))), industry))


# Leg 3: Interest Coverage Safety
leg3 = cs_scale(cs_indneut(cs_rank(ts_norm(ts_fill(times_interest_earned_ratio), 100)), industry))


# Leg 4: Gross Profitability (Gross Profit / Total Assets)
leg4 = cs_scale(cs_indneut(cs_rank(ts_norm(ts_fill(gross_profit) / at_zero2nan(ts_fill(total_assets)), 100)), industry))


# Combined Z-score sum & outer industry neutralization
combined = at_nan2zero(cs_zscore(leg1)) + at_nan2zero(cs_zscore(leg2)) + at_nan2zero(cs_zscore(leg3)) + at_nan2zero(cs_zscore(leg4))
alpha = cs_scale(cs_indneut(combined, industry))
```

</details>

---

<!-- alpha-tracker:uuid:a44c44c95ee9415b94c77efe9454dd42 -->
<!-- alpha-meta:{"uuid":"a44c44c95ee9415b94c77efe9454dd42","simulatedOn":"October 6, 2026 at 17:38:03","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"subindustry","region":"us","universe":null}} -->
## Alpha 699313

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.105 | 0.045 | 1.336 | 4.3 | 0.091 | 1.00x1.00 | 741x741 | 338 | 143 |

<details><summary>Code</summary>

```python
# Midpoint of the last hour range
last_hour_mid = (high_price_last_hour + low_price_last_hour) / 2.0


# Normalized VWAP deviation from range midpoint
vwap_mid_dislocation = (vwap_last_hour - last_hour_mid) / at_zero2nan(high_price_last_hour - low_price_last_hour)


# Fade execution aggression (short overbought execution bias, long oversold)
raw_signal = -at_nan2zero(vwap_mid_dislocation)


# Winsorize, subindustry-neutralize, and z-score scale
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(raw_signal, 0.02, False))), subindustry))
```

</details>

---

<!-- alpha-tracker:uuid:71787a65e31f43099d9f3e0802ed8503 -->
<!-- alpha-meta:{"uuid":"71787a65e31f43099d9f3e0802ed8503","simulatedOn":"October 6, 2026 at 17:38:03","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 699308

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.078 | 0.04 | 0.331 | 6.7 | 0.135 | 1.00x1.00 | 774x773 | 1242 | 521 |

<details><summary>Code</summary>

```python
fundamental_raw = at_signlog(ts_fill(operating_income_growth)) / at_zero2nan(ts_fill(inventory_to_total_assets_ratio))
fundamental_winsor = cs_winsor(fundamental_raw, 0.02, False)
fundamental_z = at_nan2zero(cs_zscore(fundamental_winsor))
fundamental_neut = cs_indneut(fundamental_z, industry)
fundamental_scaled = cs_scale(fundamental_neut)
fundamental_component = at_nan2zero(cs_zscore(fundamental_scaled))


cashgen_63 = ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63)
cash_debt_diff = cashgen_63 - ts_fill(total_debt)
cash_debt_norm10 = ts_norm(cash_debt_diff, 10)
cash_debt_log = at_signlog(cash_debt_norm10)
cash_debt_norm42 = ts_norm(cash_debt_log, 42)
cash_debt_rank = cs_rank(cash_debt_norm42)
cash_debt_neut = cs_indneut(cash_debt_rank, industry)
cash_debt_scaled = cs_scale(cash_debt_neut)
cash_debt_component = at_nan2zero(cs_zscore(cash_debt_scaled))


fundamental_combined = fundamental_component - cash_debt_component
fundamental_neut = cs_indneut(fundamental_combined, industry)
fundamental_scaled = cs_scale(fundamental_neut)
fundamental_quality = at_nan2zero(cs_zscore(fundamental_scaled))


debt_base = ts_norm(ts_fill(total_debt), 126)
debt_gap = debt_base - ts_fill(cash_and_investments_to_current_assets_pct)
debt_norm21 = ts_norm(debt_gap, 21)
debt_norm42 = ts_norm(debt_norm21, 42)
debt_spread = debt_norm42 - ts_fill(cash_and_investments_to_current_assets_pct)
debt_final = ts_norm(debt_spread, 10)
debt_rank = cs_rank(debt_final)
debt_neut = cs_indneut(debt_rank, industry)
debt_scaled = cs_scale(debt_neut)
debt_signal = at_nan2zero(cs_zscore(debt_scaled))


asset_base = ts_norm(ts_fill(asset_to_equity_ratio), 126)
asset_gap = asset_base - ts_fill(cash_and_investments_to_current_assets_pct)
asset_norm10 = ts_norm(asset_gap, 10)
asset_trend = ts_norm(asset_norm10, 42)
asset_spread = ts_norm(asset_trend, 126) - ts_fill(cash_and_investments_to_current_assets_pct)
asset_final = ts_norm(asset_spread, 10)
asset_rank_input = ts_norm(asset_final, 8)
asset_rank = cs_rank(asset_rank_input)
asset_neut = cs_indneut(asset_rank, industry)
asset_scaled = cs_scale(asset_neut)
asset_signal = at_nan2zero(cs_zscore(asset_scaled))


debt_asset_combined = debt_signal + asset_signal
alpha = cs_scale(alpha_neut)
```

</details>

---

<!-- alpha-tracker:uuid:80623b1a08ec4ed385c7dfb62548509f -->
<!-- alpha-meta:{"uuid":"80623b1a08ec4ed385c7dfb62548509f","simulatedOn":"October 6, 2026 at 17:19:42","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 698283

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.086 | 0.045 | 0.334 | 7.2 | 0.149 | 1.00x1.00 | 774x774 | 1263 | 532 |

<details><summary>Code</summary>

```python
fundamental_raw = at_signlog(ts_fill(operating_income_growth)) / at_zero2nan(ts_fill(inventory_to_total_assets_ratio))
fundamental_winsor = cs_winsor(fundamental_raw, 0.02, False)
fundamental_z = at_nan2zero(cs_zscore(fundamental_winsor))
fundamental_neut = cs_indneut(fundamental_z, industry)
fundamental_scaled = cs_scale(fundamental_neut)
fundamental_component = at_nan2zero(cs_zscore(fundamental_scaled))


cashgen_63 = ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63)
cash_debt_diff = cashgen_63 - ts_fill(total_debt)
cash_debt_norm10 = ts_norm(cash_debt_diff, 10)
cash_debt_log = at_signlog(cash_debt_norm10)
cash_debt_norm42 = ts_norm(cash_debt_log, 42)
cash_debt_rank = cs_rank(cash_debt_norm42)
cash_debt_neut = cs_indneut(cash_debt_rank, industry)
cash_debt_scaled = cs_scale(cash_debt_neut)
cash_debt_component = at_nan2zero(cs_zscore(cash_debt_scaled))


fundamental_combined = fundamental_component - cash_debt_component
fundamental_neut = cs_indneut(fundamental_combined, industry)
fundamental_scaled = cs_scale(fundamental_neut)
fundamental_quality = at_nan2zero(cs_zscore(fundamental_scaled))


debt_base = ts_norm(ts_fill(total_debt), 126)
debt_gap = debt_base - ts_fill(cash_and_investments_to_current_assets_pct)
debt_norm21 = ts_norm(debt_gap, 21)
debt_norm42 = ts_norm(debt_norm21, 42)
debt_spread = debt_norm42 - ts_fill(cash_and_investments_to_current_assets_pct)
debt_final = ts_norm(debt_spread, 10)
debt_rank = cs_rank(debt_final)
debt_neut = cs_indneut(debt_rank, industry)
debt_scaled = cs_scale(debt_neut)
debt_signal = at_nan2zero(cs_zscore(debt_scaled))


asset_base = ts_norm(ts_fill(asset_to_equity_ratio), 126)
asset_gap = asset_base - ts_fill(cash_and_investments_to_current_assets_pct)
asset_norm10 = ts_norm(asset_gap, 10)
asset_trend = ts_norm(asset_norm10, 42)
asset_spread = ts_norm(asset_trend, 126) - ts_fill(cash_and_investments_to_current_assets_pct)
asset_final = ts_norm(asset_spread, 10)
asset_rank_input = ts_norm(asset_final, 8)
asset_rank = cs_rank(asset_rank_input)
asset_neut = cs_indneut(asset_rank, industry)
asset_scaled = cs_scale(asset_neut)
asset_signal = at_nan2zero(cs_zscore(asset_scaled))
alpha = cs_scale(alpha_neut)
```

</details>

---

<!-- alpha-tracker:uuid:0d04406e8ee14a6fac2762269fcc7a6c -->
<!-- alpha-meta:{"uuid":"0d04406e8ee14a6fac2762269fcc7a6c","simulatedOn":"October 6, 2026 at 16:46:18","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 698210

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.082 | 0.042 | 0.32 | 6.1 | 0.144 | 1.00x1.00 | 774x773 | 1274 | 535 |

<details><summary>Code</summary>

```python
fundamental_raw = at_signlog(ts_fill(operating_income_growth)) / at_zero2nan(ts_fill(inventory_to_total_assets_ratio))
fundamental_winsor = cs_winsor(fundamental_raw, 0.02, False)
fundamental_z = at_nan2zero(cs_zscore(fundamental_winsor))
fundamental_neut = cs_indneut(fundamental_z, industry)
fundamental_scaled = cs_scale(fundamental_neut)
fundamental_component = at_nan2zero(cs_zscore(fundamental_scaled))


cashgen_63 = ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63)
cash_debt_diff = cashgen_63 - ts_fill(total_debt)
cash_debt_norm10 = ts_norm(cash_debt_diff, 10)
cash_debt_log = at_signlog(cash_debt_norm10)
cash_debt_norm42 = ts_norm(cash_debt_log, 42)
cash_debt_rank = cs_rank(cash_debt_norm42)
cash_debt_neut = cs_indneut(cash_debt_rank, industry)
cash_debt_scaled = cs_scale(cash_debt_neut)
cash_debt_component = at_nan2zero(cs_zscore(cash_debt_scaled))


fundamental_combined = fundamental_component - cash_debt_component
fundamental_neut = cs_indneut(fundamental_combined, industry)
fundamental_scaled = cs_scale(fundamental_neut)
fundamental_quality = at_nan2zero(cs_zscore(fundamental_scaled))


debt_base = ts_norm(ts_fill(total_debt), 126)
debt_gap = debt_base - ts_fill(cash_and_investments_to_current_assets_pct)
debt_norm21 = ts_norm(debt_gap, 21)
debt_norm42 = ts_norm(debt_norm21, 42)
debt_spread = debt_norm42 - ts_fill(cash_and_investments_to_current_assets_pct)
debt_final = ts_norm(debt_spread, 10)
debt_rank = cs_rank(debt_final)
debt_neut = cs_indneut(debt_rank, industry)
debt_scaled = cs_scale(debt_neut)
debt_signal = at_nan2zero(cs_zscore(debt_scaled))


asset_base = ts_norm(ts_fill(asset_to_equity_ratio), 126)
asset_gap = asset_base - ts_fill(cash_and_investments_to_current_assets_pct)
asset_norm10 = ts_norm(asset_gap, 10)
asset_trend = ts_norm(asset_norm10, 42)
asset_spread = ts_norm(asset_trend, 126) - ts_fill(cash_and_investments_to_current_assets_pct)
asset_final = ts_norm(asset_spread, 10)
asset_rank_input = ts_norm(asset_final, 8)
asset_rank = cs_rank(asset_rank_input)
asset_neut = cs_indneut(asset_rank, industry)
asset_scaled = cs_scale(asset_neut)
asset_signal = at_nan2zero(cs_zscore(asset_scaled))
alpha = cs_scale(alpha_neut)
```

</details>

---

<!-- alpha-tracker:uuid:a3e09218e6b84974b10ef70838f68ef9 -->
<!-- alpha-meta:{"uuid":"a3e09218e6b84974b10ef70838f68ef9","simulatedOn":"October 6, 2026 at 16:36:24","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 697958

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.087 | 0.062 | 0.234 | 5.9 | 0.18 | 1.00x1.00 | 786x761 | 949 | 383 |

<details><summary>Code</summary>

```python
cash_tax_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_sum(ts_fill(cash_ratio) + ts_fill(income_tax_expenses), 250), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_generation_to_cash_requirements_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry)))), industry))))


intraday_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 3, 0.50), 5, 0.40) * ts_corr_binary(return_last_hour, at_signlog(skew_return_first_hour + std_dev_return_last_hour), 8), 15, 0.13), 0.02, False))), industry))))


return_cash_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ret20 * ts_fill(cash_generation_to_cash_requirements_ratio)), industry))))


combined = cash_tax_signal + intraday_signal + return_cash_signal


alpha = cs_scale(cs_indneut(ts_mean(combined, 3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:0afa6874a9364ac0b493787588d1d986 -->
<!-- alpha-meta:{"uuid":"0afa6874a9364ac0b493787588d1d986","simulatedOn":"October 6, 2026 at 16:35:48","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 697941

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.077 | 0.059 | 0.235 | 12.1 | 0.159 | 1.00x1.00 | 777x773 | 1123 | 461 |

<details><summary>Code</summary>

```python
asset_cash_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(asset_to_equity_ratio), 250) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


cash_debt_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * (at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-1.0 * at_signlog(ts_zscore(ts_fill(net_income), 15)), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))), industry))))


intraday_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13) * (return_first_hour * return_last_hour), 15, 0.13), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(ts_mean(asset_cash_signal + cash_debt_signal + intraday_signal, 3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:207f388cc7c44d16b29fc97e635f575e -->
<!-- alpha-meta:{"uuid":"207f388cc7c44d16b29fc97e635f575e","simulatedOn":"October 6, 2026 at 16:35:08","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 697920

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.092 | 0.073 | 0.283 | 7.9 | 0.173 | 1.00x1.00 | 780x769 | 906 | 368 |

<details><summary>Code</summary>

```python
cash_debt_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry))))


intraday_quality_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))


intraday_momentum_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 21, 0.10), 5, 0.40) * (return_first_hour * return_last_hour), 15, 0.13), 0.02, False))), industry))))


cash_tax_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_sum(ts_fill(cash_ratio) + ts_fill(income_tax_expenses), 250), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 5), 0.02, False))), industry))))


income_debt_signal = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(net_income) - ts_fill(total_debt), 10), 10))), industry))))


combined = -cash_debt_signal - intraday_quality_signal + intraday_momentum_signal + cash_tax_signal + income_debt_signal


alpha = cs_scale(cs_indneut(ts_mean(combined, 3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:318f8eb616a04dbfb24583db1a0fdd33 -->
<!-- alpha-meta:{"uuid":"318f8eb616a04dbfb24583db1a0fdd33","simulatedOn":"October 6, 2026 at 16:34:32","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 697896

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.118 | 0.073 | 0.237 | 4.3 | 0.243 | 1.00x1.00 | 560x541 | 653 | 256 |

<details><summary>Code</summary>

```python
cash_tax_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_sum(ts_fill(cash_ratio) + ts_fill(income_tax_expenses), 250), 21, 0.10), 8), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


growth_inventory_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_fill(net_income_growth_pct)) / at_zero2nan(ts_fill(inventory_to_total_assets_ratio)), 0.02, False))), industry))))


return_cash_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ret20 * ts_fill(cash_generation_to_cash_requirements_ratio)), industry))))


income_debt_signal = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_fill(net_income) - ts_fill(total_debt), 10), 0.02, False))), industry))))


combined = cash_tax_signal + growth_inventory_signal + return_cash_signal + income_debt_signal


alpha = cs_scale(cs_indneut(ts_mean(combined, 3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:4179d805128f45b889fea83f8c0e020d -->
<!-- alpha-meta:{"uuid":"4179d805128f45b889fea83f8c0e020d","simulatedOn":"October 6, 2026 at 16:34:14","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 697875

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.113 | 0.077 | 0.395 | 4.5 | 0.18 | 1.00x1.00 | 780x769 | 563 | 222 |

<details><summary>Code</summary>

```python
cash_quality_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry))))


intraday_quality_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * (at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))), industry))))


intraday_binary_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 3, 0.50), 5, 0.40) * ts_corr_binary(return_last_hour, at_signlog(skew_return_first_hour + std_dev_return_last_hour), 8), 15, 0.13), 0.02, False))), industry))))


cash_tax_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_sum(ts_fill(cash_ratio) + ts_fill(income_tax_expenses), 250), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 5), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(intraday_quality_signal + intraday_binary_signal + cash_tax_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:9cd64cc8d46d482b978a14abc947d9a4 -->
<!-- alpha-meta:{"uuid":"9cd64cc8d46d482b978a14abc947d9a4","simulatedOn":"October 6, 2026 at 16:31:52","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 697788

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.114 | 0.061 | 0.339 | 5.1 | 0.197 | 1.00x1.00 | 777x772 | 1065 | 437 |

<details><summary>Code</summary>

```python
quality_intraday = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * (at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-1.0 * at_signlog(ts_zscore(ts_fill(net_income), 15)), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))), industry))))


cash_tax_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_sum(ts_fill(cash_ratio) + ts_fill(income_tax_expenses), 250), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 5), 0.02, False))), industry))))


interest_coverage_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_rank(ts_mean_exp(ts_fill(times_interest_earned_ratio), 3, 0.50), 250) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 5)), industry))))


intraday_skew_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_skew(ts_fill(return_first_hour), 8), 0.02, False))), industry))))


combined = quality_intraday + cash_tax_signal + interest_coverage_signal + intraday_skew_signal


alpha = cs_scale(cs_indneut(ts_mean(combined, 3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:dfbd3ce688dd40c48a4ee77d90c32a6a -->
<!-- alpha-meta:{"uuid":"dfbd3ce688dd40c48a4ee77d90c32a6a","simulatedOn":"October 6, 2026 at 16:31:08","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 697771

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.115 | 0.083 | 0.421 | 6.4 | 0.177 | 1.00x1.00 | 785x764 | 434 | 168 |

<details><summary>Code</summary>

```python
intraday_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 63, 0.05), 5, 0.40) * (return_last_hour * at_signlog(skew_return_first_hour + std_dev_return_last_hour)), 15, 0.13), 0.02, False))), industry))))


cash_assets_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_fill(cash_to_total_assets_ratio), 5), 10), 8), 0.02, False))), industry))))


debt_cash_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(total_debt), 10), 250) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


return_cash_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ret20 * ts_fill(cash_generation_to_cash_requirements_ratio)), industry))))


alpha = cs_scale(cs_indneut(intraday_signal + cash_assets_signal + debt_cash_signal + return_cash_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:04cc676ef2554050bcdd5a4d5dd43105 -->
<!-- alpha-meta:{"uuid":"04cc676ef2554050bcdd5a4d5dd43105","simulatedOn":"October 6, 2026 at 16:25:49","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 697634

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.091 | 0.049 | 0.236 | 4.8 | 0.187 | 1.00x1.00 | 773x776 | 1132 | 448 |

<details><summary>Code</summary>

```python
cash_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * (at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))), industry))))


cash_level = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)), industry))))


cash_change = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_and_investments_to_current_assets_pct), 10), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


income_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(at_signlog(ts_rank(ts_fill(net_income) - ts_fill(total_debt), 10)), 42)), industry))))


combined = cash_debt + cash_level + cash_change + income_debt
smoothed = ts_mean_exp(combined, 5, 0.30)
alpha = cs_scale(cs_indneut(smoothed, industry))
```

</details>

---

<!-- alpha-tracker:uuid:cac2207a33d84207aab5e27064649bf2 -->
<!-- alpha-meta:{"uuid":"cac2207a33d84207aab5e27064649bf2","simulatedOn":"October 6, 2026 at 16:20:14","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 697206

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.089 | 0.05 | 0.186 | 6.2 | 0.206 | 1.00x1.00 | 391x389 | 374 | 159 |

<details><summary>Code</summary>

```python
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10)), industry))))
# cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42), 0.02, False))), industry))))
cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42)), industry))))


alpha = cs_scale(cs_indneut(0.5* liability_cashflow + cash_generation, industry))
```

</details>

---

<!-- alpha-tracker:uuid:49e1d0a0f5d443a39f5d298cb45d1f4c -->
<!-- alpha-meta:{"uuid":"49e1d0a0f5d443a39f5d298cb45d1f4c","simulatedOn":"October 6, 2026 at 16:10:01","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 697189

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.085 | 0.053 | 0.238 | 5.7 | 0.175 | 0.98x0.98 | 429x415 | 267 | 109 |

<details><summary>Code</summary>

```python
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10)), industry))))
cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42), 0.02, False))), industry))))
# cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42)), industry))))


alpha = cs_scale(cs_indneut(0.5* liability_cashflow + cash_generation, industry))
```

</details>

---

<!-- alpha-tracker:uuid:b8764dec3bf241ed9886079bc862825b -->
<!-- alpha-meta:{"uuid":"b8764dec3bf241ed9886079bc862825b","simulatedOn":"October 6, 2026 at 16:08:41","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 697152

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.08 | 0.045 | 0.184 | 6.1 | 0.187 | 1.00x1.00 | 423x421 | 405 | 165 |

<details><summary>Code</summary>

```python
lc_raw = ts_norm(ts_norm(at_signlog(ts_fill(cash_flow_to_total_liabilities)) - at_signlog(ts_fill(cash_and_investments_to_current_assets_pct)), 10), 10)
lc_raw = np.where(np.abs(lc_raw) < 1e-5, 0.0, lc_raw)
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(lc_raw), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42)), industry))))


alpha = cs_scale(cs_indneut(0.5* liability_cashflow + cash_generation, industry))
```

</details>

---

<!-- alpha-tracker:uuid:dc4a7d69ce80491f88c31a85d8a74d03 -->
<!-- alpha-meta:{"uuid":"dc4a7d69ce80491f88c31a85d8a74d03","simulatedOn":"October 6, 2026 at 16:00:39","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 696941

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.088 | 0.049 | 0.184 | 5.2 | 0.205 | 1.00x1.00 | 424x421 | 391 | 160 |

<details><summary>Code</summary>

```python
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10)), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42)), industry))))


alpha = cs_scale(cs_indneut(0.5* liability_cashflow + cash_generation, industry))
```

</details>

---

<!-- alpha-tracker:uuid:7638f97ba677491a8d7429afc46c449f -->
<!-- alpha-meta:{"uuid":"7638f97ba677491a8d7429afc46c449f","simulatedOn":"October 6, 2026 at 15:59:56","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 696920

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.088 | 0.049 | 0.184 | 5.2 | 0.205 | 1.00x1.00 | 424x421 | 391 | 160 |

<details><summary>Code</summary>

```python
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10)), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42)), industry))))


alpha = cs_scale(cs_indneut(0.75* liability_cashflow + 1.5 * cash_generation, industry))
```

</details>

---

<!-- alpha-tracker:uuid:f8686fd935c34a1dadca7ec1fd61ef56 -->
<!-- alpha-meta:{"uuid":"f8686fd935c34a1dadca7ec1fd61ef56","simulatedOn":"October 6, 2026 at 15:59:03","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 696892

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.088 | 0.049 | 0.184 | 5.2 | 0.205 | 1.00x1.00 | 424x421 | 391 | 160 |

<details><summary>Code</summary>

```python
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10)), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42)), industry))))


alpha = cs_scale(cs_indneut(0.5* liability_cashflow + 1.0 * cash_generation, industry))
```

</details>

---

<!-- alpha-tracker:uuid:d2070da87388464285a3175a2b9a9904 -->
<!-- alpha-meta:{"uuid":"d2070da87388464285a3175a2b9a9904","simulatedOn":"October 6, 2026 at 15:58:19","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 696872

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.088 | 0.049 | 0.186 | 5 | 0.205 | 1.00x1.00 | 423x421 | 388 | 158 |

<details><summary>Code</summary>

```python
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10)), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42)), industry))))


alpha = cs_scale(cs_indneut(0.5* liability_cashflow + 0.95 * cash_generation, industry))
```

</details>

---

<!-- alpha-tracker:uuid:a4f9634ef9504bd9b9e8bd3428cff686 -->
<!-- alpha-meta:{"uuid":"a4f9634ef9504bd9b9e8bd3428cff686","simulatedOn":"October 6, 2026 at 15:57:49","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 696856

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.079 | 0.045 | 0.149 | 8 | 0.205 | 1.00x1.00 | 422x421 | 387 | 171 |

<details><summary>Code</summary>

```python
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10)), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42)), industry))))


alpha = cs_scale(cs_indneut(0.05* liability_cashflow + 0.95 * cash_generation, industry))
```

</details>

---

<!-- alpha-tracker:uuid:6aded994aa474319b166fff4b827d6fe -->
<!-- alpha-meta:{"uuid":"6aded994aa474319b166fff4b827d6fe","simulatedOn":"October 6, 2026 at 15:56:54","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 696838

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.081 | 0.046 | 0.153 | 7.6 | 0.206 | 1.00x1.00 | 422x421 | 399 | 175 |

<details><summary>Code</summary>

```python
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10)), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42)), industry))))


alpha = cs_scale(cs_indneut(0.1* liability_cashflow + 0.9 * cash_generation, industry))
```

</details>

---

<!-- alpha-tracker:uuid:455cb823fa71475095941cf4464fd194 -->
<!-- alpha-meta:{"uuid":"455cb823fa71475095941cf4464fd194","simulatedOn":"October 6, 2026 at 15:56:08","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 696819

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.082 | 0.046 | 0.158 | 7.3 | 0.207 | 1.00x1.00 | 422x421 | 408 | 177 |

<details><summary>Code</summary>

```python
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10)), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42)), industry))))


alpha = cs_scale(cs_indneut(0.15* liability_cashflow + 0.85 * cash_generation, industry))
```

</details>

---

<!-- alpha-tracker:uuid:6ec8676f71d5481194f3bbc25d4c37a9 -->
<!-- alpha-meta:{"uuid":"6ec8676f71d5481194f3bbc25d4c37a9","simulatedOn":"October 6, 2026 at 15:55:34","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 696799

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.084 | 0.047 | 0.165 | 6.9 | 0.206 | 1.00x1.00 | 422x421 | 411 | 175 |

<details><summary>Code</summary>

```python
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10)), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42)), industry))))


alpha = cs_scale(cs_indneut(0.2* liability_cashflow + 0.8 * cash_generation, industry))
```

</details>

---

<!-- alpha-tracker:uuid:7329a87ec12d4f2cadeb97dbce521ccb -->
<!-- alpha-meta:{"uuid":"7329a87ec12d4f2cadeb97dbce521ccb","simulatedOn":"October 6, 2026 at 15:54:38","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 696776

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.087 | 0.049 | 0.179 | 5.7 | 0.206 | 1.00x1.00 | 423x420 | 400 | 165 |

<details><summary>Code</summary>

```python
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10)), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42)), industry))))


alpha = cs_scale(cs_indneut(0.3* liability_cashflow + 0.7 * cash_generation, industry))
```

</details>

---

<!-- alpha-tracker:uuid:5646a85dfbeb447e84f46254673bd01a -->
<!-- alpha-meta:{"uuid":"5646a85dfbeb447e84f46254673bd01a","simulatedOn":"October 6, 2026 at 15:53:29","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 696735

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.09 | 0.05 | 0.202 | 4.4 | 0.201 | 1.00x1.00 | 423x421 | 354 | 139 |

<details><summary>Code</summary>

```python
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10)), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42)), industry))))


alpha = cs_scale(cs_indneut(0.45 * liability_cashflow + 0.55 * cash_generation, industry))
```

</details>

---

<!-- alpha-tracker:uuid:2b1d0bad83e94601a4aba5ba107fdde8 -->
<!-- alpha-meta:{"uuid":"2b1d0bad83e94601a4aba5ba107fdde8","simulatedOn":"October 6, 2026 at 15:52:45","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 696718

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.09 | 0.05 | 0.219 | 5.1 | 0.193 | 0.99x0.99 | 422x421 | 321 | 123 |

<details><summary>Code</summary>

```python
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10)), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42)), industry))))


alpha = cs_scale(cs_indneut(0.55 * liability_cashflow + 0.45 * cash_generation, industry))
```

</details>

---

<!-- alpha-tracker:uuid:756bb07516c4464881bf27a259c9feed -->
<!-- alpha-meta:{"uuid":"756bb07516c4464881bf27a259c9feed","simulatedOn":"October 6, 2026 at 15:52:08","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 696706

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.089 | 0.05 | 0.249 | 5.9 | 0.178 | 0.97x0.97 | 424x421 | 279 | 105 |

<details><summary>Code</summary>

```python
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10)), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42)), industry))))


alpha = cs_scale(cs_indneut(0.7 * liability_cashflow + 0.3 * cash_generation, industry))
```

</details>

---

<!-- alpha-tracker:uuid:79e56fac58974c30ae564cf3fae3b7a8 -->
<!-- alpha-meta:{"uuid":"79e56fac58974c30ae564cf3fae3b7a8","simulatedOn":"October 6, 2026 at 15:49:34","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 696657

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.075 | 0.042 | 0.21 | 5 | 0.163 | 1.00x1.00 | 423x422 | 350 | 136 |

<details><summary>Code</summary>

```python
lc_raw = ts_norm(ts_norm(at_signlog(ts_fill(cash_flow_to_total_liabilities)) - at_signlog(ts_fill(cash_and_investments_to_current_assets_pct)), 10), 10)
lc_raw = np.where(np.abs(lc_raw) < 1e-5, 0.0, lc_raw)
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(lc_raw), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42)), industry))))


alpha = cs_scale(cs_indneut(liability_cashflow + cash_generation, industry))
```

</details>

---

<!-- alpha-tracker:uuid:a218cffee3d044c685801115b60aba98 -->
<!-- alpha-meta:{"uuid":"a218cffee3d044c685801115b60aba98","simulatedOn":"October 6, 2026 at 15:48:24","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 696640

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.081 | 0.051 | 0.279 | 7.6 | 0.153 | 0.98x0.98 | 421x401 | 244 | 102 |

<details><summary>Code</summary>

```python
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10), 0.02, False))), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(liability_cashflow + cash_generation, industry))
```

</details>

---

<!-- alpha-tracker:uuid:929a7341387c4e34b1fbd188e2d0b76b -->
<!-- alpha-meta:{"uuid":"929a7341387c4e34b1fbd188e2d0b76b","simulatedOn":"October 6, 2026 at 15:47:16","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 696620

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.067 | 0.036 | 0.173 | 9.1 | 0.16 | 1.00x1.00 | 424x421 | 423 | 161 |

<details><summary>Code</summary>

```python
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10), 10, 0.2)), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42), 10, 0.2)), industry))))


alpha = cs_scale(cs_indneut(liability_cashflow + cash_generation, industry))
```

</details>

---

<!-- alpha-tracker:uuid:4f2cdd22598d480c849897313192893d -->
<!-- alpha-meta:{"uuid":"4f2cdd22598d480c849897313192893d","simulatedOn":"October 6, 2026 at 15:46:12","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 696601

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.072 | 0.04 | 0.138 | 6.3 | 0.194 | 1.00x1.00 | 423x423 | 903 | 358 |

<details><summary>Code</summary>

```python
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10)), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42)), industry))))


alpha = cs_scale(cs_indneut(ts_mean_exp(liability_cashflow + cash_generation, 10, 0.2), industry))
```

</details>

---

<!-- alpha-tracker:uuid:4cfe39d529c34be992a2af3bb02345c1 -->
<!-- alpha-meta:{"uuid":"4cfe39d529c34be992a2af3bb02345c1","simulatedOn":"October 6, 2026 at 15:45:12","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 696579

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.072 | 0.04 | 0.138 | 6.3 | 0.194 | 1.00x1.00 | 423x423 | 903 | 358 |

<details><summary>Code</summary>

```python
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10)), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42)), industry))))


alpha = cs_scale(cs_indneut(liability_cashflow + cash_generation, industry))


alpha = cs_scale(cs_indneut(ts_mean_exp(liability_cashflow + cash_generation, 10, 0.2), industry))
```

</details>

---

<!-- alpha-tracker:uuid:72fb54a10be2469bb0ee80a23fd017d9 -->
<!-- alpha-meta:{"uuid":"72fb54a10be2469bb0ee80a23fd017d9","simulatedOn":"October 6, 2026 at 15:42:17","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 696537

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.076 | 0.042 | 0.16 | 4.9 | 0.191 | 1.00x1.00 | 423x422 | 682 | 265 |

<details><summary>Code</summary>

```python
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10)), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42)), industry))))


alpha = cs_scale(cs_indneut(ts_mean_exp(liability_cashflow + cash_generation, 5, 0.3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:33c4f4ae2e7e41ed989cb208e38ff8d2 -->
<!-- alpha-meta:{"uuid":"33c4f4ae2e7e41ed989cb208e38ff8d2","simulatedOn":"October 6, 2026 at 15:36:29","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 696419

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.033 | 0.029 | 0.905 | 15.8 | 0.034 | 1.00x1.00 | 771x769 | 500 | 207 |

<details><summary>Code</summary>

```python
prev = at_zero2nan(ts_delay(close, 1))
gap = (open - prev) / prev
gv = at_zero2nan(ts_delay(ts_std(gap, 40), 1))
g = np.clip(gap / gv, -3, 3)


score = -ts_decay_linear(g, 3)


alpha = cs_scale(cs_indneut(np.clip(score, -2, 2), industry))
```

</details>

---

<!-- alpha-tracker:uuid:7ec0eb9ca0a44dbabc8388a91154181a -->
<!-- alpha-meta:{"uuid":"7ec0eb9ca0a44dbabc8388a91154181a","simulatedOn":"October 6, 2026 at 15:35:28","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 696401

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.043 | 0.034 | 0.836 | 12.7 | 0.047 | 1.00x1.00 | 770x770 | 518 | 219 |

<details><summary>Code</summary>

```python
prev = at_zero2nan(ts_delay(close, 1))
gap = (open - prev) / prev
gv = at_zero2nan(ts_delay(ts_std(gap, 60), 1))
g = np.clip(gap / gv, -3, 3)
alpha = cs_scale(cs_indneut(cs_rank(-ts_decay_linear(g, 3)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:606421067f894ea0927000f9e96e8ce7 -->
<!-- alpha-meta:{"uuid":"606421067f894ea0927000f9e96e8ce7","simulatedOn":"October 6, 2026 at 15:34:25","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 696373

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.042 | 0.031 | 0.836 | 12.8 | 0.045 | 1.00x1.00 | 768x768 | 498 | 213 |

<details><summary>Code</summary>

```python
prev = at_zero2nan(ts_delay(close, 1))
gap = (open - prev) / prev
gv = at_zero2nan(ts_delay(ts_std(gap, 40), 1))
g = np.clip(gap / gv, -3, 3)
g_pre = ts_delay(g, 1)
alpha = cs_scale(cs_indneut(cs_rank(-ts_decay_linear(g_pre, 3)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:fcdbbf06a3b8433fa7ced3fd9508a85f -->
<!-- alpha-meta:{"uuid":"fcdbbf06a3b8433fa7ced3fd9508a85f","simulatedOn":"October 6, 2026 at 15:14:48","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 695915

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.04 | 0.031 | 0.836 | 13.3 | 0.044 | 1.00x1.00 | 770x770 | 516 | 219 |

<details><summary>Code</summary>

```python
prev = at_zero2nan(ts_delay(close, 1))
gap = (open - prev) / prev
gv = at_zero2nan(ts_delay(ts_std(gap, 40), 1))
g = np.clip(gap / gv, -3, 3)
alpha = cs_scale(cs_indneut(cs_rank(-ts_decay_linear(g, 3)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:71f95ea55fdf417ab2805d86e36a4f01 -->
<!-- alpha-meta:{"uuid":"71f95ea55fdf417ab2805d86e36a4f01","simulatedOn":"October 6, 2026 at 15:12:37","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 695863

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.036 | 0.028 | 1.007 | 12.3 | 0.036 | 1.00x1.00 | 770x770 | 443 | 188 |

<details><summary>Code</summary>

```python
prev = at_zero2nan(ts_delay(close, 1))
gap = (open - prev) / prev
gv = at_zero2nan(ts_delay(ts_std(gap, 40), 1))
g = np.clip(gap / gv, -3, 3)
alpha = cs_scale(cs_indneut(cs_rank(-ts_decay_linear(g, 2)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:a9d6c952cf564bd783c276da8f2f0e83 -->
<!-- alpha-meta:{"uuid":"a9d6c952cf564bd783c276da8f2f0e83","simulatedOn":"October 6, 2026 at 15:11:18","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 695844

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.036 | 0.028 | 1.007 | 12.3 | 0.036 | 1.00x1.00 | 770x770 | 443 | 188 |

<details><summary>Code</summary>

```python
prev = at_zero2nan(ts_delay(close, 1))
gap = (open - prev) / prev
gv = at_zero2nan(ts_delay(ts_std(gap, 40), 1))
g = np.clip(gap / gv, -3, 3)
alpha = cs_scale(cs_indneut(cs_rank(-ts_decay_linear(g, 2)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:66e48e5045ee40d89b8454f0da3c7fc8 -->
<!-- alpha-meta:{"uuid":"66e48e5045ee40d89b8454f0da3c7fc8","simulatedOn":"October 6, 2026 at 15:09:55","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 695819

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.044 | 0.034 | 0.651 | 15.1 | 0.055 | 1.00x1.00 | 771x771 | 645 | 274 |

<details><summary>Code</summary>

```python
prev = at_zero2nan(ts_delay(close, 1))
gap = (open - prev) / prev
gv = at_zero2nan(ts_std(gap, 20))
g = np.clip(gap / gv, -3, 3)
alpha = cs_scale(cs_indneut(cs_rank(-ts_decay_linear(g, 5)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:a8c16cdc61604034b728c2c8d06c874b -->
<!-- alpha-meta:{"uuid":"a8c16cdc61604034b728c2c8d06c874b","simulatedOn":"October 6, 2026 at 15:02:12","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 695725

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.003 | 0.002 | 0.062 | 19.8 | 0.013 | 1.00x1.00 | 327x330 | 366 | 215 |

<details><summary>Code</summary>

```python
sga = ts_fill(general_and_admin_expense) / at_zero2nan(ts_fill(sales_revenue_turnover))
alpha = cs_scale(cs_indneut(cs_rank(-ts_norm(sga, 100)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:8b38c3cc495d49ae9949d2161b657c4d -->
<!-- alpha-meta:{"uuid":"8b38c3cc495d49ae9949d2161b657c4d","simulatedOn":"October 6, 2026 at 15:00:35","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 695699

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.005 | 0.005 | 0.062 | 29.2 | 0.018 | 0.97x0.97 | 170x168 | 198 | 152 |

<details><summary>Code</summary>

```python
rd_intensity = ts_fill(research_and_development_expense) / at_zero2nan(ts_fill(sales_revenue_turnover))
alpha = cs_scale(cs_indneut(cs_rank(ts_norm(rd_intensity, 100)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:62f7cc4fdc884a87bdbd93a718fed9d3 -->
<!-- alpha-meta:{"uuid":"62f7cc4fdc884a87bdbd93a718fed9d3","simulatedOn":"October 6, 2026 at 14:48:11","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 695477

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.006 | 0.004 | 0.065 | 14.2 | 0.023 | 1.00x1.00 | 343x342 | 570 | 256 |

<details><summary>Code</summary>

```python
capex = ts_fill(capital_expenditures_property_additions)
capex_intensity = capex / at_zero2nan(ts_fill(total_assets))
alpha = cs_scale(cs_indneut(cs_rank(-ts_norm(capex_intensity, 100)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:949675a30512415581976dffd8f5b5c7 -->
<!-- alpha-meta:{"uuid":"949675a30512415581976dffd8f5b5c7","simulatedOn":"October 6, 2026 at 14:48:00","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 695451

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.159 | 0.106 | 0.327 | 8.1 | 0.278 | 1.00x1.00 | 773x776 | 1000 | 420 |

<details><summary>Code</summary>

```python
shares_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_std(ts_fill(shsout), 126)), industry))))


cash_debt_mix = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * (at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-1.0 * at_signlog(ts_zscore(ts_fill(net_income), 15)), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))), industry))))


earnings_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_fill(operating_income)) / at_zero2nan(ts_fill(trailing_12_month_diluted_eps)), 0.02, False))), industry))))


debt_intraday = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(total_debt), 21), 8), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 3, 0.50), 15, 0.13) * (return_first_hour * return_last_hour), 15, 0.13), 0.02, False))), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(total_debt), 42), 42)), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * cs_rank(volume / at_zero2nan(ts_fill(shsout))), industry)))), industry))))


alpha = cs_scale(cs_indneut(shares_signal + cash_debt_mix + earnings_signal + debt_intraday, industry))
```

</details>

---

<!-- alpha-tracker:uuid:e6149fda2dd64fb791093603e19bb8d5 -->
<!-- alpha-meta:{"uuid":"e6149fda2dd64fb791093603e19bb8d5","simulatedOn":"October 6, 2026 at 13:32:45","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 693436

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.008 | -0.004 | 0.079 | 14.2 | -0.027 | 1.00x1.00 | 489x490 | 433 | 199 |

<details><summary>Code</summary>

```python
ta = ts_fill(total_assets)
asset_growth = (ta - ts_delay(ta, 250)) / at_zero2nan(ts_delay(ta, 250))
alpha = cs_scale(cs_indneut(cs_rank(-ts_norm(asset_growth, 100)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:3d621a69d00b42ff938f8234ef4d19ca -->
<!-- alpha-meta:{"uuid":"3d621a69d00b42ff938f8234ef4d19ca","simulatedOn":"October 6, 2026 at 13:31:52","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 693422

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.014 | 0.012 | 1.332 | 24.5 | 0.012 | 1.00x1.00 | 774x775 | 336 | 147 |

<details><summary>Code</summary>

```python
prev = at_zero2nan(ts_delay(close, 1))
gap = (open - prev) / prev
first_ret = return_first_hour
alpha = cs_scale(cs_indneut(cs_rank(-at_nan2zero(gap) * at_nan2zero(first_ret)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:759e8a4c55c1432b80c67825800369b2 -->
<!-- alpha-meta:{"uuid":"759e8a4c55c1432b80c67825800369b2","simulatedOn":"October 6, 2026 at 13:33:25","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 693406

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.049 | 0.025 | 0.774 | 6.5 | 0.056 | 1.00x1.00 | 774x775 | 587 | 248 |

<details><summary>Code</summary>

```python
d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter


qtr_ret = close / ts_delay(close, 60) - 1
mom_z  = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))
base_z = at_nan2zero(cs_zscore(skew_return_last_hour))           # any full-time signal you trust, e.g. last turn's combo


w_pre  = np.exp(-(d_end   ** 2) / (2 * 2.0 ** 2))
w_post = np.exp(-(d_start ** 2) / (2 * 2.0 ** 2))
season = w_pre - w_post                           # ≈ +1 before quarter-end, ≈ -1 just after, ≈ 0 otherwise


raw_z = at_nan2zero(cs_zscore(cs_winsor(skew_return_last_hour, 0.02, False)))
pc_z  = at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(skew_close_last_hour, 5, 0.3), 0.02, False)))
alpha = cs_scale(cs_factorneut(pc_z, [raw_z], int_factors=[industry]))
```

</details>

---

<!-- alpha-tracker:uuid:5b65637f2e714bd58162b1e3720bdba9 -->
<!-- alpha-meta:{"uuid":"5b65637f2e714bd58162b1e3720bdba9","simulatedOn":"October 6, 2026 at 13:28:57","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 693355

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.023 | 0.013 | 1.217 | 13.6 | 0.021 | 1.00x1.00 | 774x774 | 369 | 159 |

<details><summary>Code</summary>

```python
ratio = std_dev_return_first_hour / at_zero2nan(std_dev_return_last_hour)
alpha = cs_scale(cs_indneut(cs_rank(-ratio), industry))
```

</details>

---

<!-- alpha-tracker:uuid:699570c207ca453b9880419d88fc53b7 -->
<!-- alpha-meta:{"uuid":"699570c207ca453b9880419d88fc53b7","simulatedOn":"October 6, 2026 at 13:30:48","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 693351

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.012 | -0.007 | 1.503 | 20.8 | -0.009 | 0.99x0.99 | 773x776 | 232 | 99 |

<details><summary>Code</summary>

```python
d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter


qtr_ret = close / ts_delay(close, 60) - 1
mom_z  = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))
base_z = at_nan2zero(cs_zscore(skew_return_last_hour))           # any full-time signal you trust, e.g. last turn's combo


w_pre  = np.exp(-(d_end   ** 2) / (2 * 2.0 ** 2))
w_post = np.exp(-(d_start ** 2) / (2 * 2.0 ** 2))
season = w_pre - w_post                           # ≈ +1 before quarter-end, ≈ -1 just after, ≈ 0 otherwise


raw_z = at_nan2zero(cs_zscore(cs_winsor(skew_return_last_hour, 0.02, False)))
vol_shock = at_nan2zero(cs_zscore(volume_last_hour / at_zero2nan(ts_mean(volume_last_hour, 20))))
cond      = at_nan2zero(cs_zscore(raw_z * vol_shock))
alpha     = cs_scale(cs_factorneut(cond, [raw_z], int_factors=[industry]))
```

</details>

---

<!-- alpha-tracker:uuid:70646968d13645e781ee34797d9ad83e -->
<!-- alpha-meta:{"uuid":"70646968d13645e781ee34797d9ad83e","simulatedOn":"October 6, 2026 at 13:28:04","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 693337

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.021 | 0.02 | 0.794 | 19.6 | 0.023 | 1.00x1.00 | 775x774 | 418 | 181 |

<details><summary>Code</summary>

```python
# 14. First-hour trade concentration
trades_per_vol = number_of_trades_first_hour / at_zero2nan(volume_first_hour)
alpha = cs_scale(cs_indneut(cs_rank(-trades_per_vol), industry))
```

</details>

---

<!-- alpha-tracker:uuid:69c5847e7f494c488398e7b53fb2d3b8 -->
<!-- alpha-meta:{"uuid":"69c5847e7f494c488398e7b53fb2d3b8","simulatedOn":"October 6, 2026 at 13:25:27","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 693242

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.036 | 0.019 | 0.748 | 7.6 | 0.042 | 1.00x1.00 | 775x775 | 541 | 234 |

<details><summary>Code</summary>

```python
d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter


qtr_ret = close / ts_delay(close, 60) - 1
mom_z  = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))
base_z = at_nan2zero(cs_zscore(skew_return_last_hour))           # any full-time signal you trust, e.g. last turn's combo


w_pre  = np.exp(-(d_end   ** 2) / (2 * 2.0 ** 2))
w_post = np.exp(-(d_start ** 2) / (2 * 2.0 ** 2))
season = w_pre - w_post                           # ≈ +1 before quarter-end, ≈ -1 just after, ≈ 0 otherwise


raw_z = at_nan2zero(cs_zscore(cs_winsor(skew_return_last_hour, 0.02, False)))
fh_z  = at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(skew_return_first_hour, 5, 0.3), 0.02, False)))
alpha = cs_scale(cs_factorneut(fh_z, [raw_z], int_factors=[industry]))
```

</details>

---

<!-- alpha-tracker:uuid:8e8a224e8e274df1af2ab9de09ac8a77 -->
<!-- alpha-meta:{"uuid":"8e8a224e8e274df1af2ab9de09ac8a77","simulatedOn":"October 6, 2026 at 13:15:48","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 693034

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.004 | 0.002 | 0.468 | 14.9 | 0.006 | 1.00x1.00 | 774x776 | 836 | 361 |

<details><summary>Code</summary>

```python
d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter


qtr_ret = close / ts_delay(close, 60) - 1
mom_z  = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))
base_z = at_nan2zero(cs_zscore(skew_return_last_hour))           # any full-time signal you trust, e.g. last turn's combo


w_pre  = np.exp(-(d_end   ** 2) / (2 * 2.0 ** 2))
w_post = np.exp(-(d_start ** 2) / (2 * 2.0 ** 2))
season = w_pre - w_post                           # ≈ +1 before quarter-end, ≈ -1 just after, ≈ 0 otherwise


raw_z = at_nan2zero(cs_zscore(cs_winsor(skew_return_last_hour, 0.02, False)))
slow_z = at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(skew_return_last_hour, 20, 0.1), 0.02, False)))
alpha  = cs_scale(cs_factorneut(slow_z, [raw_z], int_factors=[industry]))
```

</details>

---

<!-- alpha-tracker:uuid:814bf284ff9141999aaed611fe97b899 -->
<!-- alpha-meta:{"uuid":"814bf284ff9141999aaed611fe97b899","simulatedOn":"October 6, 2026 at 13:20:54","settings":{"delay":null,"lookback":"60","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 692966

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.07 | 0.045 | 1.327 | 6.6 | 0.06 | 1.00x1.00 | 775x774 | 356 | 151 |

<details><summary>Code</summary>

```python
# 13. Last-hour range-position reversal
lookback = 60
rng = at_zero2nan(high_price_last_hour - low_price_last_hour)
clv = (close_price_last_hour - low_price_last_hour) / rng
alpha = cs_scale(cs_indneut(cs_rank(-at_nan2zero(clv)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:c3eb294a816c4fb083e01194d24716d5 -->
<!-- alpha-meta:{"uuid":"c3eb294a816c4fb083e01194d24716d5","simulatedOn":"October 6, 2026 at 13:10:55","settings":{"delay":null,"lookback":"60","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 692951

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.084 | 0.053 | 1.298 | 7.3 | 0.074 | 1.00x1.00 | 775x774 | 357 | 151 |

<details><summary>Code</summary>

```python
# 13. Last-hour range-position reversal
lookback = 60
rng = at_zero2nan(high_price_last_hour - low_price_last_hour)
clv = (close_price_last_hour - low_price_last_hour) / rng
alpha = cs_scale(cs_indneut(cs_rank(-at_nan2zero(clv)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:e1b0e442460342eb899a5a475865aedb -->
<!-- alpha-meta:{"uuid":"e1b0e442460342eb899a5a475865aedb","simulatedOn":"October 6, 2026 at 13:10:40","settings":{"delay":null,"lookback":"60","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 692941

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.025 | 0.021 | 1.303 | 29.1 | 0.022 | 1.00x1.00 | 775x775 | 350 | 150 |

<details><summary>Code</summary>

```python
# 12. First-hour range-position reversal
lookback = 60
rng = at_zero2nan(high_price_first_hour - low_price_first_hour)
clv = (close_price_first_hour - low_price_first_hour) / rng
alpha = cs_scale(cs_indneut(cs_rank(-at_nan2zero(clv)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:ba81022f9f4b4918a55a4990099feb7b -->
<!-- alpha-meta:{"uuid":"ba81022f9f4b4918a55a4990099feb7b","simulatedOn":"October 6, 2026 at 13:10:24","settings":{"delay":null,"lookback":"60","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 692931

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.005 | 0.005 | 1.341 | 34.8 | 0.004 | 1.00x1.00 | 774x775 | 330 | 143 |

<details><summary>Code</summary>

```python
# 11. First-hour close-vs-VWAP fade
lookback = 60
dev = (close_price_first_hour - vwap_first_hour) / at_zero2nan(vwap_first_hour)
alpha = cs_scale(cs_indneut(cs_rank(-at_nan2zero(dev)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:39a4cc021f874a2f9463580fb83e9e65 -->
<!-- alpha-meta:{"uuid":"39a4cc021f874a2f9463580fb83e9e65","simulatedOn":"October 6, 2026 at 13:07:31","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 692855

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.005 | 0.005 | 1.341 | 34.8 | 0.004 | 1.00x1.00 | 774x775 | 330 | 143 |

<details><summary>Code</summary>

```python
dev = (close_price_first_hour - vwap_first_hour) / at_zero2nan(vwap_first_hour)
alpha = cs_scale(cs_indneut(cs_rank(-at_nan2zero(dev)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:26d9dc3a4f9642a68573738d00c24f3a -->
<!-- alpha-meta:{"uuid":"26d9dc3a4f9642a68573738d00c24f3a","simulatedOn":"October 6, 2026 at 13:08:07","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 692696

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.093 | 0.049 | 1.425 | 8.3 | 0.078 | 1.00x1.00 | 774x775 | 283 | 120 |

<details><summary>Code</summary>

```python
d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter


qtr_ret = close / ts_delay(close, 60) - 1
mom_z  = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))
base_z = at_nan2zero(cs_zscore(skew_return_last_hour))           # any full-time signal you trust, e.g. last turn's combo


w_pre  = np.exp(-(d_end   ** 2) / (2 * 2.0 ** 2))
w_post = np.exp(-(d_start ** 2) / (2 * 2.0 ** 2))
season = w_pre - w_post                           # ≈ +1 before quarter-end, ≈ -1 just after, ≈ 0 otherwise


alpha = cs_scale(cs_indneut(base_z, industry))
```

</details>

---

<!-- alpha-tracker:uuid:913e4a21ee494c3d9e119183b0de3996 -->
<!-- alpha-meta:{"uuid":"913e4a21ee494c3d9e119183b0de3996","simulatedOn":"October 6, 2026 at 12:58:02","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 692670

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.062 | 0.032 | 0.576 | 9.9 | 0.082 | 1.00x1.00 | 774x775 | 662 | 285 |

<details><summary>Code</summary>

```python
d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter
qtr_ret = close / ts_delay(close, 60) - 1
mom_z   = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))
w_pre   = np.exp(-(d_end ** 2) / 8.0)
w_post  = np.exp(-(d_start ** 2) / 8.0)
season  = w_pre - w_post


skew_s = ts_mean_exp(skew_return_last_hour, 10, 0.2)
base_z = at_nan2zero(cs_zscore(cs_indneut(cs_winsor(skew_s, 0.02, False), industry)))
alpha = cs_scale(cs_indneut(base_z, industry))
```

</details>

---

<!-- alpha-tracker:uuid:cc8604231a8547f798f3e446d5626f39 -->
<!-- alpha-meta:{"uuid":"cc8604231a8547f798f3e446d5626f39","simulatedOn":"October 6, 2026 at 12:56:53","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 692648

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.088 | 0.046 | 1.418 | 8.5 | 0.074 | 1.00x1.00 | 774x775 | 284 | 121 |

<details><summary>Code</summary>

```python
d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter


qtr_ret = close / ts_delay(close, 60) - 1
mom_z  = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))
base_z = at_nan2zero(cs_zscore(skew_return_last_hour))           # any full-time signal you trust, e.g. last turn's combo


w_pre  = np.exp(-(d_end   ** 2) / (2 * 2.0 ** 2))
w_post = np.exp(-(d_start ** 2) / (2 * 2.0 ** 2))
season = w_pre - w_post                           # ≈ +1 before quarter-end, ≈ -1 just after, ≈ 0 otherwise


alpha = cs_scale(cs_indneut(base_z, industry))
```

</details>

---

<!-- alpha-tracker:uuid:83b216eeb1e241d6a04580dfa7172492 -->
<!-- alpha-meta:{"uuid":"83b216eeb1e241d6a04580dfa7172492","simulatedOn":"October 6, 2026 at 12:54:32","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 692597

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.062 | 0.032 | 0.576 | 9.9 | 0.082 | 1.00x1.00 | 774x775 | 662 | 285 |

<details><summary>Code</summary>

```python
d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter
qtr_ret = close / ts_delay(close, 60) - 1
mom_z   = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))
w_pre   = np.exp(-(d_end ** 2) / 8.0)
w_post  = np.exp(-(d_start ** 2) / 8.0)
season  = w_pre - w_post


skew_s = ts_mean_exp(skew_return_last_hour, 10, 0.2)
base_z = at_nan2zero(cs_zscore(cs_indneut(cs_winsor(skew_s, 0.02, False), industry)))
alpha = cs_scale(cs_indneut(base_z, industry))
```

</details>

---

<!-- alpha-tracker:uuid:1cb46141325c44488e47f6dfe620d5d7 -->
<!-- alpha-meta:{"uuid":"1cb46141325c44488e47f6dfe620d5d7","simulatedOn":"October 6, 2026 at 12:53:17","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 692564

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.061 | 0.032 | 0.578 | 10.5 | 0.08 | 1.00x1.00 | 774x775 | 662 | 285 |

<details><summary>Code</summary>

```python
d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter
qtr_ret = close / ts_delay(close, 60) - 1
mom_z   = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))
w_pre   = np.exp(-(d_end ** 2) / 8.0)
w_post  = np.exp(-(d_start ** 2) / 8.0)
season  = w_pre - w_post


skew_s = ts_mean_exp(skew_return_last_hour, 10, 0.2)
base_z = at_nan2zero(cs_zscore(cs_indneut(cs_winsor(skew_s, 0.02, False), industry)))
alpha = cs_scale(cs_indneut(base_z + 0.25 * season * mom_z, industry))
```

</details>

---

<!-- alpha-tracker:uuid:90f6ceecec744e5fa8828dd7e83b51a1 -->
<!-- alpha-meta:{"uuid":"90f6ceecec744e5fa8828dd7e83b51a1","simulatedOn":"October 6, 2026 at 12:52:44","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 692548

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.057 | 0.031 | 0.578 | 12.3 | 0.075 | 1.00x1.00 | 774x775 | 662 | 286 |

<details><summary>Code</summary>

```python
d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter
qtr_ret = close / ts_delay(close, 60) - 1
mom_z   = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))
w_pre   = np.exp(-(d_end ** 2) / 8.0)
w_post  = np.exp(-(d_start ** 2) / 8.0)
season  = w_pre - w_post


skew_s = ts_mean_exp(skew_return_last_hour, 10, 0.2)
base_z = at_nan2zero(cs_zscore(cs_indneut(cs_winsor(skew_s, 0.02, False), industry)))
alpha = cs_scale(cs_indneut(base_z + 0.5 * w_pre * mom_z, industry))
```

</details>

---

<!-- alpha-tracker:uuid:466dbbe4a9d14c3fa6449d448eec817f -->
<!-- alpha-meta:{"uuid":"466dbbe4a9d14c3fa6449d448eec817f","simulatedOn":"October 6, 2026 at 12:49:39","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 692485

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.062 | 0.032 | 0.576 | 9.9 | 0.082 | 1.00x1.00 | 774x775 | 662 | 285 |

<details><summary>Code</summary>

```python
d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter
qtr_ret = close / ts_delay(close, 60) - 1
mom_z   = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))
w_pre   = np.exp(-(d_end ** 2) / 8.0)
w_post  = np.exp(-(d_start ** 2) / 8.0)
season  = w_pre - w_post


skew_s = ts_mean_exp(skew_return_last_hour, 10, 0.2)
base_z = at_nan2zero(cs_zscore(cs_indneut(cs_winsor(skew_s, 0.02, False), industry)))
alpha = cs_scale(cs_indneut(base_z, industry))
```

</details>

---

<!-- alpha-tracker:uuid:cb08cd1f2a1741778cb9ee8a5163d2cd -->
<!-- alpha-meta:{"uuid":"cb08cd1f2a1741778cb9ee8a5163d2cd","simulatedOn":"October 6, 2026 at 12:47:52","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 692447

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.057 | 0.032 | 0.587 | 9.9 | 0.075 | 1.00x1.00 | 774x775 | 670 | 289 |

<details><summary>Code</summary>

```python
d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter
qtr_ret = close / ts_delay(close, 60) - 1
mom_z   = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))
w_pre   = np.exp(-(d_end ** 2) / 8.0)
w_post  = np.exp(-(d_start ** 2) / 8.0)
season  = w_pre - w_post


skew_s = ts_mean_exp(skew_return_first_hour + skew_return_last_hour, 10, 0.2)
base_z = at_nan2zero(cs_zscore(cs_indneut(cs_winsor(skew_s, 0.02, False), industry)))
alpha  = cs_scale(cs_indneut(base_z + 0.5 * season * mom_z, industry))
```

</details>

---

<!-- alpha-tracker:uuid:2b33386287a84c888c010568b2431215 -->
<!-- alpha-meta:{"uuid":"2b33386287a84c888c010568b2431215","simulatedOn":"October 6, 2026 at 12:39:34","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 692267

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.048 | 0.032 | 0.553 | 13.3 | 0.065 | 1.00x1.00 | 774x775 | 755 | 328 |

<details><summary>Code</summary>

```python
d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter
qtr_ret = close / ts_delay(close, 60) - 1
mom_z   = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))
w_pre   = np.exp(-(d_end ** 2) / 8.0)
w_post  = np.exp(-(d_start ** 2) / 8.0)
season  = w_pre - w_post


skew_s = ts_mean_exp(skew_return_last_hour, 10, 0.2)
trust  = cs_rank(ts_mean(number_of_trades_last_hour, 20))
base_z = at_nan2zero(cs_zscore(cs_indneut(cs_zscore(cs_winsor(skew_s, 0.02, False)) * trust, industry)))
alpha  = cs_scale(cs_indneut(base_z + 0.5 * season * mom_z, industry))
```

</details>

---

<!-- alpha-tracker:uuid:9e3d7bc9212741bc903b17931d6998d0 -->
<!-- alpha-meta:{"uuid":"9e3d7bc9212741bc903b17931d6998d0","simulatedOn":"October 6, 2026 at 12:38:34","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 692247

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.048 | 0.032 | 0.553 | 13.3 | 0.065 | 1.00x1.00 | 774x775 | 755 | 328 |

<details><summary>Code</summary>

```python
d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter
qtr_ret = close / ts_delay(close, 60) - 1
mom_z   = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))
w_pre   = np.exp(-(d_end ** 2) / 8.0)
w_post  = np.exp(-(d_start ** 2) / 8.0)
season  = w_pre - w_post


skew_s = ts_mean_exp(skew_return_last_hour, 10, 0.2)
trust  = cs_rank(ts_mean(number_of_trades_last_hour, 20))
base_z = at_nan2zero(cs_zscore(cs_indneut(cs_zscore(cs_winsor(skew_s, 0.02, False)) * trust, industry)))
alpha  = cs_scale(cs_indneut(base_z + 0.5 * season * mom_z, industry))
```

</details>

---

<!-- alpha-tracker:uuid:c9c2812d408b4b2882046d18ff4f5862 -->
<!-- alpha-meta:{"uuid":"c9c2812d408b4b2882046d18ff4f5862","simulatedOn":"October 6, 2026 at 12:37:51","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 692227

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.009 | -0.006 | 0.463 | 18.1 | -0.014 | 1.00x1.00 | 767x782 | 321 | 137 |

<details><summary>Code</summary>

```python
d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter
qtr_ret = close / ts_delay(close, 60) - 1
mom_z   = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))
w_pre   = np.exp(-(d_end ** 2) / 8.0)
w_post  = np.exp(-(d_start ** 2) / 8.0)
season  = w_pre - w_post


skew_s = ts_mean_exp(ts_norm(skew_return_last_hour, 50), 10, 0.2)
base_z = at_nan2zero(cs_zscore(cs_indneut(cs_winsor(skew_s, 0.02, False), industry)))
alpha  = cs_scale(cs_indneut(base_z + 0.5 * season * mom_z, industry))
```

</details>

---

<!-- alpha-tracker:uuid:f47df451a7a54ede9887b7b610d3bc75 -->
<!-- alpha-meta:{"uuid":"f47df451a7a54ede9887b7b610d3bc75","simulatedOn":"October 6, 2026 at 12:36:31","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 692193

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.057 | 0.032 | 0.582 | 11.5 | 0.075 | 1.00x1.00 | 774x775 | 659 | 285 |

<details><summary>Code</summary>

```python
d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter
qtr_ret = close / ts_delay(close, 60) - 1
mom_z   = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))
w_pre   = np.exp(-(d_end ** 2) / 8.0)
w_post  = np.exp(-(d_start ** 2) / 8.0)
season  = w_pre - w_post


skew_s = ts_mean_exp(skew_return_last_hour, 10, 0.2)
base_z = at_nan2zero(cs_zscore(cs_indneut(cs_winsor(skew_s, 0.02, False), industry)))
alpha  = cs_scale(cs_indneut(base_z + 0.5 * season * mom_z, industry))
```

</details>

---

<!-- alpha-tracker:uuid:f1e0bdf27a874ae2a1232a7326642c30 -->
<!-- alpha-meta:{"uuid":"f1e0bdf27a874ae2a1232a7326642c30","simulatedOn":"October 6, 2026 at 12:35:40","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 692172

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.079 | 0.045 | 1.409 | 13 | 0.066 | 1.00x1.00 | 774x775 | 285 | 122 |

<details><summary>Code</summary>

```python
d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter


qtr_ret = close / ts_delay(close, 60) - 1
mom_z  = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))
base_z = at_nan2zero(cs_zscore(skew_return_last_hour))           # any full-time signal you trust, e.g. last turn's combo


w_pre  = np.exp(-(d_end   ** 2) / (2 * 2.0 ** 2))
w_post = np.exp(-(d_start ** 2) / (2 * 2.0 ** 2))
season = w_pre - w_post                           # ≈ +1 before quarter-end, ≈ -1 just after, ≈ 0 otherwise


alpha = cs_scale(cs_indneut(base_z + 0.5 * season * mom_z, industry))
```

</details>

---

<!-- alpha-tracker:uuid:8f6742347cf148aca4c357d533ae0185 -->
<!-- alpha-meta:{"uuid":"8f6742347cf148aca4c357d533ae0185","simulatedOn":"October 6, 2026 at 12:07:54","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 690829

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.122 | 0.069 | 0.456 | 3.9 | 0.181 | 1.00x1.00 | 775x774 | 566 | 241 |

<details><summary>Code</summary>

```python
cash_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry))))


intraday_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))


cash_pressure = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)), industry))))


cash_dynamics = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_and_investments_to_current_assets_pct), 10), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


income_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(at_signlog(ts_rank(ts_fill(net_income) - ts_fill(total_debt), 10)), 42)), industry))))


alpha = cs_scale(cs_indneut(-(cash_debt + intraday_cash) + cash_pressure + cash_dynamics + income_debt, industry))
```

</details>

---

<!-- alpha-tracker:uuid:185b326d141343eeb7516265cd7dfcb7 -->
<!-- alpha-meta:{"uuid":"185b326d141343eeb7516265cd7dfcb7","simulatedOn":"October 6, 2026 at 11:59:48","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 690810

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.089 | 0.05 | 0.341 | 5.9 | 0.152 | 0.99x0.99 | 482x463 | 240 | 95 |

<details><summary>Code</summary>

```python
debt_liquidity = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt), 10), 126), 42), 126), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10)), industry))))


cash_tax_factor = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_sum(ts_fill(cash_ratio) + ts_fill(income_tax_expenses), 250), 15, 0.13), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 3), 0.02, False))), industry))))


earnings_debt = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_norm(ts_fill(earnings_yield), 42) + ts_fill(current_assets_to_total_assets_ratio), 21) - ts_fill(total_debt), 10))), industry))))


alpha = cs_scale(cs_indneut(debt_liquidity + liability_cashflow + cash_tax_factor + earnings_debt, industry))
```

</details>

---

<!-- alpha-tracker:uuid:dd2be55ea97f4b759a39c8b00d757dcb -->
<!-- alpha-meta:{"uuid":"dd2be55ea97f4b759a39c8b00d757dcb","simulatedOn":"October 6, 2026 at 11:09:05","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 688740

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.078 | 0.057 | 0.193 | 7.7 | 0.178 | 1.00x1.00 | 773x777 | 1582 | 667 |

<details><summary>Code</summary>

```python
shares_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_std(ts_fill(shsout), 126)), industry))))


cash_debt_mix = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * (at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-1.0 * at_signlog(ts_zscore(ts_fill(net_income), 15)), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))), industry))))


earnings_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_fill(operating_income)) / at_zero2nan(ts_fill(trailing_12_month_diluted_eps)), 0.02, False))), industry))))


debt_intraday = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(total_debt), 21), 8), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 3, 0.50), 15, 0.13) * (return_first_hour * return_last_hour), 15, 0.13), 0.02, False))), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(total_debt), 42), 42)), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * cs_rank(volume / at_zero2nan(ts_fill(shsout))), industry)))), industry))))


combo = shares_signal + cash_debt_mix + earnings_signal + debt_intraday
alpha = cs_scale(cs_indneut(ts_mean_exp(combo, 5, 0.3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:f0420c8778a244699be0ae5156a4e8dc -->
<!-- alpha-meta:{"uuid":"f0420c8778a244699be0ae5156a4e8dc","simulatedOn":"October 6, 2026 at 10:07:08","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 688478

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.134 | 0.088 | 0.159 | 8.3 | 0.335 | 1.00x1.00 | 774x776 | 1916 | 813 |

<details><summary>Code</summary>

```python
shares_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_std(ts_fill(shsout), 126)), industry))))


cash_debt_mix = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * (at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-1.0 * at_signlog(ts_zscore(ts_fill(net_income), 15)), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))), industry))))


earnings_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_fill(operating_income)) / at_zero2nan(ts_fill(trailing_12_month_diluted_eps)), 0.02, False))), industry))))


debt_intraday = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(total_debt), 21), 8), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 3, 0.50), 15, 0.13) * (return_first_hour * return_last_hour), 15, 0.13), 0.02, False))), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(total_debt), 42), 42)), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * cs_rank(volume / at_zero2nan(ts_fill(shsout))), industry)))), industry))))


combo = shares_signal + cash_debt_mix + earnings_signal + debt_intraday
alpha = cs_scale(cs_indneut(ts_mean_exp(combo, 5, 0.3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:0eee7603ed2a4174a45f9fbf4d4d8f61 -->
<!-- alpha-meta:{"uuid":"0eee7603ed2a4174a45f9fbf4d4d8f61","simulatedOn":"October 6, 2026 at 08:18:53","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 686485

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.127 | 0.09 | 0.142 | 7.2 | 0.337 | 1.00x1.00 | 774x775 | 1608 | 709 |

<details><summary>Code</summary>

```python
shares_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_std(ts_fill(shsout), 126)), industry))))


inventory_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_delay(ts_mean_exp(-1.0 * ts_fill(inventories), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)), industry))))


debt_intraday = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(total_debt), 21), 8), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 3, 0.50), 15, 0.13) * (return_first_hour * return_last_hour), 15, 0.13), 0.02, False))), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(total_debt), 42), 42)), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * cs_rank(volume / at_zero2nan(ts_fill(mktcap))), industry)))), industry))))


expense_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_rank(ts_mean_exp(ts_fill(general_and_admin_expense), 3, 0.50), 250) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


alpha = cs_scale(cs_indneut(ts_mean_exp(shares_signal + inventory_signal + debt_intraday + expense_signal, 5, 0.3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:765ba07e0216486fad072c77c9aea977 -->
<!-- alpha-meta:{"uuid":"765ba07e0216486fad072c77c9aea977","simulatedOn":"October 6, 2026 at 08:17:54","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 686462

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.116 | 0.082 | 0.111 | 8.1 | 0.348 | 1.00x1.00 | 774x775 | 2075 | 901 |

<details><summary>Code</summary>

```python
shares_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_std(ts_fill(shsout), 126)), industry))))


inventory_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_delay(ts_mean_exp(-1.0 * ts_fill(inventories), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)), industry))))


debt_intraday = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(total_debt), 21), 8), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 3, 0.50), 15, 0.13) * (return_first_hour * return_last_hour), 15, 0.13), 0.02, False))), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(total_debt), 42), 42)), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * cs_rank(volume / at_zero2nan(ts_fill(mktcap))), industry)))), industry))))


expense_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_rank(ts_mean_exp(ts_fill(general_and_admin_expense), 3, 0.50), 250) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


alpha = cs_scale(cs_indneut(ts_mean_exp(shares_signal + inventory_signal + debt_intraday + expense_signal, 10, 0.2), industry))
```

</details>

---

<!-- alpha-tracker:uuid:1bb6d9299e1e4728b75a2b92da794dd3 -->
<!-- alpha-meta:{"uuid":"1bb6d9299e1e4728b75a2b92da794dd3","simulatedOn":"October 6, 2026 at 00:18:23","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 675391

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.12 | 0.068 | 0.378 | 4.5 | 0.195 | 1.00x1.00 | 774x776 | 603 | 244 |

<details><summary>Code</summary>

```python
cash_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry))))


intraday_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))


cash_pressure = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)), industry))))


cash_dynamics = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_and_investments_to_current_assets_pct), 10), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


income_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(at_signlog(ts_rank(ts_fill(net_income) - ts_fill(total_debt), 10)), 42)), industry))))


alpha = cs_scale(cs_indneut(-(cash_debt + intraday_cash) + cash_pressure + cash_dynamics + income_debt, industry))
```

</details>

---

<!-- alpha-tracker:uuid:3d53b57f31c04cea9b14f99a023ac169 -->
<!-- alpha-meta:{"uuid":"3d53b57f31c04cea9b14f99a023ac169","simulatedOn":"October 6, 2026 at 00:17:54","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 675382

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.11 | 0.062 | 0.343 | 5.7 | 0.187 | 1.00x1.00 | 509x484 | 279 | 113 |

<details><summary>Code</summary>

```python
debt_liquidity = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt), 10), 126), 42), 126), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10)), industry))))


cash_tax_factor = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_sum(ts_fill(cash_ratio) + ts_fill(income_tax_expenses), 250), 15, 0.13), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 3), 0.02, False))), industry))))


earnings_debt = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_norm(ts_fill(earnings_yield), 42) + ts_fill(current_assets_to_total_assets_ratio), 21) - ts_fill(total_debt), 10))), industry))))


alpha = cs_scale(cs_indneut(debt_liquidity + liability_cashflow + cash_tax_factor + earnings_debt, industry))
```

</details>

---

<!-- alpha-tracker:uuid:d8ac50009f7848c8908ec5acfb194029 -->
<!-- alpha-meta:{"uuid":"d8ac50009f7848c8908ec5acfb194029","simulatedOn":"October 6, 2026 at 00:17:16","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 675353

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.11 | 0.087 | 0.382 | 9.9 | 0.178 | 1.00x1.00 | 776x773 | 637 | 272 |

<details><summary>Code</summary>

```python
liquidity_factor = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_and_equivalents_to_total_liabilities_pct), 21, 0.10), 42), 126), 63) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 0.02, False))), industry))))


intraday_quality = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 5, 0.40), 5, 0.40) * (return_last_hour * at_signlog(skew_return_first_hour + std_dev_return_last_hour)), 15, 0.13), 0.02, False))), industry))))


cashflow_momentum = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ret20 * ts_fill(cash_generation_to_cash_requirements_ratio)), industry))))


trading_activity = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour - return_last_hour, 3, 0.50), 5, 0.40) * (return_last_hour * at_signlog(number_of_trades_last_hour / at_zero2nan(number_of_trades_first_hour))), 15, 0.13)), industry))))


alpha = cs_scale(cs_indneut(liquidity_factor + intraday_quality + cashflow_momentum + trading_activity, industry))
```

</details>

---

<!-- alpha-tracker:uuid:c5e2258d5919401d95cde57fa379157d -->
<!-- alpha-meta:{"uuid":"c5e2258d5919401d95cde57fa379157d","simulatedOn":"October 6, 2026 at 00:16:45","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 675325

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.112 | 0.071 | 0.258 | 7.1 | 0.22 | 1.00x1.00 | 775x774 | 1504 | 645 |

<details><summary>Code</summary>

```python
operating_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_fill(operating_income_growth)) / at_zero2nan(ts_fill(inventory_to_total_assets_ratio)), 0.02, False))), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10)), 42)), industry))))


earnings_factor = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_fill(earnings_yield), 126)), industry))))


intraday_factor = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(at_signlog(ts_rank(return_first_hour, 250) * return_last_hour), 8, 0.25)), industry))))


volatility_factor = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_delay(ts_max((high - low) / at_zero2nan(close), 250), 10)) / at_zero2nan(ts_fill(inventory_to_total_assets_ratio)), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(ts_mean(operating_cash + earnings_factor + intraday_factor + volatility_factor, 3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:5fa51f2289084d87b39ac6411d347128 -->
<!-- alpha-meta:{"uuid":"5fa51f2289084d87b39ac6411d347128","simulatedOn":"October 6, 2026 at 00:14:54","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 675309

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.114 | 0.064 | 0.231 | 9.7 | 0.237 | 0.99x0.99 | 573x567 | 431 | 147 |

<details><summary>Code</summary>

```python
income_debt = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(net_income) - ts_fill(total_debt), 10), 10))), industry))))


asset_earnings = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(cs_rank(ts_fill(current_assets_report)) - cs_rank(ts_fill(ebitda_per_diluted_share)), 0.02, False))), industry))))


cash_intensity = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_and_investments_to_current_assets_pct), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


interest_coverage = at_nan2zero(cs_zscore(cs_rank(ts_rank(cash_flow_to_interest_expense_ratio, 250)) - 0.5))


alpha = cs_scale(cs_indneut(income_debt + asset_earnings + cash_intensity + interest_coverage, industry))
```

</details>

---

<!-- alpha-tracker:uuid:5fd3e58a70324de5ae6cd9a5b592eb3d -->
<!-- alpha-meta:{"uuid":"5fd3e58a70324de5ae6cd9a5b592eb3d","simulatedOn":"October 6, 2026 at 00:06:52","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 675179

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.024 | -0.013 | 0.528 | 29.5 | -0.033 | 1.00x1.00 | 775x775 | 717 | 300 |

<details><summary>Code</summary>

```python
d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter


# Base: smoothed realized intraday skewness, low-skew long / high-skew short
skew_s = ts_mean_exp(skew_return_first_hour + skew_return_last_hour, 20, 0.1)
base_z = at_nan2zero(cs_zscore(cs_indneut(cs_winsor(-skew_s, 0.02, False), industry)))


# Tilt: quarter-end window dressing on ~quarter-to-date winners
qtr_ret = close / ts_delay(close, 60) - 1
mom_z   = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))


w_pre  = np.exp(-(d_end   ** 2) / (2 * 2.0 ** 2))
w_post = np.exp(-(d_start ** 2) / (2 * 2.0 ** 2))
season = w_pre - w_post


alpha = cs_scale(cs_indneut(base_z + 0.5 * season * mom_z, industry))
```

</details>

---

<!-- alpha-tracker:uuid:4407c2ce221f49d497840672ea85ee64 -->
<!-- alpha-meta:{"uuid":"4407c2ce221f49d497840672ea85ee64","simulatedOn":"October 5, 2026 at 23:52:41","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 674849

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.083 | 0.048 | 1.416 | 12.6 | 0.07 | 1.00x1.00 | 774x775 | 284 | 121 |

<details><summary>Code</summary>

```python
d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter


qtr_ret = close / ts_delay(close, 60) - 1
mom_z  = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))
base_z = at_nan2zero(cs_zscore(skew_return_last_hour))           # any full-time signal you trust, e.g. last turn's combo


w_pre  = np.exp(-(d_end   ** 2) / (2 * 2.0 ** 2))
w_post = np.exp(-(d_start ** 2) / (2 * 2.0 ** 2))
season = w_pre - w_post                           # ≈ +1 before quarter-end, ≈ -1 just after, ≈ 0 otherwise


alpha = cs_scale(cs_indneut(base_z + 0.5 * season * mom_z, industry))
```

</details>

---

<!-- alpha-tracker:uuid:85a69163810d41089e2df700177a75ae -->
<!-- alpha-meta:{"uuid":"85a69163810d41089e2df700177a75ae","simulatedOn":"October 5, 2026 at 23:43:17","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 674829

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.079 | 0.045 | 1.409 | 13 | 0.066 | 1.00x1.00 | 774x775 | 285 | 122 |

<details><summary>Code</summary>

```python
d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter


qtr_ret = close / ts_delay(close, 60) - 1
mom_z  = at_nan2zero(cs_zscore(cs_indneut(cs_rank(qtr_ret), industry)))
base_z = at_nan2zero(cs_zscore(skew_return_last_hour))           # any full-time signal you trust, e.g. last turn's combo


w_pre  = np.exp(-(d_end   ** 2) / (2 * 2.0 ** 2))
w_post = np.exp(-(d_start ** 2) / (2 * 2.0 ** 2))
season = w_pre - w_post                           # ≈ +1 before quarter-end, ≈ -1 just after, ≈ 0 otherwise


alpha = cs_scale(cs_indneut(base_z + 0.5 * season * mom_z, industry))
```

</details>

---

<!-- alpha-tracker:uuid:5a1d2d2b07f245ccaed0be3fa207ad6f -->
<!-- alpha-meta:{"uuid":"5a1d2d2b07f245ccaed0be3fa207ad6f","simulatedOn":"October 5, 2026 at 23:40:28","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 674760

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.007 | 0.029 | 0.661 | 90.4 | 0.008 | 0.16x0.16 | 110x110 | 401 | 376 |

<details><summary>Code</summary>

```python
d_end   = days_until_last_trading_day_of_quarter
d_start = days_since_first_trading_day_of_quarter


qtr_ret = close / ts_delay(close, 60) - 1        # ~quarter-to-date winners
mom = cs_rank(qtr_ret)


# +1 in the last 5 trading days of the quarter, -1 in the first 5 of the next, no position otherwise
season = np.where(d_end <= 4, 1.0, np.where(d_start <= 4, -1.0, np.nan))


alpha = cs_scale(cs_indneut(mom * season, industry))
```

</details>

---

<!-- alpha-tracker:uuid:05962af28be1403b8df7de1021c012d9 -->
<!-- alpha-meta:{"uuid":"05962af28be1403b8df7de1021c012d9","simulatedOn":"October 5, 2026 at 23:37:17","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 674693

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.032 | 0.028 | 0.272 | 13.7 | 0.062 | 0.47x0.47 | 155x162 | 254 | 155 |

<details><summary>Code</summary>

```python
hol_w = np.exp(-((days_until_next_trading_holiday - 1.0) ** 2) / (2 * 1.0 ** 2))
quality = cs_rank(ts_norm(ts_fill(return_on_equity), 100)) - \
          cs_rank(ts_norm(ts_fill(net_debt_to_shareholders_equity), 100))
alpha = cs_scale(cs_indneut(quality * hol_w, industry))
```

</details>

---

<!-- alpha-tracker:uuid:f5ba172d19684e918e468d68a81b78f9 -->
<!-- alpha-meta:{"uuid":"f5ba172d19684e918e468d68a81b78f9","simulatedOn":"October 5, 2026 at 23:36:27","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 674671

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.023 | -0.069 | 0.418 | 132.7 | -0.036 | 0.46x0.46 | 356x357 | 955 | 450 |

<details><summary>Code</summary>

```python
# 9. Quarter-end x 20d momentum
qend_w = np.exp(-((days_until_last_trading_day_of_quarter - 0.0) ** 2) / (2 * 2.0 ** 2))
mom = cs_rank(ret20)
alpha = cs_scale(cs_indneut(mom * qend_w, industry))
```

</details>

---

<!-- alpha-tracker:uuid:75de43ef9c064219928b127e513a0476 -->
<!-- alpha-meta:{"uuid":"75de43ef9c064219928b127e513a0476","simulatedOn":"October 5, 2026 at 23:35:22","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 674651

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.043 | 0.026 | 0.964 | 24.7 | 0.043 | 1.00x1.00 | 774x775 | 449 | 192 |

<details><summary>Code</summary>

```python
tom_w = np.exp(-((days_until_last_trading_day_of_month - 0.0) ** 2) / (2 * 1.5 ** 2)) + \
        np.exp(-((days_since_first_trading_day_of_month - 0.0) ** 2) / (2 * 1.5 ** 2))
vol_shock = cs_rank(volume / at_zero2nan(ts_mean(volume, 20)))
alpha = cs_scale(cs_indneut(vol_shock * tom_w, industry))
```

</details>

---

<!-- alpha-tracker:uuid:9b9f9bf613fc4560975c7fe003f68923 -->
<!-- alpha-meta:{"uuid":"9b9f9bf613fc4560975c7fe003f68923","simulatedOn":"October 5, 2026 at 23:34:31","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 674629

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.01 | 0.005 | 1.78 | 18 | 0.007 | 0.86x0.86 | 748x750 | 99 | 50 |

<details><summary>Code</summary>

```python
equity_quality = ts_fill(free_cash_flow) / at_zero2nan(ts_fill(total_assets))
quality_smooth = ts_mean_exp(ts_norm(equity_quality, 90), 20, 0.1)


macro_regime = ts_diff(close_vix, 21)
regime_sign = np.where(macro_regime >= 0, 1.0, -1.0)


raw_signal = at_nan2zero(cs_zscore(quality_smooth)) * regime_sign
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(raw_signal)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:5da470b9ccf1488492856dae6e7e8ec7 -->
<!-- alpha-meta:{"uuid":"5da470b9ccf1488492856dae6e7e8ec7","simulatedOn":"October 5, 2026 at 23:33:27","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 674603

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.011 | 0.006 | 1.809 | 17 | 0.008 | 0.85x0.85 | 725x723 | 98 | 49 |

<details><summary>Code</summary>

```python
equity_quality = ts_fill(free_cash_flow) / at_zero2nan(ts_fill(total_assets))
quality_smooth = ts_mean_exp(ts_norm(equity_quality, 90), 20, 0.1)


macro_regime = ts_diff(close_vix, 21)
regime_sign = np.sign(macro_regime)


raw_signal = at_nan2zero(cs_zscore(quality_smooth)) * regime_sign
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(raw_signal)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:ae9658da2714491b9e4fcd7556c10f17 -->
<!-- alpha-meta:{"uuid":"ae9658da2714491b9e4fcd7556c10f17","simulatedOn":"October 5, 2026 at 23:32:12","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 674567

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.011 | 0.006 | 1.809 | 17 | 0.008 | 0.85x0.85 | 725x723 | 98 | 49 |

<details><summary>Code</summary>

```python
equity_quality = ts_fill(free_cash_flow) / at_zero2nan(ts_fill(total_assets))
quality_smooth = ts_mean_exp(ts_norm(equity_quality, 90), 20, 0.1)


macro_regime = ts_diff(close_vix, 21) # replaces nonexistent us_10y_treasury_rate; 2D/daily
regime_sign = np.sign(macro_regime) # replaces nonexistent ts_sign


raw_signal = at_nan2zero(cs_zscore(quality_smooth)) * regime_sign
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(raw_signal)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:630ff650c0d744c5b99966cc90959c58 -->
<!-- alpha-meta:{"uuid":"630ff650c0d744c5b99966cc90959c58","simulatedOn":"October 5, 2026 at 23:30:28","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 674518

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.035 | 0.051 | 0.771 | 26.2 | 0.04 | 1.00x1.00 | 775x775 | 508 | 223 |

<details><summary>Code</summary>

```python
rev = -cs_rank(ts_mean((close - open) / at_zero2nan(open), 3))
alpha = cs_scale(cs_indneut(rev, industry))
```

</details>

---

<!-- alpha-tracker:uuid:f7b1e4bc1aa7424cb4f2b81580ec6808 -->
<!-- alpha-meta:{"uuid":"f7b1e4bc1aa7424cb4f2b81580ec6808","simulatedOn":"October 5, 2026 at 23:29:57","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 674506

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.035 | 0.051 | 0.771 | 26.2 | 0.04 | 1.00x1.00 | 775x775 | 508 | 223 |

<details><summary>Code</summary>

```python
rev = -cs_rank(ts_mean((close - open) / at_zero2nan(open), 3))
alpha = cs_scale(cs_indneut(rev, industry))
```

</details>

---

<!-- alpha-tracker:uuid:6b003351dba34768a718005b4a888b22 -->
<!-- alpha-meta:{"uuid":"6b003351dba34768a718005b4a888b22","simulatedOn":"October 5, 2026 at 23:27:38","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 674447

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.037 | 0.055 | 0.803 | 26.7 | 0.041 | 0.98x0.98 | 756x756 | 508 | 224 |

<details><summary>Code</summary>

```python
opex_w = np.exp(-((days_until_next_monthly_options_expiration - 1.0) ** 2) / (2 * 1.5 ** 2))
rev = -cs_rank(ts_mean((close - open) / at_zero2nan(open), 3))
alpha = cs_scale(cs_indneut(rev * opex_w, industry))
```

</details>

---

<!-- alpha-tracker:uuid:70d24540daad4823bfe664ef4fc9d987 -->
<!-- alpha-meta:{"uuid":"70d24540daad4823bfe664ef4fc9d987","simulatedOn":"October 5, 2026 at 23:26:56","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 674430

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.003 | 0.002 | 0.111 | 9 | 0.01 | 0.96x0.96 | 309x330 | 270 | 143 |

<details><summary>Code</summary>

```python
# 6. FOMC window x short high leverage
fomc_w = np.exp(-((days_since_last_fomc_meeting - 3.0) ** 2) / (2 * 2.0 ** 2))
leverage = cs_rank(ts_norm(ts_fill(net_debt_to_shareholders_equity), 100))
alpha = cs_scale(cs_indneut(-leverage * fomc_w, industry))
```

</details>

---

<!-- alpha-tracker:uuid:38e76852246a4282a36996b9b1a28916 -->
<!-- alpha-meta:{"uuid":"38e76852246a4282a36996b9b1a28916","simulatedOn":"October 5, 2026 at 23:26:08","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 674402

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.042 | 0.045 | 1.151 | 41 | 0.04 | 0.93x0.93 | 773x774 | 120 | 57 |

<details><summary>Code</summary>

```python
spx_mom = ts_norm(ret1_spx, 60)
spx_beta = ts_corr_binary(ret1, ret1_spx, 120)
alpha = cs_scale(cs_indneut(cs_rank(spx_beta) * spx_mom, industry))
```

</details>

---

<!-- alpha-tracker:uuid:12c59fbf1db741f09c7dd61a55d2bf3f -->
<!-- alpha-meta:{"uuid":"12c59fbf1db741f09c7dd61a55d2bf3f","simulatedOn":"October 5, 2026 at 23:24:44","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 674369

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.022 | 0.024 | 0.063 | 34.7 | 0.086 | 1.00x1.00 | 258x255 | 627 | 254 |

<details><summary>Code</summary>

```python
w = ts_rank(close_vix, 250)
cov = cs_rank(cs_rank(ts_fill(times_interest_earned_ratio)) + cs_rank(ts_fill(cash_flow_to_interest_expense_ratio)))
val = cs_rank(earnings_yield)
alpha = cs_scale(cs_indneut(w * cov + (1 - w) * val, industry))
```

</details>

---

<!-- alpha-tracker:uuid:aa15da1f3e0b4f6fb4c525a06d41c725 -->
<!-- alpha-meta:{"uuid":"aa15da1f3e0b4f6fb4c525a06d41c725","simulatedOn":"October 5, 2026 at 23:23:18","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 674334

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.036 | 0.035 | 0.051 | 31.4 | 0.161 | 1.00x1.00 | 280x277 | 343 | 215 |

<details><summary>Code</summary>

```python
lvl = cs_rank(ts_fill(times_interest_earned_ratio)) + cs_rank(ts_fill(cash_flow_to_interest_expense_ratio))
chg = cs_rank(ts_norm(ts_fill(times_interest_earned_ratio), 250)) + cs_rank(ts_norm(ts_fill(cash_flow_to_interest_expense_ratio), 250))
alpha = cs_scale(cs_indneut(cs_rank(lvl) + cs_rank(chg), industry))
```

</details>

---

<!-- alpha-tracker:uuid:b2fb9466c9cf4db8b4f72bc02d786e98 -->
<!-- alpha-meta:{"uuid":"b2fb9466c9cf4db8b4f72bc02d786e98","simulatedOn":"October 5, 2026 at 23:22:40","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 674318

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.04 | 0.027 | 0.06 | 7.4 | 0.165 | 1.00x1.00 | 284x272 | 396 | 248 |

<details><summary>Code</summary>

```python
tie = ts_norm(cs_rank(ts_fill(times_interest_earned_ratio)), 250)
cfi = ts_norm(cs_rank(ts_fill(cash_flow_to_interest_expense_ratio)), 250)
alpha = cs_scale(cs_indneut(cs_rank(tie + cfi), industry))
```

</details>

---

<!-- alpha-tracker:uuid:e516966fbe3a4e82b4fdc88b60685a16 -->
<!-- alpha-meta:{"uuid":"e516966fbe3a4e82b4fdc88b60685a16","simulatedOn":"October 5, 2026 at 23:22:07","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 674301

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.022 | 0.026 | 0.036 | 44.2 | 0.115 | 1.00x1.00 | 276x281 | 261 | 168 |

<details><summary>Code</summary>

```python
cov = cs_rank(ts_fill(times_interest_earned_ratio)) + cs_rank(ts_fill(cash_flow_to_interest_expense_ratio))
alpha = cs_scale(cs_indneut(cov, industry))
```

</details>

---

<!-- alpha-tracker:uuid:95039fb7033e47d98394f714f8560949 -->
<!-- alpha-meta:{"uuid":"95039fb7033e47d98394f714f8560949","simulatedOn":"October 5, 2026 at 23:14:54","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 674119

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.044 | 0.03 | 0.073 | 8.9 | 0.163 | 0.99x0.99 | 272x283 | 283 | 146 |

<details><summary>Code</summary>

```python
coverage = cs_rank(ts_norm(ts_fill(times_interest_earned_ratio), 100)) + \
           cs_rank(ts_norm(ts_fill(cash_flow_to_interest_expense_ratio), 100))
vix_regime = ts_norm(close_vix, 20)
alpha = cs_scale(cs_indneut(coverage * vix_regime, industry))
```

</details>

---

<!-- alpha-tracker:uuid:4ece3973deea404e836a65175a3e1223 -->
<!-- alpha-meta:{"uuid":"4ece3973deea404e836a65175a3e1223","simulatedOn":"October 5, 2026 at 23:14:02","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 674094

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.001 | 0.001 | 1.183 | 39.3 | 0.001 | 0.91x0.91 | 775x772 | 102 | 45 |

<details><summary>Code</summary>

```python
gold_mom = ts_norm(ret1_gld, 60)
gold_beta = ts_corr_binary(ret1, ret1_gld, 120)
alpha = cs_scale(cs_indneut(cs_rank(gold_beta) * gold_mom, industry))
```

</details>

---

<!-- alpha-tracker:uuid:d1f798dbdc814586abe818573bdc9bf4 -->
<!-- alpha-meta:{"uuid":"d1f798dbdc814586abe818573bdc9bf4","simulatedOn":"October 5, 2026 at 23:11:31","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 674030

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.02 | 0.02 | 0.05 | 38.5 | 0.089 | 1.00x1.00 | 606x605 | 631 | 348 |

<details><summary>Code</summary>

```python
vix = cs_rank(ts_mean_exp(-ts_corr_binary(ret1, ret1_vix, 120), 20, 0.1))
val = cs_rank(earnings_yield)
alpha = cs_scale(cs_indneut(cs_rank(0.5 * vix + 0.5 * val), industry))
```

</details>

---

<!-- alpha-tracker:uuid:ea7cd8f6a4b1481ab8be53b709ec436a -->
<!-- alpha-meta:{"uuid":"ea7cd8f6a4b1481ab8be53b709ec436a","simulatedOn":"October 5, 2026 at 23:05:49","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 673864

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.05 | 0.054 | 0.066 | 24.3 | 0.193 | 1.00x1.00 | 774x773 | 860 | 338 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(-ts_corr_binary(ret1, ret1_vix, 180)), industry)) - cs_scale(cs_indneut(cs_rank(-ts_corr_binary(ret1, ret1_spx, 180)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:0da8baa5d9924b2ba09ef6451160b57d -->
<!-- alpha-meta:{"uuid":"0da8baa5d9924b2ba09ef6451160b57d","simulatedOn":"October 5, 2026 at 23:05:01","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 673845

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.045 | 0.048 | 0.08 | 23.7 | 0.16 | 1.00x1.00 | 774x773 | 976 | 364 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(-ts_corr_binary(ret1, ret1_vix, 120)), industry)) - cs_scale(cs_indneut(cs_rank(-ts_corr_binary(ret1, ret1_spx, 120)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:8c3825169a104287bfb2a0056b9cd9e3 -->
<!-- alpha-meta:{"uuid":"8c3825169a104287bfb2a0056b9cd9e3","simulatedOn":"October 5, 2026 at 23:03:37","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 673804

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.044 | 0.046 | 0.108 | 29.5 | 0.133 | 1.00x1.00 | 774x772 | 1110 | 386 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(-ts_corr_binary(ret1, ret1_vix, 60)), industry)) - 0.5 * cs_scale(cs_indneut(cs_rank(-ts_corr_binary(ret1, ret1_spx, 120)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:be98afe2428c4decbfa56d050577223a -->
<!-- alpha-meta:{"uuid":"be98afe2428c4decbfa56d050577223a","simulatedOn":"October 5, 2026 at 23:02:46","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 673783

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.045 | 0.048 | 0.099 | 26.9 | 0.142 | 1.00x1.00 | 774x773 | 1126 | 394 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(-ts_corr_binary(ret1, ret1_vix, 60)), industry)) - cs_scale(cs_indneut(cs_rank(-ts_corr_binary(ret1, ret1_spx, 120)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:2dcb58b6766141f790406c3e4d59657c -->
<!-- alpha-meta:{"uuid":"2dcb58b6766141f790406c3e4d59657c","simulatedOn":"October 5, 2026 at 23:01:48","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 673756

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.004 | 0.002 | 0.726 | 18.8 | 0.004 | 1.00x1.00 | 768x781 | 171 | 59 |

<details><summary>Code</summary>

```python
eps = ts_fill(basic_eps) # quarterly_eps does not exist; basic_eps is closest match
eps_surprise = ts_diff(eps, 63) / at_zero2nan(ts_std(eps, 252))
institutional_flow = ts_mean(volume, 5) / at_zero2nan(ts_mean(volume, 21))


# control turnover on high-turnover leg
flow_smoothed = ts_mean_exp(institutional_flow, 20, 0.1)


# combine by sum, not product
combined = at_zero2nan(at_nan2zero(cs_zscore(eps_surprise)) + at_nan2zero(cs_zscore(flow_smoothed)))


alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(combined)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:7dd843a906ef46dfb28ed507e1a300ff -->
<!-- alpha-meta:{"uuid":"7dd843a906ef46dfb28ed507e1a300ff","simulatedOn":"October 5, 2026 at 22:59:46","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 673712

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.043 | -0.048 | 0.08 | 76.4 | -0.153 | 1.00x1.00 | 773x774 | 964 | 325 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(-ts_corr_binary(ret1, ret1_spx, 120)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:daff3cd64db6420580e23c07ad2d2c98 -->
<!-- alpha-meta:{"uuid":"daff3cd64db6420580e23c07ad2d2c98","simulatedOn":"October 5, 2026 at 22:58:56","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 673687

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.022 | 0.03 | 0.078 | 50.6 | 0.079 | 1.00x1.00 | 775x773 | 1043 | 407 |

<details><summary>Code</summary>

```python
s = cs_rank(-ts_corr_binary(ret1, ret1_vix, 120)) + 0.5 * cs_rank(-ts_std(ret1, 120))
alpha = cs_scale(cs_indneut(cs_rank(s), industry))
```

</details>

---

<!-- alpha-tracker:uuid:9ebd15a7c6ea4b4ca93fa4bbfbbe16a5 -->
<!-- alpha-meta:{"uuid":"9ebd15a7c6ea4b4ca93fa4bbfbbe16a5","simulatedOn":"October 5, 2026 at 22:57:11","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 673649

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.05 | 0.052 | 0.07 | 26.1 | 0.19 | 1.00x1.00 | 774x773 | 785 | 311 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(-ts_corr_binary(ret1, ret1_vix, 182)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:ab6a8d8b2161423a8771e49cb35105de -->
<!-- alpha-meta:{"uuid":"ab6a8d8b2161423a8771e49cb35105de","simulatedOn":"October 5, 2026 at 22:56:34","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 673633

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.046 | 0.048 | 0.062 | 27.9 | 0.184 | 1.00x1.00 | 774x773 | 640 | 302 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(-ts_corr_binary(ret1, ret1_vix, 250)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:c2d959f665a34aeb8e131bec2e50771e -->
<!-- alpha-meta:{"uuid":"c2d959f665a34aeb8e131bec2e50771e","simulatedOn":"October 5, 2026 at 22:55:30","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 673606

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.05 | 0.052 | 0.071 | 25.6 | 0.19 | 1.00x1.00 | 774x773 | 787 | 312 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(-ts_corr_binary(ret1, ret1_vix, 180)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:a0df5c06d78242f3848de08ba234969e -->
<!-- alpha-meta:{"uuid":"a0df5c06d78242f3848de08ba234969e","simulatedOn":"October 5, 2026 at 22:54:56","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 673587

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.046 | 0.047 | 0.085 | 25.2 | 0.157 | 1.00x1.00 | 775x772 | 903 | 332 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(-ts_corr_binary(ret1, ret1_vix, 120)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:a726b4cba5874786b0e4781fa04594cb -->
<!-- alpha-meta:{"uuid":"a726b4cba5874786b0e4781fa04594cb","simulatedOn":"October 5, 2026 at 22:51:45","settings":{"delay":null,"lookback":"120","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 673510

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.041 | 0.042 | 0.126 | 30.6 | 0.116 | 1.00x1.00 | 774x772 | 1092 | 383 |

<details><summary>Code</summary>

```python
lookback = 120
alpha = cs_scale(cs_indneut(cs_rank(-ts_corr_binary(ret1, ret1_vix, 60)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:5864d5c73fdd4a1c99565bc37e5a0e9c -->
<!-- alpha-meta:{"uuid":"5864d5c73fdd4a1c99565bc37e5a0e9c","simulatedOn":"October 5, 2026 at 22:50:55","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 673491

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.041 | 0.042 | 0.126 | 30.6 | 0.116 | 1.00x1.00 | 774x772 | 1092 | 383 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(-ts_corr_binary(ret1, ret1_vix, 60)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:7a0fdd7cf41c42d89a31c7d802a4b103 -->
<!-- alpha-meta:{"uuid":"7a0fdd7cf41c42d89a31c7d802a4b103","simulatedOn":"October 5, 2026 at 22:48:42","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 673423

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.145 | 0.098 | 0.145 | 5.3 | 0.382 | 1.00x1.00 | 774x776 | 1916 | 820 |

<details><summary>Code</summary>

```python
shares_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_std(ts_fill(shsout), 126)), industry))))


cash_debt_mix = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * (at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-1.0 * at_signlog(ts_zscore(ts_fill(net_income), 15)), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))), industry))))


earnings_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_fill(operating_income)) / at_zero2nan(ts_fill(trailing_12_month_diluted_eps)), 0.02, False))), industry))))


debt_intraday = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(total_debt), 21), 8), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 3, 0.50), 15, 0.13) * (return_first_hour * return_last_hour), 15, 0.13), 0.02, False))), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(total_debt), 42), 42)), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * cs_rank(volume / at_zero2nan(ts_fill(mktcap))), industry)))), industry))))


combo = shares_signal + cash_debt_mix + earnings_signal + debt_intraday
alpha = cs_scale(cs_indneut(ts_mean_exp(combo, 5, 0.3), industry))
```

</details>

---

<!-- alpha-tracker:uuid:24e2e3685c8d415eaa9e0f89694cb253 -->
<!-- alpha-meta:{"uuid":"24e2e3685c8d415eaa9e0f89694cb253","simulatedOn":"October 5, 2026 at 22:46:40","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 673389

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.166 | 0.114 | 0.27 | 5.2 | 0.319 | 1.00x1.00 | 773x776 | 996 | 426 |

<details><summary>Code</summary>

```python
shares_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_std(ts_fill(shsout), 126)), industry))))


cash_debt_mix = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * (at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-1.0 * at_signlog(ts_zscore(ts_fill(net_income), 15)), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))), industry))))


earnings_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_fill(operating_income)) / at_zero2nan(ts_fill(trailing_12_month_diluted_eps)), 0.02, False))), industry))))


debt_intraday = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(total_debt), 21), 8), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 3, 0.50), 15, 0.13) * (return_first_hour * return_last_hour), 15, 0.13), 0.02, False))), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(total_debt), 42), 42)), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * cs_rank(volume / at_zero2nan(ts_fill(mktcap))), industry)))), industry))))


alpha = cs_scale(cs_indneut(shares_signal + cash_debt_mix + earnings_signal + debt_intraday, industry))
```

</details>

---

<!-- alpha-tracker:uuid:aaa3a8f3baed44ed8c3d0919bd7e80dd -->
<!-- alpha-meta:{"uuid":"aaa3a8f3baed44ed8c3d0919bd7e80dd","simulatedOn":"October 5, 2026 at 21:30:49","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 660017

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.09 | 0.068 | 0.343 | 9.7 | 0.153 | 1.00x1.00 | 772x777 | 852 | 361 |

<details><summary>Code</summary>

```python
shares_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_std(ts_fill(shsout), 126)), industry))))


cash_debt_mix = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * (at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-1.0 * at_signlog(ts_zscore(ts_fill(net_income), 15)), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))), industry))))


earnings_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_fill(operating_income)) / at_zero2nan(ts_fill(trailing_12_month_diluted_eps)), 0.02, False))), industry))))


debt_intraday = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(total_debt), 21), 8), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 3, 0.50), 15, 0.13) * (return_first_hour * return_last_hour), 15, 0.13), 0.02, False))), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(total_debt), 42), 42)), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * cs_rank(volume / at_zero2nan(ts_fill(mktcap))), industry)))), industry))))


alpha = cs_scale(cs_indneut(shares_signal + cash_debt_mix + earnings_signal + debt_intraday, industry))
```

</details>

---

<!-- alpha-tracker:uuid:f14ce4c8c17c47e39273db3da3fc8e0d -->
<!-- alpha-meta:{"uuid":"f14ce4c8c17c47e39273db3da3fc8e0d","simulatedOn":"October 5, 2026 at 18:24:11","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 660012

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.088 | 0.051 | 0.215 | 5.6 | 0.19 | 0.97x0.97 | 411x409 | 318 | 135 |

<details><summary>Code</summary>

```python
liquidity_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_and_equivalents_to_total_liabilities_pct), 21, 0.10), 42), 126), 63) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 0.02, False))), industry))))


cash_debt_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(at_signlog(ts_norm(ts_delay(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10)), 42)), industry))))


alpha = cs_scale(cs_indneut(liquidity_signal - cash_debt_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:39d763cb94464922b4f66f21ae0694c6 -->
<!-- alpha-meta:{"uuid":"39d763cb94464922b4f66f21ae0694c6","simulatedOn":"October 5, 2026 at 18:08:48","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 660009

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.09 | 0.071 | 0.277 | 8.7 | 0.172 | 1.00x1.00 | 774x776 | 869 | 365 |

<details><summary>Code</summary>

```python
shares_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_std(ts_fill(shsout), 126)), industry))))


inventory_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_delay(ts_mean_exp(-1.0 * ts_fill(inventories), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)), industry))))


debt_intraday = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(total_debt), 21), 8), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 3, 0.50), 15, 0.13) * (return_first_hour * return_last_hour), 15, 0.13), 0.02, False))), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(total_debt), 42), 42)), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * cs_rank(volume / at_zero2nan(ts_fill(mktcap))), industry)))), industry))))


expense_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_rank(ts_mean_exp(ts_fill(general_and_admin_expense), 3, 0.50), 250) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


alpha = cs_scale(cs_indneut(shares_signal + inventory_signal + debt_intraday + expense_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:e8a85d7bb87948bd86372d4b454653a4 -->
<!-- alpha-meta:{"uuid":"e8a85d7bb87948bd86372d4b454653a4","simulatedOn":"October 5, 2026 at 15:38:18","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 660007

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.074 | 0.069 | 0.43 | 11.9 | 0.113 | 1.00x1.00 | 768x781 | 711 | 295 |

<details><summary>Code</summary>

```python
cash_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry))))


income_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-1.0 * at_signlog(ts_zscore(ts_fill(net_income), 15)), 0.02, False))), industry))))


intraday_factor = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))


debt_momentum = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(total_debt), 21), 8), 0.02, False))), industry))))


intraday_reversal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 3, 0.50), 15, 0.13) * (return_first_hour * return_last_hour), 15, 0.13), 0.02, False))), industry))))


debt_trend = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(total_debt), 42), 42)), industry))))


volume_value = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * cs_rank(volume / at_zero2nan(ts_fill(mktcap))), industry))))


earnings_quality = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_fill(operating_income)) / at_zero2nan(ts_fill(trailing_12_month_diluted_eps)), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(-(cash_debt + income_signal + intraday_factor) + (-debt_momentum + intraday_reversal - debt_trend - volume_value) + earnings_quality, industry))
```

</details>

---

<!-- alpha-tracker:uuid:252e3cc4e0634448bc8ded86edc72355 -->
<!-- alpha-meta:{"uuid":"252e3cc4e0634448bc8ded86edc72355","simulatedOn":"October 5, 2026 at 15:00:47","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 660003

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.114 | 0.063 | 0.177 | 4.9 | 0.27 | 1.00x1.00 | 527x521 | 520 | 242 |

<details><summary>Code</summary>

```python
balance_factor = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt), 10), 126), 42), 126), 5) * ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63), 21), 42)), industry))))


accrual_factor = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-ts_delay((ts_fill(net_income) - ts_fill(cash_from_operations)) / at_zero2nan(ts_fill(total_assets)), 5), 0.02, False))) + at_nan2zero(cs_zscore(cs_winsor(-ts_delay(((ts_fill(total_assets) - ts_fill(cash_and_short_term_investments)) - (ts_fill(total_liabilities) - at_nan2zero(ts_fill(long_term_borrowings)))) / at_zero2nan(ts_delay(ts_fill(total_assets), 250)), 5), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(balance_factor + cash_generation + accrual_factor, industry))
```

</details>

---

<!-- alpha-tracker:uuid:6903a6eb35454d0387232ba7f6365c6b -->
<!-- alpha-meta:{"uuid":"6903a6eb35454d0387232ba7f6365c6b","simulatedOn":"October 5, 2026 at 14:41:32","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 660000

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.088 | 0.05 | 0.212 | 6.8 | 0.192 | 0.99x0.99 | 391x388 | 322 | 131 |

<details><summary>Code</summary>

```python
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10)), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42)), industry))))


alpha = cs_scale(cs_indneut(liability_cashflow + cash_generation, industry))
```

</details>

---

<!-- alpha-tracker:uuid:8404a251397845018de5abb707928c2a -->
<!-- alpha-meta:{"uuid":"8404a251397845018de5abb707928c2a","simulatedOn":"October 5, 2026 at 14:23:02","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 659999

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.089 | 0.062 | 0.238 | 16 | 0.182 | 0.96x0.96 | 505x500 | 346 | 119 |

<details><summary>Code</summary>

```python
asset_liquidity = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_fill(current_assets_to_total_assets_ratio), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


price_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_sum(ts_mean_exp((high - low) / at_zero2nan(close), 10, 0.20), 21) * ts_fill(cash_generation_to_cash_requirements_ratio), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(asset_liquidity - price_cashflow, industry))
```

</details>

---

<!-- alpha-tracker:uuid:689478550bf84d7cba0306fe491992bb -->
<!-- alpha-meta:{"uuid":"689478550bf84d7cba0306fe491992bb","simulatedOn":"October 5, 2026 at 14:07:09","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 659997

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.078 | 0.043 | 0.298 | 5.3 | 0.143 | 1.00x1.00 | 443x435 | 299 | 138 |

<details><summary>Code</summary>

```python
cashflow_timing = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_delay(ts_mean_exp(ts_norm(ts_mean(ts_mean_exp(ts_sum(ts_fill(cash_ratio) + ts_fill(income_tax_expenses), 250), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)), industry))))


cash_tax_level = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(cash_ratio + income_tax_expenses, 126) + cash_and_investments_to_current_assets_pct, 21)), industry))))


alpha = cs_scale(cs_indneut(cashflow_timing + cash_tax_level, industry))
```

</details>

---

<!-- alpha-tracker:uuid:f72cb8542a974e73b8f5cf4cbf01ae51 -->
<!-- alpha-meta:{"uuid":"f72cb8542a974e73b8f5cf4cbf01ae51","simulatedOn":"October 5, 2026 at 13:36:50","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 659992

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.084 | 0.059 | 0.327 | 6.2 | 0.146 | 0.99x0.99 | 338x335 | 375 | 147 |

<details><summary>Code</summary>

```python
return_quality = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ret20 * (at_signlog(ret20 * ts_fill(return_on_assets)) / at_zero2nan(ts_fill(cash_generation_to_cash_requirements_ratio)))), industry))))


cashflow_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 21), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(return_quality + cashflow_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:f0d2cea7e4b945c0a9684f2e6767defc -->
<!-- alpha-meta:{"uuid":"f0d2cea7e4b945c0a9684f2e6767defc","simulatedOn":"October 5, 2026 at 13:27:21","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 659965

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.143 | 0.09 | 0.296 | 8.2 | 0.264 | 1.00x1.00 | 776x774 | 726 | 272 |

<details><summary>Code</summary>

```python
idiosyncratic_mix = at_nan2zero(cs_zscore(cs_scale(cs_indneut(ts_mean(at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * (return_first_hour * return_last_hour), 15, 0.13)), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(at_signlog(ts_fill(operating_income_growth))), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp((information_ratio_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 5, 0.40)) * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry)))), industry)))), 3), industry))))


cash_assets = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_fill(cash_to_total_assets_ratio), 5), 10), 8), 0.02, False))), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ret20 * ts_fill(cash_generation_to_cash_requirements_ratio)), industry))))


asset_equity = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_diff(ts_norm(ts_norm(ts_fill(asset_to_equity_ratio), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 1) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


price_skew = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_skew(ts_rank(ts_norm(close / ts_max(high, 250), 10), 126), 250)), industry))))


alpha = cs_scale(cs_indneut(idiosyncratic_mix + cash_assets + cash_generation + asset_equity + price_skew, industry))
```

</details>

---

<!-- alpha-tracker:uuid:0365d8913c704ae18ccd3ac81acb6a77 -->
<!-- alpha-meta:{"uuid":"0365d8913c704ae18ccd3ac81acb6a77","simulatedOn":"October 5, 2026 at 13:26:20","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 659945

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.166 | 0.114 | 0.27 | 5.2 | 0.319 | 1.00x1.00 | 773x776 | 996 | 426 |

<details><summary>Code</summary>

```python
shares_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_std(ts_fill(shsout), 126)), industry))))


cash_debt_mix = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * (at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-1.0 * at_signlog(ts_zscore(ts_fill(net_income), 15)), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))), industry))))


earnings_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_fill(operating_income)) / at_zero2nan(ts_fill(trailing_12_month_diluted_eps)), 0.02, False))), industry))))


debt_intraday = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(total_debt), 21), 8), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 3, 0.50), 15, 0.13) * (return_first_hour * return_last_hour), 15, 0.13), 0.02, False))), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(total_debt), 42), 42)), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * cs_rank(volume / at_zero2nan(ts_fill(mktcap))), industry)))), industry))))


alpha = cs_scale(cs_indneut(shares_signal + cash_debt_mix + earnings_signal + debt_intraday, industry))
```

</details>

---

<!-- alpha-tracker:uuid:688f636a6b7f48dbab7540825857223c -->
<!-- alpha-meta:{"uuid":"688f636a6b7f48dbab7540825857223c","simulatedOn":"October 5, 2026 at 13:25:20","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 659918

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.151 | 0.109 | 0.234 | 6.6 | 0.313 | 1.00x1.00 | 774x775 | 894 | 380 |

<details><summary>Code</summary>

```python
shares_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_std(ts_fill(shsout), 126)), industry))))


inventory_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_delay(ts_mean_exp(-1.0 * ts_fill(inventories), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)), industry))))


debt_intraday = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(total_debt), 21), 8), 0.02, False))), industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 3, 0.50), 15, 0.13) * (return_first_hour * return_last_hour), 15, 0.13), 0.02, False))), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(total_debt), 42), 42)), industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * cs_rank(volume / at_zero2nan(ts_fill(mktcap))), industry)))), industry))))


expense_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_rank(ts_mean_exp(ts_fill(general_and_admin_expense), 3, 0.50), 250) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


alpha = cs_scale(cs_indneut(shares_signal + inventory_signal + debt_intraday + expense_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:55c8d6d6e38d48b58b2392b13a24e11b -->
<!-- alpha-meta:{"uuid":"55c8d6d6e38d48b58b2392b13a24e11b","simulatedOn":"October 5, 2026 at 13:24:42","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 659904

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.119 | 0.102 | 0.353 | 8.9 | 0.201 | 1.00x1.00 | 769x781 | 811 | 332 |

<details><summary>Code</summary>

```python
cash_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry))))


income_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-1.0 * at_signlog(ts_zscore(ts_fill(net_income), 15)), 0.02, False))), industry))))


intraday_factor = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))


debt_momentum = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(total_debt), 21), 8), 0.02, False))), industry))))


intraday_reversal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 3, 0.50), 15, 0.13) * (return_first_hour * return_last_hour), 15, 0.13), 0.02, False))), industry))))


debt_trend = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(total_debt), 42), 42)), industry))))


volume_value = at_nan2zero(cs_zscore(cs_scale(cs_indneut(-1.0 * cs_rank(volume / at_zero2nan(ts_fill(mktcap))), industry))))


earnings_quality = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_fill(operating_income)) / at_zero2nan(ts_fill(trailing_12_month_diluted_eps)), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(-(cash_debt + income_signal + intraday_factor) + (-debt_momentum + intraday_reversal - debt_trend - volume_value) + earnings_quality, industry))
```

</details>

---

<!-- alpha-tracker:uuid:b885a6a13e99489aba42e416aec0df3e -->
<!-- alpha-meta:{"uuid":"b885a6a13e99489aba42e416aec0df3e","simulatedOn":"October 5, 2026 at 13:21:43","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 659844

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.121 | 0.064 | 0.159 | 4.9 | 0.303 | 1.00x1.00 | 584x578 | 531 | 240 |

<details><summary>Code</summary>

```python
balance_factor = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt), 10), 126), 42), 126), 5) * ts_fill(cash_and_investments_to_current_assets_pct), 10)), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63), 21), 42)), industry))))


accrual_factor = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-ts_delay((ts_fill(net_income) - ts_fill(cash_from_operations)) / at_zero2nan(ts_fill(total_assets)), 5), 0.02, False))) + at_nan2zero(cs_zscore(cs_winsor(-ts_delay(((ts_fill(total_assets) - ts_fill(cash_and_short_term_investments)) - (ts_fill(total_liabilities) - at_nan2zero(ts_fill(long_term_borrowings)))) / at_zero2nan(ts_delay(ts_fill(total_assets), 250)), 5), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(balance_factor + cash_generation + accrual_factor, industry))
```

</details>

---

<!-- alpha-tracker:uuid:4ab193a37dd949a38d22280e9b4aad82 -->
<!-- alpha-meta:{"uuid":"4ab193a37dd949a38d22280e9b4aad82","simulatedOn":"October 5, 2026 at 13:20:46","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 659817

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.091 | 0.05 | 0.21 | 4.7 | 0.198 | 1.00x1.00 | 423x421 | 337 | 131 |

<details><summary>Code</summary>

```python
liability_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(cash_flow_to_total_liabilities) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 10)), industry))))


cash_generation = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 63), 42)), industry))))


alpha = cs_scale(cs_indneut(liability_cashflow + cash_generation, industry))
```

</details>

---

<!-- alpha-tracker:uuid:cce7e7effc5d437183603d6c90fd4f3d -->
<!-- alpha-meta:{"uuid":"cce7e7effc5d437183603d6c90fd4f3d","simulatedOn":"October 5, 2026 at 13:17:06","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 659732

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.096 | 0.064 | 0.234 | 11.4 | 0.198 | 0.99x0.99 | 528x520 | 363 | 133 |

<details><summary>Code</summary>

```python
asset_liquidity = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_fill(current_assets_to_total_assets_ratio), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


price_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_sum(ts_mean_exp((high - low) / at_zero2nan(close), 10, 0.20), 21) * ts_fill(cash_generation_to_cash_requirements_ratio), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(asset_liquidity - price_cashflow, industry))
```

</details>

---

<!-- alpha-tracker:uuid:fda3c40cabb84c1490aa774037855c27 -->
<!-- alpha-meta:{"uuid":"fda3c40cabb84c1490aa774037855c27","simulatedOn":"October 5, 2026 at 13:16:13","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 659703

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.089 | 0.059 | 0.316 | 5.7 | 0.159 | 0.99x0.99 | 373x370 | 422 | 156 |

<details><summary>Code</summary>

```python
return_quality = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ret20 * (at_signlog(ret20 * ts_fill(return_on_assets)) / at_zero2nan(ts_fill(cash_generation_to_cash_requirements_ratio)))), industry))))


cashflow_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 21), 21), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(return_quality + cashflow_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:b3cde24baf404ecb87cdb5fe81ce707b -->
<!-- alpha-meta:{"uuid":"b3cde24baf404ecb87cdb5fe81ce707b","simulatedOn":"October 5, 2026 at 13:00:18","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 659031

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.028 | 0.02 | 0.046 | 11.3 | 0.128 | 0.96x0.96 | 456x534 | 205 | 152 |

<details><summary>Code</summary>

```python
earnings_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_fill(operating_income)) / at_zero2nan(ts_fill(trailing_12_month_diluted_eps)), 0.02, False))), industry))))
alpha = cs_scale(cs_indneut(earnings_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:693b5dfc97504630803562cdde3a6aef -->
<!-- alpha-meta:{"uuid":"693b5dfc97504630803562cdde3a6aef","simulatedOn":"October 5, 2026 at 12:53:35","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 658963

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.041 | 0.023 | 0.044 | 9.7 | 0.193 | 1.00x1.00 | 638x638 | 750 | 450 |

<details><summary>Code</summary>

```python
cash_gap = at_nan2zero(cs_zscore(cs_winsor(cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps)), 0.02, False)))
asset_gap = at_nan2zero(cs_zscore(cs_rank(ts_mean_exp(ts_norm(ts_fill(total_assets), 126), 10, 0.10))))
w = 0.6
alpha = cs_scale(cs_indneut(w * cash_gap + (1 - w) * asset_gap, industry))
```

</details>

---

<!-- alpha-tracker:uuid:d03b2a1ff8c54d789c07803012e8fe88 -->
<!-- alpha-meta:{"uuid":"d03b2a1ff8c54d789c07803012e8fe88","simulatedOn":"October 5, 2026 at 12:50:52","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 658865

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.084 | 0.058 | 0.042 | 7.7 | 0.412 | 0.98x0.98 | 511x585 | 236 | 150 |

<details><summary>Code</summary>

```python
earnings_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_fill(operating_income)) / at_zero2nan(ts_fill(trailing_12_month_diluted_eps)), 0.02, False))), industry))))
alpha = cs_scale(cs_indneut(earnings_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:d6e7ffcd6b174fa3b57573fabde4353e -->
<!-- alpha-meta:{"uuid":"d6e7ffcd6b174fa3b57573fabde4353e","simulatedOn":"October 5, 2026 at 12:50:41","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 658853

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.033 | 0.019 | 0.048 | 17.1 | 0.152 | 1.00x1.00 | 523x522 | 607 | 397 |

<details><summary>Code</summary>

```python
cash_gap = at_nan2zero(cs_zscore(cs_winsor(cs_rank(ts_fill(cash_from_operations) / ts_fill(total_assets)) - cs_rank(ts_fill(earnings_yield)), 0.02, False)))
asset_gap = at_nan2zero(cs_zscore(cs_rank(ts_mean_exp(ts_norm(ts_fill(total_assets) / ts_fill(current_assets_report), 126), 21, 0.10)) - cs_rank(ts_fill(cash_and_investments_to_current_assets_pct))))
w = 0.6
alpha = cs_scale(cs_indneut(w * cash_gap + (1 - w) * asset_gap, industry))
```

</details>

---

<!-- alpha-tracker:uuid:749dc60b09cb4400babcc5223ce1fca4 -->
<!-- alpha-meta:{"uuid":"749dc60b09cb4400babcc5223ce1fca4","simulatedOn":"October 5, 2026 at 12:49:49","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 658833

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.077 | 0.058 | 0.404 | 20 | 0.12 | 0.83x0.83 | 554x406 | 226 | 83 |

<details><summary>Code</summary>

```python
balance_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_fill(current_assets_to_total_assets_ratio), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))
alpha = cs_scale(cs_indneut(balance_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:5ff34f514cd044e39a32fe7dd5e62e53 -->
<!-- alpha-meta:{"uuid":"5ff34f514cd044e39a32fe7dd5e62e53","simulatedOn":"October 5, 2026 at 12:48:27","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 658785

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.054 | 0.037 | 0.393 | 11.8 | 0.087 | 1.00x1.00 | 774x776 | 515 | 235 |

<details><summary>Code</summary>

```python
intraday_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))
alpha = cs_scale(cs_indneut(-intraday_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:382783e97f2e4ad4842c1d93da8ab9e9 -->
<!-- alpha-meta:{"uuid":"382783e97f2e4ad4842c1d93da8ab9e9","simulatedOn":"October 5, 2026 at 11:24:50","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 656103

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.067 | 0.037 | 0.087 | 7 | 0.229 | 1.00x1.00 | 512x511 | 592 | 282 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


w = 0.6   # = IR_A / (IR_A + IR_B) from step 1
alpha = cs_scale(cs_indneut(w * cash_gap + (1 - w) * asset_gap, industry))
# alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:233a96877f6549338184e54267f6e96a -->
<!-- alpha-meta:{"uuid":"233a96877f6549338184e54267f6e96a","simulatedOn":"October 5, 2026 at 11:09:59","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 656069

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.099 | 0.053 | 0.086 | 6.1 | 0.336 | 1.00x1.00 | 550x550 | 594 | 267 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


w = 0.6   # = IR_A / (IR_A + IR_B) from step 1
alpha = cs_scale(cs_indneut(w * cash_gap + (1 - w) * asset_gap, industry))
# alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:6a64bf1b0fb643d598a7008c1ab7c418 -->
<!-- alpha-meta:{"uuid":"6a64bf1b0fb643d598a7008c1ab7c418","simulatedOn":"October 5, 2026 at 11:05:00","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 655903

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.08 | 0.041 | 0.094 | 5.8 | 0.26 | 1.00x1.00 | 506x506 | 582 | 251 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


w = 0.6   # = IR_A / (IR_A + IR_B) from step 1
alpha = cs_scale(cs_indneut(w * cash_gap + (1 - w) * asset_gap, subindustry))
# alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:20fc3aa99f2246259efd70ea949cc0cd -->
<!-- alpha-meta:{"uuid":"20fc3aa99f2246259efd70ea949cc0cd","simulatedOn":"October 5, 2026 at 11:01:43","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 655798

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.099 | 0.053 | 0.086 | 6.1 | 0.336 | 1.00x1.00 | 550x550 | 594 | 267 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = 0.6*cash_gap + 0.4*asset_gap
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:06d1dbad9b0d4816a3129044cfc694d9 -->
<!-- alpha-meta:{"uuid":"06d1dbad9b0d4816a3129044cfc694d9","simulatedOn":"October 5, 2026 at 11:00:11","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 655734

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.098 | 0.053 | 0.082 | 6.3 | 0.344 | 1.00x1.00 | 550x549 | 621 | 282 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = 0.7*cash_gap + 0.4*asset_gap
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:4e999920b2e2434daa043429a0f68c90 -->
<!-- alpha-meta:{"uuid":"4e999920b2e2434daa043429a0f68c90","simulatedOn":"October 5, 2026 at 10:59:19","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 655702

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.093 | 0.051 | 0.103 | 6.3 | 0.291 | 1.00x1.00 | 548x551 | 510 | 222 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = 0.7*cash_gap + 0.9*asset_gap
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:fde33c2d82ce4019864667ce32086e49 -->
<!-- alpha-meta:{"uuid":"fde33c2d82ce4019864667ce32086e49","simulatedOn":"October 5, 2026 at 10:58:39","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 655684

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.093 | 0.052 | 0.068 | 7.3 | 0.358 | 1.00x1.00 | 550x550 | 703 | 326 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = 0.7*cash_gap + 0.25*asset_gap
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:b1a99e52cc1944ed9085671c1f94686a -->
<!-- alpha-meta:{"uuid":"b1a99e52cc1944ed9085671c1f94686a","simulatedOn":"October 5, 2026 at 10:57:59","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 655664

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.087 | 0.049 | 0.109 | 6.6 | 0.264 | 1.00x1.00 | 547x553 | 483 | 210 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = 0.7*cash_gap + 1.35*asset_gap
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:2f29b45dcf6d4106bd929c70a7170378 -->
<!-- alpha-meta:{"uuid":"2f29b45dcf6d4106bd929c70a7170378","simulatedOn":"October 5, 2026 at 10:56:22","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 655632

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.089 | 0.051 | 0.061 | 7.9 | 0.36 | 1.00x1.00 | 550x549 | 732 | 347 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = 1.25*cash_gap + 0.35*asset_gap
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:883d2446c32047aba9b97d61dfadcb09 -->
<!-- alpha-meta:{"uuid":"883d2446c32047aba9b97d61dfadcb09","simulatedOn":"October 5, 2026 at 10:55:40","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 655616

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.098 | 0.053 | 0.079 | 6.4 | 0.349 | 1.00x1.00 | 550x549 | 638 | 291 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = 0.67*cash_gap + 0.35*asset_gap
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:3e9b27f14702495994074728a841b199 -->
<!-- alpha-meta:{"uuid":"3e9b27f14702495994074728a841b199","simulatedOn":"October 5, 2026 at 10:55:02","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 655601

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.098 | 0.053 | 0.078 | 6.5 | 0.35 | 1.00x1.00 | 550x549 | 646 | 294 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = 0.7*cash_gap + 0.35*asset_gap
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:2eecd51d0ea347e1bb6e9d7e2b3afc00 -->
<!-- alpha-meta:{"uuid":"2eecd51d0ea347e1bb6e9d7e2b3afc00","simulatedOn":"October 5, 2026 at 12:39:41","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 655321

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.062 | 0.061 | 0.361 | 16.7 | 0.103 | 0.57x0.57 | 138x130 | 32 | 15 |

<details><summary>Code</summary>

```python
income_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-1.0 * at_signlog(ts_zscore(ts_fill(net_income), 15)), 0.02, False))), industry))))
alpha = cs_scale(cs_indneut(-income_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:a5b8bfbf010a4f63967460f69642ce75 -->
<!-- alpha-meta:{"uuid":"a5b8bfbf010a4f63967460f69642ce75","simulatedOn":"October 5, 2026 at 11:53:47","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 655310

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.064 | 0.043 | 0.146 | 7.4 | 0.166 | 0.99x0.99 | 265x257 | 189 | 81 |

<details><summary>Code</summary>

```python
# cash_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry))))


# income_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-1.0 * at_signlog(ts_zscore(ts_fill(net_income), 15)), 0.02, False))), industry))))


# intraday_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))


# balance_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_fill(current_assets_to_total_assets_ratio), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


# earnings_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_fill(operating_income)) / at_zero2nan(ts_fill(trailing_12_month_diluted_eps)), 0.02, False))), industry))))


cash_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry))))
alpha = cs_scale(cs_indneut(-cash_debt, industry))
```

</details>

---

<!-- alpha-tracker:uuid:7f1a7d9091a945509453780540deec44 -->
<!-- alpha-meta:{"uuid":"7f1a7d9091a945509453780540deec44","simulatedOn":"October 5, 2026 at 10:53:09","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 655104

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.069 | 0.038 | 0.089 | 6.5 | 0.23 | 1.00x1.00 | 511x511 | 582 | 277 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = 0.7*cash_gap + 0.5*asset_gap
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:2f925f38dbbe449db547a70198f59a69 -->
<!-- alpha-meta:{"uuid":"2f925f38dbbe449db547a70198f59a69","simulatedOn":"October 5, 2026 at 10:36:37","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 654977

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.014 | 0.008 | 0.142 | 9.5 | 0.037 | 0.99x0.99 | 496x495 | 366 | 146 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


raw = ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126)- ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)


cr = ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.1), 42)
gap = cs_rank(ts_norm(cr, 126)) - cs_rank(ts_fill(cash_and_investments_to_current_assets_pct))
sig = ts_mean_exp(ts_norm(gap, 21), 20, 0.1)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(sig, 0.02, False))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:d4b97763b7b641719c60662de88874b4 -->
<!-- alpha-meta:{"uuid":"d4b97763b7b641719c60662de88874b4","simulatedOn":"October 5, 2026 at 10:32:57","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 654851

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.034 | 0.022 | 0.127 | 13.2 | 0.096 | 0.97x0.97 | 497x493 | 567 | 242 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


raw = ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126)- ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)


raw2 = ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126)- ts_fill(cash_and_investments_to_current_assets_pct), 21)
sig = ts_mean_exp(raw2, 10, 0.1)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(sig, 0.02, False))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:e08633c63ff74bd6ba055b21ce088089 -->
<!-- alpha-meta:{"uuid":"e08633c63ff74bd6ba055b21ce088089","simulatedOn":"October 5, 2026 at 10:26:40","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 654657

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.043 | 0.028 | 0.213 | 11.2 | 0.094 | 0.97x0.97 | 488x502 | 392 | 142 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


raw = ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126)- ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)


sm = ts_mean_exp(raw, 20, 0.1)           # sweep 10 / 20 / 40
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(sm, 0.02, False))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:9faf180088be4c9597c0ef282464eb14 -->
<!-- alpha-meta:{"uuid":"9faf180088be4c9597c0ef282464eb14","simulatedOn":"October 5, 2026 at 10:24:50","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 654617

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.023 | 0.014 | 0.174 | 14.2 | 0.054 | 0.98x0.98 | 509x482 | 737 | 314 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


raw = ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126)- ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)


sig = at_nan2zero(cs_zscore(cs_winsor(raw, 0.02, False)))
sig = ts_mean_exp(sig, 40, 0.1)          # sweep 10 / 20 / 40
alpha = cs_scale(cs_indneut(sig, industry))
```

</details>

---

<!-- alpha-tracker:uuid:18d6b33b50344127855264f69ac5050b -->
<!-- alpha-meta:{"uuid":"18d6b33b50344127855264f69ac5050b","simulatedOn":"October 5, 2026 at 10:22:13","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 654552

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.025 | 0.015 | 0.183 | 13.6 | 0.058 | 0.98x0.98 | 510x480 | 720 | 312 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


raw = ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126)- ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)


sig = at_nan2zero(cs_zscore(cs_winsor(raw, 0.02, False)))
sig = ts_mean_exp(sig, 20, 0.1)          # sweep 10 / 20 / 40
alpha = cs_scale(cs_indneut(sig, industry))
```

</details>

---

<!-- alpha-tracker:uuid:952cab436a944ce2a3fad5328d1b07d5 -->
<!-- alpha-meta:{"uuid":"952cab436a944ce2a3fad5328d1b07d5","simulatedOn":"October 5, 2026 at 10:21:34","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 654533

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.028 | 0.017 | 0.218 | 19 | 0.06 | 0.96x0.96 | 508x482 | 634 | 255 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


raw = ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126)- ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)


sig = at_nan2zero(cs_zscore(cs_winsor(raw, 0.02, False)))
sig = ts_mean_exp(sig, 10, 0.1)          # sweep 10 / 20 / 40
alpha = cs_scale(cs_indneut(sig, industry))
```

</details>

---

<!-- alpha-tracker:uuid:e7660ae12cda40dc97bb64f85f6d77fc -->
<!-- alpha-meta:{"uuid":"e7660ae12cda40dc97bb64f85f6d77fc","simulatedOn":"October 5, 2026 at 10:18:09","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 654445

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.013 | 0.007 | 0.14 | 13.1 | 0.034 | 0.98x0.98 | 693x691 | 1007 | 431 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


sig = ts_mean_exp(cash_ratio_signal, 40, 0.05)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(sig)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:350e4d57b1e84dba84a846407c265907 -->
<!-- alpha-meta:{"uuid":"350e4d57b1e84dba84a846407c265907","simulatedOn":"October 5, 2026 at 10:06:38","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 653948

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.072 | 0.045 | 0.378 | 20 | 0.116 | 0.88x0.88 | 710x765 | 287 | 108 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(0.001*working_capital + cash_ratio_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:a8e929e6d0b74b988f7ab3d02821e69c -->
<!-- alpha-meta:{"uuid":"a8e929e6d0b74b988f7ab3d02821e69c","simulatedOn":"October 5, 2026 at 09:58:03","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 653855

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.074 | 0.047 | 0.358 | 21.5 | 0.124 | 0.93x0.93 | 714x772 | 287 | 102 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(0.001*working_capital + cash_ratio_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:0427d16e0d3b41a6a7b62f57a9c16c1d -->
<!-- alpha-meta:{"uuid":"0427d16e0d3b41a6a7b62f57a9c16c1d","simulatedOn":"October 5, 2026 at 09:56:30","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 653808

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.011 | 0.007 | 0.024 | 20.1 | 0.073 | 0.84x0.84 | 796x714 | 601 | 469 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(working_capital, industry))
```

</details>

---

<!-- alpha-tracker:uuid:a3e55302f3c241b897714b0cc87d6684 -->
<!-- alpha-meta:{"uuid":"a3e55302f3c241b897714b0cc87d6684","simulatedOn":"October 5, 2026 at 09:55:40","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 653779

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.076 | 0.052 | 0.34 | 22.1 | 0.131 | 0.91x0.91 | 504x485 | 263 | 92 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(cash_ratio_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:1762bbd3d26840e6b54080f9580eb9a7 -->
<!-- alpha-meta:{"uuid":"1762bbd3d26840e6b54080f9580eb9a7","simulatedOn":"October 5, 2026 at 09:54:26","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 653740

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.075 | 0.048 | 0.348 | 21.1 | 0.128 | 0.93x0.93 | 722x778 | 287 | 103 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(0.025*working_capital + cash_ratio_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:ab75c74ffc65439b9b2e44a1b88b81ea -->
<!-- alpha-meta:{"uuid":"ab75c74ffc65439b9b2e44a1b88b81ea","simulatedOn":"October 5, 2026 at 09:50:19","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 653639

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.076 | 0.047 | 0.336 | 20.9 | 0.131 | 0.93x0.93 | 717x783 | 289 | 103 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(0.075*working_capital + cash_ratio_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:3c1e7daff7b1410daa00eb5dd6e77cb2 -->
<!-- alpha-meta:{"uuid":"3c1e7daff7b1410daa00eb5dd6e77cb2","simulatedOn":"October 5, 2026 at 09:49:34","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 653614

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.075 | 0.046 | 0.325 | 20.7 | 0.131 | 0.93x0.93 | 719x780 | 292 | 104 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(0.125*working_capital + cash_ratio_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:4cf351ccbccf45dd8ddd7ca75b740678 -->
<!-- alpha-meta:{"uuid":"4cf351ccbccf45dd8ddd7ca75b740678","simulatedOn":"October 5, 2026 at 09:47:00","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 653521

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.073 | 0.044 | 0.307 | 20.1 | 0.132 | 0.93x0.93 | 729x772 | 299 | 105 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(0.25*working_capital + cash_ratio_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:25fecfe771734d85aac72bd5551b2d19 -->
<!-- alpha-meta:{"uuid":"25fecfe771734d85aac72bd5551b2d19","simulatedOn":"October 5, 2026 at 09:45:52","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 653483

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.071 | 0.043 | 0.282 | 19.9 | 0.134 | 0.93x0.93 | 749x752 | 309 | 107 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(0.50*working_capital + cash_ratio_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:80e92c896bc74e6b9ce0f6b94f93d308 -->
<!-- alpha-meta:{"uuid":"80e92c896bc74e6b9ce0f6b94f93d308","simulatedOn":"October 5, 2026 at 09:45:39","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 653476

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.007 | 0.004 | 0.046 | 13.4 | 0.034 | 1.00x1.00 | 498x506 | 595 | 355 |

<details><summary>Code</summary>

```python
nwc = ts_fill(non_cash_working_capital) / ts_fill(total_assets)
wc = ts_mean_exp(ts_norm(nwc, 126), 21, 0.10)
working_capital = -at_nan2zero(cs_zscore(cs_winsor(wc, 0.02, False)))


cr = ts_mean_exp(ts_fill(cash_ratio), 42, 0.10)
cr_dev = ts_norm(cr, 126)
cash_ratio_signal = at_nan2zero(cs_zscore(cs_winsor(cr_dev, 0.02, False)))


wc_r = cs_rank(wc)
cr_r = cs_rank(cr_dev)
combo = at_zero2nan(at_nan2zero(wc_r * -1) + at_nan2zero(cr_r))
alpha = cs_scale(cs_indneut(combo, industry))
```

</details>

---

<!-- alpha-tracker:uuid:59a2f761100841cda0a13a43564f8a78 -->
<!-- alpha-meta:{"uuid":"59a2f761100841cda0a13a43564f8a78","simulatedOn":"October 5, 2026 at 09:44:17","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 653447

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.071 | 0.042 | 0.265 | 19.5 | 0.138 | 0.92x0.92 | 758x740 | 320 | 109 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(0.75*working_capital + cash_ratio_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:cbf748e929c949549401dbf5ff801f02 -->
<!-- alpha-meta:{"uuid":"cbf748e929c949549401dbf5ff801f02","simulatedOn":"October 5, 2026 at 09:43:37","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 653424

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.071 | 0.042 | 0.262 | 19.4 | 0.138 | 0.92x0.92 | 760x739 | 322 | 110 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(0.8*working_capital + cash_ratio_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:3e7c944f93644322bbc2be110618373c -->
<!-- alpha-meta:{"uuid":"3e7c944f93644322bbc2be110618373c","simulatedOn":"October 5, 2026 at 09:43:08","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 653410

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.063 | 0.037 | 0.229 | 18.2 | 0.132 | 0.93x0.93 | 777x720 | 357 | 117 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(1.5*working_capital + cash_ratio_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:4d30af4262ef496cabcf21d5b6a8fb13 -->
<!-- alpha-meta:{"uuid":"4d30af4262ef496cabcf21d5b6a8fb13","simulatedOn":"October 5, 2026 at 09:42:49","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 653402

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.01 | 0.006 | 0.055 | 14 | 0.042 | 1.00x1.00 | 498x495 | 585 | 319 |

<details><summary>Code</summary>

```python
# 1. Working Capital Signal (Smoothed and Ranked)
wc_signal = cs_rank(-ts_norm(ts_fill(non_cash_working_capital), 252))


# 2. Cash Signal (Smoothed and Ranked)
cash_raw = ts_fill(cash_ratio) - ts_fill(cash_and_investments_to_current_assets_pct)
cash_signal = cs_rank(ts_mean_exp(ts_norm(cash_raw, 252), 42, 0.10))


# 3. Mandated Combination Syntax
combined = at_zero2nan(at_nan2zero(wc_signal) + at_nan2zero(cash_signal))
alpha = cs_scale(cs_indneut(combined, industry))
```

</details>

---

<!-- alpha-tracker:uuid:25627114ae774155ae3f1cb52d166149 -->
<!-- alpha-meta:{"uuid":"25627114ae774155ae3f1cb52d166149","simulatedOn":"October 5, 2026 at 09:40:43","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 653346

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.024 | 0.014 | 0.062 | 11.1 | 0.097 | 0.99x0.99 | 487x505 | 709 | 340 |

<details><summary>Code</summary>

```python
# 1. Working Capital Signal (Properly filled before time-series operations)
wc_raw = ts_fill(non_cash_working_capital)
wc_signal = -cs_zscore(wc_raw - ts_mean(wc_raw, 63))


# 2. Cash Ratio Signal (Cleaned nested operations)
cash_raw = ts_fill(cash_ratio) - ts_fill(cash_and_investments_to_current_assets_pct)
cash_smoothed = ts_mean_exp(ts_norm(cash_raw, 126), 21, 0.10)
cash_signal = cs_zscore(cs_winsor(cash_smoothed, 0.02, False))


# 3. Mandated Combination Syntax
combined = at_zero2nan(at_nan2zero(wc_signal) + at_nan2zero(cash_signal))
alpha = cs_scale(cs_indneut(combined, industry))
```

</details>

---

<!-- alpha-tracker:uuid:cc23a238410e4478a479f894ed3dbc2c -->
<!-- alpha-meta:{"uuid":"cc23a238410e4478a479f894ed3dbc2c","simulatedOn":"October 5, 2026 at 09:39:36","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 653308

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.016 | 0.009 | 0.04 | 12.9 | 0.081 | 0.98x0.98 | 743x765 | 656 | 403 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cr = ts_mean_exp(ts_fill(cash_ratio), 42, 0.10)
cr_dev = ts_norm(cr, 126)
cash_ratio_signal = at_nan2zero(cs_zscore(cs_winsor(cr_dev, 0.02, False)))


alpha = cs_scale(cs_indneut(working_capital + cash_ratio_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:dbd2ebe31b994d97a814dcfd24268b48 -->
<!-- alpha-meta:{"uuid":"dbd2ebe31b994d97a814dcfd24268b48","simulatedOn":"October 5, 2026 at 09:38:49","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 653288

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.056 | 0.033 | 0.221 | 20.4 | 0.12 | 1.00x1.00 | 499x494 | 410 | 147 |

<details><summary>Code</summary>

```python
nwc = ts_fill(non_cash_working_capital) / ts_fill(total_assets)
wc = ts_mean_exp(ts_norm(nwc, 126), 21, 0.10)
working_capital = -at_nan2zero(cs_zscore(cs_winsor(wc, 0.02, False)))
cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(working_capital + cash_ratio_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:1775cef14806466eb7b3ec5e4336ae5b -->
<!-- alpha-meta:{"uuid":"1775cef14806466eb7b3ec5e4336ae5b","simulatedOn":"October 5, 2026 at 09:38:27","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 653275

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.068 | 0.04 | 0.251 | 19 | 0.137 | 0.92x0.92 | 762x735 | 331 | 112 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(working_capital + cash_ratio_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:f91aaad0c2b64822888bb7dc7e37cf31 -->
<!-- alpha-meta:{"uuid":"f91aaad0c2b64822888bb7dc7e37cf31","simulatedOn":"October 5, 2026 at 09:36:58","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 653230

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.006 | 0.004 | 0.024 | 12.4 | 0.04 | 1.00x1.00 | 570x623 | 388 | 264 |

<details><summary>Code</summary>

```python
wc_fill = ts_fill(non_cash_working_capital)
ta_fill = ts_fill(total_assets)
tl_fill = ts_fill(total_liabilities)
gp_fill = ts_fill(gross_profit)
wc_ratio = wc_fill / ta_fill
profit_ratio = gp_fill / ta_fill
lev_ratio = tl_fill / ta_fill
wc_smooth = ts_mean_exp(wc_ratio, 84, 0.04)
cash_fill = ts_fill(cash_ratio)
cash_smooth = ts_mean_exp(cash_fill, 84, 0.04)
profit_smooth = ts_mean_exp(profit_ratio, 84, 0.04)
lev_smooth = ts_mean_exp(lev_ratio, 84, 0.04)
wc_rank = cs_rank(wc_smooth)
cash_rank = cs_rank(cash_smooth)
profit_rank = cs_rank(profit_smooth)
lev_rank = cs_rank(lev_smooth)
combined = at_zero2nan(-at_nan2zero(wc_rank) + at_nan2zero(cash_rank) + at_nan2zero(profit_rank) - at_nan2zero(lev_rank))
combined_neut = cs_indneut(combined, industry)
alpha = cs_scale(combined_neut)
```

</details>

---

<!-- alpha-tracker:uuid:06fa732cf11c4cc4854c6f7b8688d928 -->
<!-- alpha-meta:{"uuid":"06fa732cf11c4cc4854c6f7b8688d928","simulatedOn":"October 5, 2026 at 09:36:24","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 653216

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.019 | -0.012 | 0.027 | 21.8 | -0.114 | 1.00x1.00 | 502x501 | 354 | 204 |

<details><summary>Code</summary>

```python
wc_fill = ts_fill(non_cash_working_capital)
ta_fill = ts_fill(total_assets)
wc_ratio = wc_fill / ta_fill
wc_smooth = ts_mean_exp(wc_ratio, 63, 0.05)
wc_rank = cs_rank(wc_smooth)
wc_neut = cs_indneut(wc_rank, industry)
cash_fill = ts_fill(cash_and_investments_to_current_assets_pct)
cash_smooth = ts_mean_exp(cash_fill, 63, 0.05)
cash_rank = cs_rank(cash_smooth)
cash_neut = cs_indneut(cash_rank, industry)
combined = at_zero2nan(-at_nan2zero(wc_neut) + at_nan2zero(cash_neut))
combined_neut = cs_indneut(combined, industry)
alpha = cs_scale(combined_neut)
```

</details>

---

<!-- alpha-tracker:uuid:f2c113202e9c427dbb6e68c84feeb203 -->
<!-- alpha-meta:{"uuid":"f2c113202e9c427dbb6e68c84feeb203","simulatedOn":"October 5, 2026 at 09:35:43","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 653194

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.006 | -0.003 | 0.043 | 12.5 | -0.029 | 1.00x1.00 | 502x502 | 556 | 334 |

<details><summary>Code</summary>

```python
wc_fill = ts_fill(non_cash_working_capital)
ta_fill = ts_fill(total_assets)
wc_ratio = wc_fill / ta_fill
wc_norm = ts_norm(wc_ratio, 252)
wc_smooth = ts_mean_exp(wc_norm, 42, 0.05)
wc_rank = cs_rank(wc_smooth)
wc_neut = cs_indneut(wc_rank, industry)
cr_fill = ts_fill(cash_ratio)
cr_norm = ts_norm(cr_fill, 252)
cr_smooth = ts_mean_exp(cr_norm, 42, 0.05)
cr_rank = cs_rank(cr_smooth)
cr_neut = cs_indneut(cr_rank, industry)
combined = at_zero2nan(-at_nan2zero(wc_neut) + at_nan2zero(cr_neut))
combined_neut = cs_indneut(combined, industry)
alpha = cs_scale(combined_neut)
```

</details>

---

<!-- alpha-tracker:uuid:6aa5a57152a24c98b91667dc2c33078f -->
<!-- alpha-meta:{"uuid":"6aa5a57152a24c98b91667dc2c33078f","simulatedOn":"October 5, 2026 at 09:34:59","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 653165

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.007 | 0.004 | 0.054 | 11.1 | 0.028 | 1.00x1.00 | 496x496 | 559 | 289 |

<details><summary>Code</summary>

```python
working_capital_ratio = ts_fill(non_cash_working_capital) / ts_fill(total_assets)
working_capital_signal = -cs_indneut(cs_rank(ts_mean_exp(ts_norm(working_capital_ratio, 126), 20, 0.10)), industry)
cash_spread = ts_fill(cash_ratio) - ts_fill(cash_and_investments_to_current_assets_pct)
cash_ratio_signal = cs_indneut(cs_rank(ts_mean_exp(ts_norm(cash_spread, 126), 20, 0.10)), industry)
combined = at_zero2nan(2 * at_nan2zero(working_capital_signal) + at_nan2zero(cash_ratio_signal))
alpha = cs_scale(cs_indneut(combined, industry))
```

</details>

---

<!-- alpha-tracker:uuid:2f1c921035d74772a089d3440ed33691 -->
<!-- alpha-meta:{"uuid":"2f1c921035d74772a089d3440ed33691","simulatedOn":"October 5, 2026 at 09:28:01","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 652923

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.056 | 0.032 | 0.068 | 12.3 | 0.215 | 1.00x1.00 | 438x481 | 455 | 226 |

<details><summary>Code</summary>

```python
# Liquid Earnings Quality interaction factor
ey_clean = ts_norm(ts_fill(earnings_yield), 126)
cash_clean = ts_norm(cash_and_investments_to_current_assets_pct, 126)


# Non-linear interaction score
combined = cs_rank(ey_clean) * cs_rank(cash_clean)


# Neutralize and Scale
combined = cs_indneut(combined, industry)
combined = at_nan2zero(combined)


alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:452c80d8b0284b1886c1a0a0190b8e5e -->
<!-- alpha-meta:{"uuid":"452c80d8b0284b1886c1a0a0190b8e5e","simulatedOn":"October 5, 2026 at 09:24:26","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 652806

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.016 | 0.012 | 0.078 | 19.2 | 0.057 | 0.92x0.92 | 426x493 | 395 | 175 |

<details><summary>Code</summary>

```python
# 1. Earnings Signal with Linear Decay Smoothing
earnings_signal = ts_decay_linear(ts_norm(ts_fill(earnings_yield), 126), 21)


# 2. Cash Signal with Smoothed Interaction
cash_raw = cash_and_investments_to_current_assets_pct
cash_signal = ts_decay_linear(ts_norm(cash_raw, 126), 42) * cash_raw


# 3. Combine using Z-Scores
combined = cs_zscore(earnings_signal) + 0.5 * cs_zscore(cash_signal)
combined = cs_indneut(combined, industry)
combined = at_nan2zero(combined)


alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:c76cec96723d4d38b5f40784dd4fd07a -->
<!-- alpha-meta:{"uuid":"c76cec96723d4d38b5f40784dd4fd07a","simulatedOn":"October 5, 2026 at 09:27:16","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 652786

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.026 | 0.017 | 0.052 | 17 | 0.113 | 1.00x1.00 | 457x446 | 390 | 233 |

<details><summary>Code</summary>

```python
# 1. Earnings Signal
earnings_signal = ts_norm(ts_fill(earnings_yield), 252)


# 2. Cash Signal (Longer lookback, remove redundant ts_norm loops)
cash_signal = ts_mean(cash_and_investments_to_current_assets_pct, 126)
cash_signal = ts_norm(cash_signal, 126)
cash_signal = cash_signal * cash_and_investments_to_current_assets_pct


# 3. Clean Combined Pipeline
combined = cs_rank(earnings_signal) + cs_rank(cash_signal)
combined = cs_indneut(combined, industry)
combined = at_nan2zero(combined)


alpha = cs_scale(combined)


# earnings_signal = ts_norm(ts_fill(earnings_yield), 126)
# earnings_signal = cs_rank(earnings_signal)
# earnings_signal = cs_indneut(earnings_signal, industry)
# earnings_signal = cs_scale(earnings_signal)
# earnings_signal = cs_zscore(earnings_signal)
# earnings_signal = at_nan2zero(earnings_signal)
# alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:598816ed8dc343569861cfb3dca5234c -->
<!-- alpha-meta:{"uuid":"598816ed8dc343569861cfb3dca5234c","simulatedOn":"October 5, 2026 at 09:11:36","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 652436

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.099 | 0.053 | 0.089 | 6 | 0.332 | 1.00x1.00 | 549x550 | 582 | 260 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = 0.7*cash_gap + 0.5*asset_gap
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:f8079ee496354fa48131bc070b7291f8 -->
<!-- alpha-meta:{"uuid":"f8079ee496354fa48131bc070b7291f8","simulatedOn":"October 5, 2026 at 09:10:50","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 652415

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.092 | 0.051 | 0.105 | 6.4 | 0.283 | 1.00x1.00 | 548x551 | 502 | 218 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = 0.7*cash_gap + asset_gap
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:681a39d3148a488eabf186a0e9425f45 -->
<!-- alpha-meta:{"uuid":"681a39d3148a488eabf186a0e9425f45","simulatedOn":"October 5, 2026 at 09:10:09","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 652391

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.098 | 0.053 | 0.091 | 5.9 | 0.326 | 1.00x1.00 | 550x550 | 569 | 253 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = cash_gap + 0.777*asset_gap
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:d95490e3e003407ab647667f577c79b8 -->
<!-- alpha-meta:{"uuid":"d95490e3e003407ab647667f577c79b8","simulatedOn":"October 5, 2026 at 09:09:29","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 652368

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.098 | 0.053 | 0.094 | 5.8 | 0.32 | 1.00x1.00 | 549x550 | 556 | 246 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = cash_gap + 0.85*asset_gap
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:b0f676414b634acba8c83c17e69f1e6b -->
<!-- alpha-meta:{"uuid":"b0f676414b634acba8c83c17e69f1e6b","simulatedOn":"October 5, 2026 at 09:08:28","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 652333

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.099 | 0.053 | 0.09 | 6 | 0.329 | 1.00x1.00 | 550x550 | 573 | 255 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = cash_gap + 0.75*asset_gap
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:d24cbd578c434282a93d03d77cebc407 -->
<!-- alpha-meta:{"uuid":"d24cbd578c434282a93d03d77cebc407","simulatedOn":"October 5, 2026 at 09:07:57","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 652318

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.099 | 0.053 | 0.088 | 6.1 | 0.333 | 1.00x1.00 | 550x550 | 585 | 262 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = cash_gap + 0.7*asset_gap
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:1a1e9ac859864658bafd42c5cf2e46b7 -->
<!-- alpha-meta:{"uuid":"1a1e9ac859864658bafd42c5cf2e46b7","simulatedOn":"October 5, 2026 at 09:07:28","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 652303

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.098 | 0.053 | 0.092 | 5.9 | 0.324 | 1.00x1.00 | 549x550 | 564 | 251 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = cash_gap + 0.8*asset_gap
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:ee48481dbaae4a33b5c6fb95ea113091 -->
<!-- alpha-meta:{"uuid":"ee48481dbaae4a33b5c6fb95ea113091","simulatedOn":"October 5, 2026 at 09:06:46","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 652276

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.099 | 0.053 | 0.087 | 6.1 | 0.336 | 1.00x1.00 | 550x550 | 592 | 266 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = cash_gap + 0.675*asset_gap
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:bc5be0fda6664dfa8a63c57dbdeb50d5 -->
<!-- alpha-meta:{"uuid":"bc5be0fda6664dfa8a63c57dbdeb50d5","simulatedOn":"October 5, 2026 at 09:06:09","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 652255

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.098 | 0.053 | 0.081 | 6.3 | 0.346 | 1.00x1.00 | 550x549 | 628 | 284 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = cash_gap + 0.55*asset_gap
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:a640c199234745ef8f1f0e54c2f2363d -->
<!-- alpha-meta:{"uuid":"a640c199234745ef8f1f0e54c2f2363d","simulatedOn":"October 5, 2026 at 09:05:56","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 652251

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.076 | 0.041 | 0.085 | 4.8 | 0.259 | 1.00x1.00 | 709x713 | 935 | 424 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = ts_mean_exp(cash_gap + asset_gap, 3, 0.1)   # also try 5 and 20 days
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(combined)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:299cd11a49974b07a800165fc3584cdc -->
<!-- alpha-meta:{"uuid":"299cd11a49974b07a800165fc3584cdc","simulatedOn":"October 5, 2026 at 09:05:24","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 652235

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.099 | 0.053 | 0.09 | 6 | 0.329 | 1.00x1.00 | 550x550 | 573 | 255 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = cash_gap + 0.75*asset_gap
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:a23728800d9d4f11ab557a5eac4f77ee -->
<!-- alpha-meta:{"uuid":"a23728800d9d4f11ab557a5eac4f77ee","simulatedOn":"October 5, 2026 at 09:04:50","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 652223

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.083 | 0.045 | 0.09 | 5.4 | 0.277 | 1.00x1.00 | 711x707 | 759 | 338 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = ts_mean_exp(cash_gap + asset_gap, 2.5, 0.1)   # also try 5 and 20 days
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(combined)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:b9c2f490b9e649d0b8532c74a7b9ac3c -->
<!-- alpha-meta:{"uuid":"b9c2f490b9e649d0b8532c74a7b9ac3c","simulatedOn":"October 5, 2026 at 04:46:18","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636612

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.099 | 0.057 | 0.437 | 4.9 | 0.149 | 1.00x1.00 | 774x776 | 599 | 256 |

<details><summary>Code</summary>

```python
cash_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry))))


income_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-1.0 * at_signlog(ts_zscore(ts_fill(net_income), 15)), 0.02, False))), industry))))


intraday_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))


balance_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_fill(current_assets_to_total_assets_ratio), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


earnings_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_fill(operating_income)) / at_zero2nan(ts_fill(trailing_12_month_diluted_eps)), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(-(cash_debt + income_signal + intraday_signal) + balance_signal + earnings_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:ae2cc0609f09481d81986cdf6b5afc51 -->
<!-- alpha-meta:{"uuid":"ae2cc0609f09481d81986cdf6b5afc51","simulatedOn":"October 5, 2026 at 03:17:17","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636611

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.084 | 0.07 | 0.286 | 7.1 | 0.157 | 1.00x1.00 | 772x777 | 886 | 362 |

<details><summary>Code</summary>

```python
idiosyncratic_balance = at_nan2zero(cs_zscore(cs_scale(cs_indneut((-1.0)*at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(total_debt),21),8),0.02,False))),industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp((ts_mean_exp((return_first_hour*ts_mean_exp((return_first_hour*return_last_hour),3,0.50)),15,0.13)*(return_first_hour*return_last_hour)),15,0.13),0.02,False))),industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(total_debt),42),42)),industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut((-1.0)*cs_rank(volume/at_zero2nan(ts_fill(mktcap))),industry)))),industry))))


earnings_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank((at_signlog((at_signlog(std_dev_return_first_hour)/at_zero2nan(ts_fill(inventory_to_total_assets_ratio))))-ts_fill(cash_generation_to_cash_requirements_ratio))),industry))))


earnings_factor = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_fill(earnings_yield),126)),industry))))


alpha = cs_scale(cs_indneut(idiosyncratic_balance + earnings_cashflow + earnings_factor, industry))
```

</details>

---

<!-- alpha-tracker:uuid:1babbee6808e45f48e0cd881d687c08c -->
<!-- alpha-meta:{"uuid":"1babbee6808e45f48e0cd881d687c08c","simulatedOn":"October 5, 2026 at 02:45:45","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636609

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.105 | 0.071 | 0.388 | 14.5 | 0.169 | 0.91x0.91 | 479x439 | 196 | 75 |

<details><summary>Code</summary>

```python
growth_inventory = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(pretax_income_year_growth_pct), 126) - ts_fill(inventory_to_total_assets_ratio), 10), 0.02, False))), industry))))


cash_tax_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_sum(ts_fill(cash_ratio) + ts_fill(income_tax_expenses), 250), 21, 0.10), 42), 21) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(growth_inventory + cash_tax_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:006ea412b1d74dd89a0c80eecb9f2583 -->
<!-- alpha-meta:{"uuid":"006ea412b1d74dd89a0c80eecb9f2583","simulatedOn":"October 5, 2026 at 02:35:38","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636606

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.066 | 0.039 | 0.278 | 18.5 | 0.125 | 0.88x0.88 | 749x751 | 317 | 115 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(working_capital + cash_ratio_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:d674f06a25124cb0b627df13c0683477 -->
<!-- alpha-meta:{"uuid":"d674f06a25124cb0b627df13c0683477","simulatedOn":"October 5, 2026 at 02:29:54","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636604

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.096 | 0.054 | 0.251 | 3.5 | 0.191 | 0.99x0.99 | 378x388 | 305 | 127 |

<details><summary>Code</summary>

```python
profit_debt = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_fill(net_income) - ts_fill(total_debt)) - ts_fill(total_debt), 10))), industry))))


inventory_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(-1.0 * ts_fill(inventories), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)), industry))))


alpha = cs_scale(cs_indneut(profit_debt + inventory_cash, industry))
```

</details>

---

<!-- alpha-tracker:uuid:7839dbc86ae04246a2803c12fe573278 -->
<!-- alpha-meta:{"uuid":"7839dbc86ae04246a2803c12fe573278","simulatedOn":"October 5, 2026 at 02:16:11","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636603

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.099 | 0.07 | 0.294 | 7.6 | 0.182 | 0.91x0.91 | 582x411 | 311 | 115 |

<details><summary>Code</summary>

```python
asset_risk = at_signsqrt(ts_fill(total_assets))
asset_risk = ts_std(ts_max(asset_risk, 126), 10)
asset_risk = cs_scale(cs_indneut(cs_rank(asset_risk), industry))
asset_risk = at_nan2zero(cs_zscore(asset_risk))


opex_signal = ts_mean_exp(ts_fill(general_and_admin_expense), 3, 0.50)
opex_signal = ts_rank(opex_signal, 250)
opex_signal = ts_norm(opex_signal - ts_fill(cash_and_investments_to_current_assets_pct), 10)
opex_signal = ts_norm(opex_signal, 126)
opex_signal = ts_norm(opex_signal - ts_fill(cash_and_investments_to_current_assets_pct), 10)
opex_signal = cs_scale(cs_indneut(cs_rank(opex_signal), industry))
opex_signal = at_nan2zero(cs_zscore(opex_signal))


combined_signal = -at_nan2zero(asset_risk) + at_nan2zero(opex_signal)
alpha = cs_scale(cs_indneut(combined_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:6333ee4f02be4844acb541b988aab824 -->
<!-- alpha-meta:{"uuid":"6333ee4f02be4844acb541b988aab824","simulatedOn":"October 5, 2026 at 01:57:06","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636602

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.087 | 0.048 | 0.223 | 6.4 | 0.184 | 1.00x1.00 | 552x563 | 414 | 186 |

<details><summary>Code</summary>

```python
balance_factor = ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt), 10), 126), 42), 126), 5)
balance_factor = balance_factor * ts_fill(cash_and_investments_to_current_assets_pct)
balance_factor = ts_norm(balance_factor, 10)
balance_factor = cs_scale(cs_indneut(cs_rank(balance_factor), industry))
balance_factor = at_nan2zero(cs_zscore(balance_factor))


stock_factor = ts_mean_exp(-1.0 * ts_fill(inventories), 21, 0.10)
stock_factor = ts_delay(stock_factor, 42)
stock_factor = ts_norm(stock_factor, 126)
stock_factor = ts_norm(stock_factor - ts_fill(cash_and_investments_to_current_assets_pct), 10)
stock_factor = ts_norm(stock_factor, 8)
stock_factor = cs_scale(cs_indneut(cs_rank(stock_factor), industry))
stock_factor = at_nan2zero(cs_zscore(stock_factor))


earnings_factor = at_signlog(ts_fill(operating_income)) / at_zero2nan(ts_fill(trailing_12_month_diluted_eps))
earnings_factor = cs_winsor(earnings_factor, 0.02, False)
earnings_factor = at_nan2zero(cs_zscore(earnings_factor))
earnings_factor = cs_scale(cs_indneut(earnings_factor, industry))
earnings_factor = at_nan2zero(cs_zscore(earnings_factor))


signal = at_nan2zero(balance_factor) + at_nan2zero(stock_factor) + at_nan2zero(earnings_factor)
alpha = cs_scale(cs_indneut(signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:4e827f2de22e438982b51e427240d673 -->
<!-- alpha-meta:{"uuid":"4e827f2de22e438982b51e427240d673","simulatedOn":"October 5, 2026 at 01:24:00","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636601

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.089 | 0.043 | 0.201 | 8.1 | 0.197 | 1.00x1.00 | 638x635 | 483 | 216 |

<details><summary>Code</summary>

```python
earnings_signal = ts_norm(ts_fill(earnings_yield), 126)
earnings_signal = cs_rank(earnings_signal)
earnings_signal = cs_indneut(earnings_signal, industry)
earnings_signal = cs_scale(earnings_signal)
earnings_signal = cs_zscore(earnings_signal)
earnings_signal = at_nan2zero(earnings_signal)


cash_signal = ts_mean(cash_and_investments_to_current_assets_pct, 42)
cash_signal = ts_norm(cash_signal, 126)
cash_signal = ts_norm(cash_signal, 5)
cash_signal = ts_norm(cash_signal, 5)
cash_signal = cash_signal * cash_and_investments_to_current_assets_pct
cash_signal = ts_norm(cash_signal, 10)
cash_signal = cs_rank(cash_signal)
cash_signal = cs_indneut(cash_signal, industry)
cash_signal = cs_scale(cash_signal)
cash_signal = cs_zscore(cash_signal)
cash_signal = at_nan2zero(cash_signal)


combined = earnings_signal + cash_signal
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:3fc07bb696354d74b473c13485f18d44 -->
<!-- alpha-meta:{"uuid":"3fc07bb696354d74b473c13485f18d44","simulatedOn":"October 5, 2026 at 00:09:04","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636600

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.091 | 0.057 | 0.159 | 18 | 0.227 | 0.99x0.99 | 429x445 | 267 | 112 |

<details><summary>Code</summary>

```python
roe_signal = ts_norm(ts_norm(ts_fill(return_on_equity), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10)
roe_signal = cs_winsor(roe_signal, 0.02, False)
roe_signal = at_nan2zero(cs_zscore(roe_signal))
roe_signal = cs_scale(cs_indneut(roe_signal, industry))
roe_signal = at_nan2zero(cs_zscore(roe_signal))


growth_signal = at_signlog(ts_fill(operating_income_growth))
cash_req = at_zero2nan(ts_fill(cash_generation_to_cash_requirements_ratio))
growth_signal = cs_rank(growth_signal / cash_req)
growth_signal = cs_scale(cs_indneut(growth_signal, industry))
growth_signal = at_nan2zero(cs_zscore(growth_signal))


alpha = cs_scale(cs_indneut(roe_signal - growth_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:3b4107f963ad4ec7ac5cc5b1a20e76fb -->
<!-- alpha-meta:{"uuid":"3b4107f963ad4ec7ac5cc5b1a20e76fb","simulatedOn":"October 4, 2026 at 23:55:35","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636598

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.069 | 0.037 | 0.094 | 4.4 | 0.224 | 1.00x1.00 | 562x571 | 685 | 329 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = ts_mean_exp(cash_gap + asset_gap, 2, 0.1)   # also try 5 and 20 days
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(combined)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:f05c41a120a04f10b4df7c1cee8b1a9a -->
<!-- alpha-meta:{"uuid":"f05c41a120a04f10b4df7c1cee8b1a9a","simulatedOn":"October 4, 2026 at 23:40:38","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636585

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.127 | 0.073 | 0.362 | 3.9 | 0.212 | 1.00x1.00 | 775x775 | 637 | 268 |

<details><summary>Code</summary>

```python
cash_debt = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(ts_fill(cash_generation_to_cash_requirements_ratio), 63) - ts_fill(total_debt), 10))), industry))))


income_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-1.0 * at_signlog(ts_zscore(ts_fill(net_income), 15)), 0.02, False))), industry))))


intraday_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(return_first_hour * ts_mean_exp(return_first_hour * return_last_hour, 42, 0.05), 15, 0.13)), industry))))


balance_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_fill(current_assets_to_total_assets_ratio), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


earnings_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(at_signlog(ts_fill(operating_income)) / at_zero2nan(ts_fill(trailing_12_month_diluted_eps)), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(-(cash_debt + income_signal + intraday_signal) + balance_signal + earnings_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:e21ec2a770c34b3a81d538a3d9655a39 -->
<!-- alpha-meta:{"uuid":"e21ec2a770c34b3a81d538a3d9655a39","simulatedOn":"October 4, 2026 at 23:39:43","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636557

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.109 | 0.087 | 0.234 | 5.8 | 0.225 | 1.00x1.00 | 773x777 | 1034 | 424 |

<details><summary>Code</summary>

```python
idiosyncratic_balance = at_nan2zero(cs_zscore(cs_scale(cs_indneut((-1.0)*at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(total_debt),21),8),0.02,False))),industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp((ts_mean_exp((return_first_hour*ts_mean_exp((return_first_hour*return_last_hour),3,0.50)),15,0.13)*(return_first_hour*return_last_hour)),15,0.13),0.02,False))),industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(total_debt),42),42)),industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut((-1.0)*cs_rank(volume/at_zero2nan(ts_fill(mktcap))),industry)))),industry))))


earnings_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank((at_signlog((at_signlog(std_dev_return_first_hour)/at_zero2nan(ts_fill(inventory_to_total_assets_ratio))))-ts_fill(cash_generation_to_cash_requirements_ratio))),industry))))


earnings_factor = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_fill(earnings_yield),126)),industry))))


alpha = cs_scale(cs_indneut(idiosyncratic_balance + earnings_cashflow + earnings_factor, industry))
```

</details>

---

<!-- alpha-tracker:uuid:a691fa72618b486ca665ffdeaf7d4966 -->
<!-- alpha-meta:{"uuid":"a691fa72618b486ca665ffdeaf7d4966","simulatedOn":"October 4, 2026 at 23:38:19","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636528

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.09 | 0.06 | 0.37 | 14.5 | 0.148 | 0.96x0.96 | 515x464 | 227 | 84 |

<details><summary>Code</summary>

```python
growth_inventory = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(pretax_income_year_growth_pct), 126) - ts_fill(inventory_to_total_assets_ratio), 10), 0.02, False))), industry))))


cash_tax_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_sum(ts_fill(cash_ratio) + ts_fill(income_tax_expenses), 250), 21, 0.10), 42), 21) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(growth_inventory + cash_tax_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:bfecea01450e41a794e17c4e655ff6c0 -->
<!-- alpha-meta:{"uuid":"bfecea01450e41a794e17c4e655ff6c0","simulatedOn":"October 4, 2026 at 23:37:35","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636507

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.068 | 0.04 | 0.251 | 19 | 0.137 | 0.92x0.92 | 762x735 | 331 | 112 |

<details><summary>Code</summary>

```python
working_capital = -at_nan2zero(cs_zscore(cs_zscore(at_nan2zero(non_cash_working_capital)) - ts_mean(at_nan2zero(non_cash_working_capital), 21)))


cash_ratio_signal = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_fill(cash_ratio), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8), 0.02, False))), industry))))


alpha = cs_scale(cs_indneut(working_capital + cash_ratio_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:5b0b6a24fdcf4c0c90e97a7c2656a48e -->
<!-- alpha-meta:{"uuid":"5b0b6a24fdcf4c0c90e97a7c2656a48e","simulatedOn":"October 4, 2026 at 23:37:01","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636495

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.096 | 0.052 | 0.245 | 3.6 | 0.193 | 0.99x0.99 | 451x452 | 326 | 128 |

<details><summary>Code</summary>

```python
profit_debt = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_fill(net_income) - ts_fill(total_debt)) - ts_fill(total_debt), 10))), industry))))


inventory_cash = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(-1.0 * ts_fill(inventories), 21, 0.10), 42), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10), 8)), industry))))


alpha = cs_scale(cs_indneut(profit_debt + inventory_cash, industry))
```

</details>

---

<!-- alpha-tracker:uuid:bb8656e9da3c497ea4e8cc36ead0051f -->
<!-- alpha-meta:{"uuid":"bb8656e9da3c497ea4e8cc36ead0051f","simulatedOn":"October 4, 2026 at 23:33:12","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636403

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.091 | 0.065 | 0.304 | 8 | 0.166 | 0.92x0.92 | 653x446 | 327 | 123 |

<details><summary>Code</summary>

```python
asset_risk = at_signsqrt(ts_fill(total_assets))
asset_risk = ts_std(ts_max(asset_risk, 126), 10)
asset_risk = cs_scale(cs_indneut(cs_rank(asset_risk), industry))
asset_risk = at_nan2zero(cs_zscore(asset_risk))


opex_signal = ts_mean_exp(ts_fill(general_and_admin_expense), 3, 0.50)
opex_signal = ts_rank(opex_signal, 250)
opex_signal = ts_norm(opex_signal - ts_fill(cash_and_investments_to_current_assets_pct), 10)
opex_signal = ts_norm(opex_signal, 126)
opex_signal = ts_norm(opex_signal - ts_fill(cash_and_investments_to_current_assets_pct), 10)
opex_signal = cs_scale(cs_indneut(cs_rank(opex_signal), industry))
opex_signal = at_nan2zero(cs_zscore(opex_signal))


combined_signal = -at_nan2zero(asset_risk) + at_nan2zero(opex_signal)
alpha = cs_scale(cs_indneut(combined_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:560a2e61d30a4737908c2b24346e3b42 -->
<!-- alpha-meta:{"uuid":"560a2e61d30a4737908c2b24346e3b42","simulatedOn":"October 4, 2026 at 23:32:16","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636379

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.138 | 0.072 | 0.226 | 5.9 | 0.289 | 1.00x1.00 | 586x597 | 411 | 180 |

<details><summary>Code</summary>

```python
balance_factor = ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt), 10), 126), 42), 126), 5)
balance_factor = balance_factor * ts_fill(cash_and_investments_to_current_assets_pct)
balance_factor = ts_norm(balance_factor, 10)
balance_factor = cs_scale(cs_indneut(cs_rank(balance_factor), industry))
balance_factor = at_nan2zero(cs_zscore(balance_factor))


stock_factor = ts_mean_exp(-1.0 * ts_fill(inventories), 21, 0.10)
stock_factor = ts_delay(stock_factor, 42)
stock_factor = ts_norm(stock_factor, 126)
stock_factor = ts_norm(stock_factor - ts_fill(cash_and_investments_to_current_assets_pct), 10)
stock_factor = ts_norm(stock_factor, 8)
stock_factor = cs_scale(cs_indneut(cs_rank(stock_factor), industry))
stock_factor = at_nan2zero(cs_zscore(stock_factor))


earnings_factor = at_signlog(ts_fill(operating_income)) / at_zero2nan(ts_fill(trailing_12_month_diluted_eps))
earnings_factor = cs_winsor(earnings_factor, 0.02, False)
earnings_factor = at_nan2zero(cs_zscore(earnings_factor))
earnings_factor = cs_scale(cs_indneut(earnings_factor, industry))
earnings_factor = at_nan2zero(cs_zscore(earnings_factor))


signal = at_nan2zero(balance_factor) + at_nan2zero(stock_factor) + at_nan2zero(earnings_factor)
alpha = cs_scale(cs_indneut(signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:70586dca674649de9bcd3cdb2b5998f9 -->
<!-- alpha-meta:{"uuid":"70586dca674649de9bcd3cdb2b5998f9","simulatedOn":"October 4, 2026 at 23:31:13","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636353

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.095 | 0.046 | 0.184 | 7.9 | 0.22 | 1.00x1.00 | 650x647 | 553 | 250 |

<details><summary>Code</summary>

```python
earnings_signal = ts_norm(ts_fill(earnings_yield), 126)
earnings_signal = cs_rank(earnings_signal)
earnings_signal = cs_indneut(earnings_signal, industry)
earnings_signal = cs_scale(earnings_signal)
earnings_signal = cs_zscore(earnings_signal)
earnings_signal = at_nan2zero(earnings_signal)


cash_signal = ts_mean(cash_and_investments_to_current_assets_pct, 42)
cash_signal = ts_norm(cash_signal, 126)
cash_signal = ts_norm(cash_signal, 5)
cash_signal = ts_norm(cash_signal, 5)
cash_signal = cash_signal * cash_and_investments_to_current_assets_pct
cash_signal = ts_norm(cash_signal, 10)
cash_signal = cs_rank(cash_signal)
cash_signal = cs_indneut(cash_signal, industry)
cash_signal = cs_scale(cash_signal)
cash_signal = cs_zscore(cash_signal)
cash_signal = at_nan2zero(cash_signal)


combined = earnings_signal + cash_signal
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:c93d1b7117284b52adf65e39a6547d44 -->
<!-- alpha-meta:{"uuid":"c93d1b7117284b52adf65e39a6547d44","simulatedOn":"October 4, 2026 at 23:29:36","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636305

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.093 | 0.056 | 0.17 | 12.8 | 0.225 | 0.99x0.99 | 470x498 | 321 | 116 |

<details><summary>Code</summary>

```python
roe_signal = ts_norm(ts_norm(ts_fill(return_on_equity), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10)
roe_signal = cs_winsor(roe_signal, 0.02, False)
roe_signal = at_nan2zero(cs_zscore(roe_signal))
roe_signal = cs_scale(cs_indneut(roe_signal, industry))
roe_signal = at_nan2zero(cs_zscore(roe_signal))


growth_signal = at_signlog(ts_fill(operating_income_growth))
cash_req = at_zero2nan(ts_fill(cash_generation_to_cash_requirements_ratio))
growth_signal = cs_rank(growth_signal / cash_req)
growth_signal = cs_scale(cs_indneut(growth_signal, industry))
growth_signal = at_nan2zero(cs_zscore(growth_signal))


alpha = cs_scale(cs_indneut(roe_signal - growth_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:842d6c9a88494c09b76df4aab2e21edb -->
<!-- alpha-meta:{"uuid":"842d6c9a88494c09b76df4aab2e21edb","simulatedOn":"October 4, 2026 at 23:28:07","settings":{"delay":null,"lookback":"300","mode":"fast","neutralization":"subindustry","region":"us","universe":null}} -->
## Alpha 636268

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.058 | 0.061 | 0.705 | 19.9 | 0.069 | 1.00x1.00 | 740x739 | 447 | 196 |

<details><summary>Code</summary>

```python
pm_move = (close - close_price_first_hour) / at_zero2nan(close_price_first_hour)
vol = ts_std(ret1_vix, 10)
sig = -ts_mean(pm_move / at_zero2nan(vol), 3)
alpha = cs_scale(cs_indneut(cs_rank(sig), subindustry))
# lookback = 300
```

</details>

---

<!-- alpha-tracker:uuid:c943ba3993ab4fa1b9747af2cd300911 -->
<!-- alpha-meta:{"uuid":"c943ba3993ab4fa1b9747af2cd300911","simulatedOn":"October 4, 2026 at 23:27:12","settings":{"delay":null,"lookback":"300","mode":"fast","neutralization":"subindustry","region":"us","universe":null}} -->
## Alpha 636246

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.052 | 0.044 | 0.696 | 21.4 | 0.062 | 1.00x1.00 | 740x739 | 492 | 212 |

<details><summary>Code</summary>

```python
pm_move = (close - close_price_first_hour) / at_zero2nan(close_price_first_hour)
vol = ts_std(ret1, 5)
sig = -ts_mean(pm_move / at_zero2nan(vol), 3)
alpha = cs_scale(cs_indneut(cs_rank(sig), subindustry))
# lookback = 300
```

</details>

---

<!-- alpha-tracker:uuid:a644e7d746854ec885763d70cbf01802 -->
<!-- alpha-meta:{"uuid":"a644e7d746854ec885763d70cbf01802","simulatedOn":"October 4, 2026 at 23:26:44","settings":{"delay":null,"lookback":"300","mode":"fast","neutralization":"subindustry","region":"us","universe":null}} -->
## Alpha 636233

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.056 | 0.05 | 0.699 | 21.5 | 0.067 | 1.00x1.00 | 740x739 | 506 | 217 |

<details><summary>Code</summary>

```python
pm_move = (close - close_price_first_hour) / at_zero2nan(close_price_first_hour)
vol = ts_std(ret1, 20)
sig = -ts_mean(pm_move / at_zero2nan(vol), 3)
alpha = cs_scale(cs_indneut(cs_rank(sig), subindustry))
# lookback = 300
```

</details>

---

<!-- alpha-tracker:uuid:092f2f52f7924b8f8f736a2696241c77 -->
<!-- alpha-meta:{"uuid":"092f2f52f7924b8f8f736a2696241c77","simulatedOn":"October 4, 2026 at 23:25:18","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636192

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.083 | 0.045 | 0.09 | 5.4 | 0.277 | 1.00x1.00 | 711x707 | 759 | 338 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = ts_mean_exp(cash_gap + asset_gap, 2, 0.1)   # also try 5 and 20 days
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(combined)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:21c263d5a3a84e78a8663b2046912cc8 -->
<!-- alpha-meta:{"uuid":"21c263d5a3a84e78a8663b2046912cc8","simulatedOn":"October 4, 2026 at 23:24:43","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636173

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.069 | 0.037 | 0.08 | 5.1 | 0.244 | 1.00x1.00 | 710x710 | 1193 | 535 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = ts_mean_exp(cash_gap + asset_gap, 5, 0.1)   # also try 5 and 20 days
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(combined)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:ef4060463dc049828921c61828ce83d1 -->
<!-- alpha-meta:{"uuid":"ef4060463dc049828921c61828ce83d1","simulatedOn":"October 4, 2026 at 23:24:10","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636161

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.066 | 0.036 | 0.07 | 5.4 | 0.248 | 1.00x1.00 | 700x726 | 1528 | 667 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = ts_mean_exp(cash_gap + asset_gap, 10, 0.1)   # also try 5 and 20 days
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(combined)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:22b16b15bd4c4a96954234d199e84e7d -->
<!-- alpha-meta:{"uuid":"22b16b15bd4c4a96954234d199e84e7d","simulatedOn":"October 4, 2026 at 23:22:16","settings":{"delay":null,"lookback":"300","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636114

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.013 | 0.006 | 0.461 | 15 | 0.02 | 1.00x1.00 | 774x775 | 620 | 267 |

<details><summary>Code</summary>

```python
# lookback = 300
pm_move = (close - close_price_first_hour) / close_price_first_hour
raw = ts_norm(pm_move, 20)
smoothed = ts_mean_exp(raw, 10, 0.2)
# note: minus INSIDE rank to keep long-short balance
alpha = cs_scale(cs_indneut(cs_rank(-smoothed), industry))
```

</details>

---

<!-- alpha-tracker:uuid:b1c9c9fec333481ba64152aebc70dd19 -->
<!-- alpha-meta:{"uuid":"b1c9c9fec333481ba64152aebc70dd19","simulatedOn":"October 4, 2026 at 23:21:41","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636091

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.039 | -0.019 | 0.339 | 34.9 | -0.067 | 1.00x1.00 | 772x772 | 1385 | 599 |

<details><summary>Code</summary>

```python
typical_price = (high + low + close) / 3.0
co_movement = ts_corr_binary(cs_rank(volume), cs_rank(typical_price), 10)
# Replace ts_max with ts_rank to measure relative extremeness smoothly
recent_pressure = ts_rank(co_movement, 20)
smoothed = ts_mean_exp(recent_pressure, 5, 0.3)
# POSITIVE sign (betting on volume-price confirmation)
alpha = cs_scale(cs_indneut(cs_rank(smoothed), industry))
```

</details>

---

<!-- alpha-tracker:uuid:c8be6a71dbd24c15890582f5d0e97805 -->
<!-- alpha-meta:{"uuid":"c8be6a71dbd24c15890582f5d0e97805","simulatedOn":"October 4, 2026 at 23:20:45","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 636072

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.016 | -0.01 | 0.23 | 22.7 | -0.033 | 1.00x1.00 | 770x770 | 1657 | 725 |

<details><summary>Code</summary>

```python
# Use returns for stationarity, log-volume for normality
vol_log = at_signlog(volume)
# Correlate returns with volume changes (1-day diff)
co_movement = ts_corr_binary(ret1, ts_diff(vol_log, 1), 10)
# Temporal normalization instead of ts_max
normalized = ts_zscore(co_movement, 60)
# Standard pipeline: Smooth -> Neutralize -> Scale
smoothed = ts_mean_exp(normalized, 5, 0.3)
alpha = cs_scale(cs_indneut(cs_rank(smoothed), industry))
```

</details>

---

<!-- alpha-tracker:uuid:9d5751bd3145483b81518f9bd6c01b6b -->
<!-- alpha-meta:{"uuid":"9d5751bd3145483b81518f9bd6c01b6b","simulatedOn":"October 4, 2026 at 23:18:39","settings":{"delay":null,"lookback":"300","mode":"fast","neutralization":"subindustry","region":"us","universe":null}} -->
## Alpha 636013

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.06 | 0.064 | 0.702 | 20 | 0.072 | 1.00x1.00 | 742x741 | 455 | 198 |

<details><summary>Code</summary>

```python
pm_move = (close - close_price_first_hour) / close_price_first_hour
sig = -ts_mean(pm_move, 3)
alpha = cs_scale(cs_indneut(cs_rank(sig), subindustry))
# lookback = 300
```

</details>

---

<!-- alpha-tracker:uuid:433de7e59ca74f5ab91ae328b57444ec -->
<!-- alpha-meta:{"uuid":"433de7e59ca74f5ab91ae328b57444ec","simulatedOn":"October 4, 2026 at 23:17:59","settings":{"delay":null,"lookback":"300","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 635991

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.053 | 0.073 | 0.546 | 28.2 | 0.072 | 1.00x1.00 | 775x775 | 653 | 282 |

<details><summary>Code</summary>

```python
reversal = -ret5
low_vol_weight = 2.0 - ts_rank(volume, 20)    # ts_rank ∈ [1,2] per guide → weight ∈ [0,1]
raw = reversal * low_vol_weight
sig = ts_mean_exp(raw, 3, 0.5)
alpha = cs_scale(cs_indneut(cs_rank(sig), industry))
# lookback = 300
```

</details>

---

<!-- alpha-tracker:uuid:9c0b7512302f41d48985911b5377555f -->
<!-- alpha-meta:{"uuid":"9c0b7512302f41d48985911b5377555f","simulatedOn":"October 4, 2026 at 23:16:20","settings":{"delay":null,"lookback":"300","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 635940

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.055 | 0.035 | 0.257 | 6.7 | 0.108 | 1.00x1.00 | 772x772 | 1525 | 629 |

<details><summary>Code</summary>

```python
rel_volume = ts_rank(volume, 10)
rel_price  = ts_rank((high + low + close) / 3.0, 10)
co = ts_corr_binary(rel_volume, rel_price, 10)
sig = ts_mean_exp(co, 5, 0.3)
alpha = cs_scale(cs_indneut(cs_rank(-sig), industry))
# lookback = 300
```

</details>

---

<!-- alpha-tracker:uuid:d7091af686934d8fa1525fb19606f9e7 -->
<!-- alpha-meta:{"uuid":"d7091af686934d8fa1525fb19606f9e7","simulatedOn":"October 4, 2026 at 23:13:03","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 635457

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.073 | 0.04 | 0.099 | 4.6 | 0.233 | 1.00x1.00 | 511x511 | 530 | 252 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = cash_gap + asset_gap
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:5ea8e3f3ee8a4afca533716fc98095cf -->
<!-- alpha-meta:{"uuid":"5ea8e3f3ee8a4afca533716fc98095cf","simulatedOn":"October 4, 2026 at 22:55:58","settings":{"delay":null,"lookback":"300","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 635358

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.035 | 0.021 | 0.209 | 11.9 | 0.077 | 1.00x1.00 | 772x772 | 1867 | 763 |

<details><summary>Code</summary>

```python
typical_price = (high + low + close) / 3.0
rel_volume = cs_rank(volume)
rel_price = cs_rank(typical_price)


co_movement = ts_corr_binary(rel_volume, rel_price, 10)
smoothed = ts_mean_exp(co_movement, 10, 0.15)


# Winsorize extreme co-movement values (outliers can inflate noise)
winsorized = cs_winsor(smoothed, 0.05, False)  # Remove bottom/top 5%


ranked_pressure = cs_rank(winsorized)


# Double neutralization: industry + market beta
alpha1 = cs_indneut(ranked_pressure, industry)
alpha2 = cs_indneut(alpha1, sector)  # Optional: sector neutralization too


alpha = cs_scale(-alpha2)


# Recommended lookback: 300
```

</details>

---

<!-- alpha-tracker:uuid:deff09a3bd78467f96addfb74aa27418 -->
<!-- alpha-meta:{"uuid":"deff09a3bd78467f96addfb74aa27418","simulatedOn":"October 4, 2026 at 22:55:15","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 635332

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.014 | 0.008 | 0.178 | 14.4 | 0.034 | 1.00x1.00 | 771x771 | 2252 | 909 |

<details><summary>Code</summary>

```python
typical_price = (high + low + close) / 3.0
co_movement = ts_corr_binary(cs_rank(volume), cs_rank(typical_price), 10)
normed = ts_zscore(co_movement, 60)
smoothed = ts_mean_exp(normed, 20, 0.1)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-smoothed, 0.02, False))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:9482425a3d874e8c87eee8f2b02e7d8a -->
<!-- alpha-meta:{"uuid":"9482425a3d874e8c87eee8f2b02e7d8a","simulatedOn":"October 4, 2026 at 22:54:25","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 635303

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.053 | 0.027 | 0.377 | 10 | 0.086 | 1.00x1.00 | 772x772 | 1240 | 535 |

<details><summary>Code</summary>

```python
typical_price = (high + low + close) / 3.0
co_movement = ts_corr_binary(cs_rank(volume), cs_rank(typical_price), 5)
recent = ts_rank(co_movement, 20)
smoothed = ts_mean_exp(recent, 10, 0.2)
alpha = cs_scale(cs_indneut(cs_rank(-smoothed), industry))
```

</details>

---

<!-- alpha-tracker:uuid:fecc72ec526b429aa3e10ec4e96072f8 -->
<!-- alpha-meta:{"uuid":"fecc72ec526b429aa3e10ec4e96072f8","simulatedOn":"October 4, 2026 at 22:53:14","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 635264

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.053 | 0.034 | 0.313 | 10.4 | 0.094 | 1.00x1.00 | 769x775 | 961 | 400 |

<details><summary>Code</summary>

```python
typical_price = (high + low + close) / 3.0
rel_volume = cs_rank(volume)
rel_price = cs_rank(typical_price)


# Shared 5d correlation
co_5d = ts_corr_binary(rel_volume, rel_price, 5)


# Alpha 1
recent_peak = ts_max(cs_rank(co_5d), 5)
alpha1 = -recent_peak


# Alpha 2
co_10d = ts_corr_binary(rel_volume, rel_price, 10)
co_20d = ts_corr_binary(rel_volume, rel_price, 20)


smooth_5d = ts_mean_exp(co_5d, 8, 0.12)
smooth_10d = ts_mean_exp(co_10d, 12, 0.15)
smooth_20d = ts_mean_exp(co_20d, 15, 0.18)


avg_rank = (cs_rank(smooth_5d) +cs_rank(smooth_10d) +cs_rank(smooth_20d)) / 3.0


alpha2 = cs_scale(cs_indneut(at_nan2zero(avg_rank), industry))


# Combine: Alpha 1 + reversed Alpha 2
alpha = alpha1 + (-alpha2)
```

</details>

---

<!-- alpha-tracker:uuid:d9ed77f588844ab5a825a5cf445362ba -->
<!-- alpha-meta:{"uuid":"d9ed77f588844ab5a825a5cf445362ba","simulatedOn":"October 4, 2026 at 22:50:43","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 635212

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.097 | 0.052 | 0.098 | 5.9 | 0.309 | 1.00x1.00 | 549x550 | 535 | 235 |

<details><summary>Code</summary>

```python
cash_gap = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_gap = cs_winsor(cash_gap, 0.02, False)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)
cash_gap = cs_indneut(cash_gap, industry)
cash_gap = cs_scale(cash_gap)
cash_gap = cs_zscore(cash_gap)
cash_gap = at_nan2zero(cash_gap)


asset_gap = ts_fill(total_assets)
asset_gap = ts_norm(asset_gap, 126)
asset_gap = asset_gap - ts_fill(cash_and_investments_to_current_assets_pct)
asset_gap = ts_norm(asset_gap, 10)
asset_gap = cs_rank(asset_gap)
asset_gap = cs_indneut(asset_gap, industry)
asset_gap = cs_scale(asset_gap)
asset_gap = cs_zscore(asset_gap)
asset_gap = at_nan2zero(asset_gap)


combined = cash_gap + asset_gap
combined = cs_indneut(combined, industry)
alpha = cs_scale(combined)
```

</details>

---

<!-- alpha-tracker:uuid:04cc3aa0af5f4821845179dbe8cb9441 -->
<!-- alpha-meta:{"uuid":"04cc3aa0af5f4821845179dbe8cb9441","simulatedOn":"October 4, 2026 at 22:49:14","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 635180

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.073 | 0.043 | 0.115 | 7.2 | 0.214 | 1.00x1.00 | 730x737 | 456 | 196 |

<details><summary>Code</summary>

```python
cash_edge = cs_rank(ts_fill(cash_from_operations)) - cs_rank(ts_fill(trailing_12_month_diluted_eps))
cash_core = cs_winsor(cash_edge, 0.02, False)
cash_core = at_nan2zero(cs_zscore(cash_core))
cash_core = cs_indneut(cash_core, industry)
cash_core = cs_scale(cash_core)
cash_core = at_nan2zero(cs_zscore(cash_core))
cash_core = cs_scale(cash_core)


asset_gap = ts_norm(ts_norm(ts_fill(total_assets), 126) - ts_fill(cash_and_investments_to_current_assets_pct), 10)
asset_core = cs_rank(asset_gap)
asset_core = cs_indneut(asset_core, industry)
asset_core = cs_scale(asset_core)
asset_core = at_nan2zero(cs_zscore(asset_core))


combined_signal = at_nan2zero(cash_core) + at_nan2zero(asset_core)
alpha = cs_scale(cs_indneut(combined_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:5f5858d6b21948dc87dd406d4e29c5ea -->
<!-- alpha-meta:{"uuid":"5f5858d6b21948dc87dd406d4e29c5ea","simulatedOn":"October 4, 2026 at 22:48:02","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 635147

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.097 | 0.052 | 0.098 | 5.9 | 0.309 | 1.00x1.00 | 549x550 | 535 | 235 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor((cs_rank(ts_fill(cash_from_operations))-cs_rank(ts_fill(trailing_12_month_diluted_eps))),0.02,False))),industry)))) + at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_fill(total_assets),126)-ts_fill(cash_and_investments_to_current_assets_pct)),10)),industry))))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:dc0d62e85fcf4ed0abc9aa23479ba039 -->
<!-- alpha-meta:{"uuid":"dc0d62e85fcf4ed0abc9aa23479ba039","simulatedOn":"October 4, 2026 at 22:47:40","settings":{"delay":null,"lookback":"300","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 635133

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.04 | -0.027 | 0.205 | 43.5 | -0.087 | 1.00x1.00 | 772x772 | 1983 | 714 |

<details><summary>Code</summary>

```python
typical_price = (high + low + close) / 3.0
rel_volume = cs_rank(volume)
rel_price = cs_rank(typical_price)


# Three correlation horizons
co_5d = ts_corr_binary(rel_volume, rel_price, 5)
co_10d = ts_corr_binary(rel_volume, rel_price, 10)
co_20d = ts_corr_binary(rel_volume, rel_price, 20)


# Smooth each
smooth_5d = ts_mean_exp(co_5d, 8, 0.12)
smooth_10d = ts_mean_exp(co_10d, 12, 0.15)
smooth_20d = ts_mean_exp(co_20d, 15, 0.18)


# Average ranks across horizons
avg_rank = (cs_rank(smooth_5d) + cs_rank(smooth_10d) + cs_rank(smooth_20d)) / 3.0


# Safe combination
alpha = cs_scale(cs_indneut(at_nan2zero(avg_rank), industry))


# Recommended lookback: 300
```

</details>

---

<!-- alpha-tracker:uuid:5ef66457bdc84c7a83f5b316035ebcfa -->
<!-- alpha-meta:{"uuid":"5ef66457bdc84c7a83f5b316035ebcfa","simulatedOn":"October 4, 2026 at 22:46:19","settings":{"delay":null,"lookback":"300","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 635085

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.04 | 0.023 | 0.342 | 9.1 | 0.069 | 1.00x1.00 | 770x770 | 1292 | 552 |

<details><summary>Code</summary>

```python
typical_price = (high + low + close) / 3.0
rel_volume = cs_rank(volume)
rel_price = cs_rank(typical_price)


# Delay co-movement by 1 day to use yesterday's signal for today's position
co_movement = ts_corr_binary(rel_volume, rel_price, 5)
co_movement_delayed = ts_delay(co_movement, 1)


smoothed = ts_mean_exp(co_movement_delayed, 10, 0.2)
ranked_pressure = cs_rank(smoothed)


# Long high co-movement (not short)
alpha = -1*cs_scale(cs_indneut(ranked_pressure, industry)) + cs_scale(cs_indneut(cs_rank(-smoothed), industry))


# Recommended lookback: 300
```

</details>

---

<!-- alpha-tracker:uuid:3bbd02febf32421ea5bd8a34dcf8c233 -->
<!-- alpha-meta:{"uuid":"3bbd02febf32421ea5bd8a34dcf8c233","simulatedOn":"October 4, 2026 at 22:44:57","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 635029

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.011 | -0.004 | 0.226 | 9.8 | -0.024 | 1.00x1.00 | 772x772 | 813 | 352 |

<details><summary>Code</summary>

```python
typical_price = (high + low + close) / 3.0
co_movement = ts_corr_binary(cs_rank(volume), cs_rank(typical_price), 10)
raw = ts_norm(co_movement, 60)
smoothed = ts_mean_exp(raw, 15, 0.15)
alpha = cs_scale(cs_indneut(cs_rank(-smoothed), industry))
```

</details>

---

<!-- alpha-tracker:uuid:91279b774b0f4c828ce1ff87d7fd8488 -->
<!-- alpha-meta:{"uuid":"91279b774b0f4c828ce1ff87d7fd8488","simulatedOn":"October 4, 2026 at 22:43:18","settings":{"delay":null,"lookback":"300","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 634965

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.027 | -0.016 | 0.209 | 26.1 | -0.059 | 1.00x1.00 | 770x770 | 1852 | 752 |

<details><summary>Code</summary>

```python
typical_price = (high + low + close) / 3.0
rel_volume = cs_rank(volume)
rel_price = cs_rank(typical_price)


# Delay co-movement by 1 day to use yesterday's signal for today's position
co_movement = ts_corr_binary(rel_volume, rel_price, 10)
co_movement_delayed = ts_delay(co_movement, 1)


smoothed = ts_mean_exp(co_movement_delayed, 10, 0.15)
ranked_pressure = cs_rank(smoothed)


# Long high co-movement (not short)
alpha = cs_scale(cs_indneut(ranked_pressure, industry))


# Recommended lookback: 300
```

</details>

---

<!-- alpha-tracker:uuid:0a80cc9e68e748b782ecaadf21dcadcd -->
<!-- alpha-meta:{"uuid":"0a80cc9e68e748b782ecaadf21dcadcd","simulatedOn":"October 4, 2026 at 22:42:29","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 634936

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.055 | 0.032 | 0.342 | 10.7 | 0.093 | 1.00x1.00 | 772x772 | 1309 | 552 |

<details><summary>Code</summary>

```python
typical_price = (high + low + close) / 3.0
rel_volume = cs_rank(volume)
rel_price = cs_rank(typical_price)
co_movement = ts_corr_binary(rel_volume, rel_price, 5)
smoothed = ts_mean_exp(co_movement, 10, 0.2)
alpha = cs_scale(cs_indneut(cs_rank(-smoothed), industry))
```

</details>

---

<!-- alpha-tracker:uuid:49b569b5d5b140848689bbb72e2b54bf -->
<!-- alpha-meta:{"uuid":"49b569b5d5b140848689bbb72e2b54bf","simulatedOn":"October 4, 2026 at 22:40:39","settings":{"delay":null,"lookback":"300","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 634882

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.035 | 0.021 | 0.209 | 11.8 | 0.076 | 1.00x1.00 | 772x772 | 1861 | 746 |

<details><summary>Code</summary>

```python
typical_price = (high + low + close) / 3.0
rel_volume = cs_rank(volume)
rel_price = cs_rank(typical_price)


# Longer correlation window (10 days) captures sustained co-movement
co_movement = ts_corr_binary(rel_volume, rel_price, 10)


# Smooth to reduce noise while preserving signal
smoothed = ts_mean_exp(co_movement, 10, 0.15)


ranked_pressure = cs_rank(smoothed)
alpha = -cs_scale(cs_indneut(ranked_pressure, industry))


# Recommended lookback: 300
```

</details>

---

<!-- alpha-tracker:uuid:6ff84216cca2476ea2a58a5b364be1ab -->
<!-- alpha-meta:{"uuid":"6ff84216cca2476ea2a58a5b364be1ab","simulatedOn":"October 4, 2026 at 22:39:56","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 634860

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.05 | 0.029 | 0.279 | 10.3 | 0.094 | 1.00x1.00 | 770x773 | 1535 | 641 |

<details><summary>Code</summary>

```python
typical_price = (high + low + close) / 3.0
volume_rank = cs_rank(volume)
price_rank = cs_rank(typical_price)
corr_signal = ts_corr_binary(volume_rank, price_rank, 5)
smoothed_corr = ts_mean_exp(corr_signal, 10, 0.1)
alpha = -cs_rank(smoothed_corr)
```

</details>

---

<!-- alpha-tracker:uuid:ed4c15b322944a10844564c3a938e303 -->
<!-- alpha-meta:{"uuid":"ed4c15b322944a10844564c3a938e303","simulatedOn":"October 4, 2026 at 22:38:42","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 634830

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.051 | 0.03 | 0.392 | 9.8 | 0.082 | 1.00x1.00 | 772x771 | 1202 | 488 |

<details><summary>Code</summary>

```python
typical_price = (high + low + close) / 3.0
volume_rank = cs_rank(volume)
price_rank = cs_rank(typical_price)
corr_signal = ts_corr_binary(volume_rank, price_rank, 5)
alpha = -ts_mean(cs_rank(corr_signal), 5)
```

</details>

---

<!-- alpha-tracker:uuid:8348db20b23444fa9eec7268ca9a1ef6 -->
<!-- alpha-meta:{"uuid":"8348db20b23444fa9eec7268ca9a1ef6","simulatedOn":"October 4, 2026 at 22:21:02","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 634302

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.062 | 0.034 | 0.413 | 7.4 | 0.096 | 1.00x1.00 | 750x794 | 586 | 255 |

<details><summary>Code</summary>

```python
typical_price = (high + low + close) / 3.0
rel_volume = cs_rank(volume)
rel_price = cs_rank(typical_price)
co_movement = ts_corr_binary(rel_volume, rel_price, 5)
ranked_pressure = cs_rank(co_movement)
recent_peak = ts_max(ranked_pressure, 5)
alpha = -recent_peak
```

</details>

---

<!-- alpha-tracker:uuid:ed0c86438f3a40599d0a411d021f122d -->
<!-- alpha-meta:{"uuid":"ed0c86438f3a40599d0a411d021f122d","simulatedOn":"October 4, 2026 at 22:09:23","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"market","region":"us","universe":null}} -->
## Alpha 633944

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.002 | 0.005 | 0.096 | 74.8 | 0.007 | 0.99x0.99 | 633x570 | 2093 | 870 |

<details><summary>Code</summary>

```python
# 12-month stock return from adjusted closes (dimensionless)
twelve_month_return = (close - ts_delay(close, 252)) / at_zero2nan(ts_delay(close, 252))
# 12-month market return, same construction (close_spx is 2D, like ret1_spx)
market_twelve_month = (close_spx - ts_delay(close_spx, 252)) / at_zero2nan(ts_delay(close_spx, 252))
# Strip market direction: idiosyncratic long-horizon return (cf. ret1 - ret1_spx convention)
idiosyncratic_return = twelve_month_return - market_twelve_month
# Fade it: long past losers, short past winners
long_term_reversal = -idiosyncratic_return
alpha = cs_indneut(long_term_reversal, industry)
```

</details>

---

<!-- alpha-tracker:uuid:16ab4a50d2a54636810e9b8fddc3936c -->
<!-- alpha-meta:{"uuid":"16ab4a50d2a54636810e9b8fddc3936c","simulatedOn":"October 4, 2026 at 22:02:49","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 633712

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.05 | 0.075 | 1.373 | 36.8 | 0.042 | 1.00x1.00 | 774x775 | 334 | 143 |

<details><summary>Code</summary>

```python
# Block 1: industry-neutral 1-day reversal (cs_rank for outlier robustness)
reversal = cs_indneut(cs_rank(-ret1), industry)


# Block 2: earnings-proximity clock, spikes in final days before report
# trading_days_until_next_earnings_announcement >= 0 (0..127), so max(.,0) is a no-op
days_to_earnings = trading_days_until_next_earnings_announcement
clock = 0.3 + 0.7/(1.0 + days_to_earnings)
alpha = cs_indneut(reversal * clock, industry)
```

</details>

---

<!-- alpha-tracker:uuid:01686b535e604ec48140618bab9dcf64 -->
<!-- alpha-meta:{"uuid":"01686b535e604ec48140618bab9dcf64","simulatedOn":"October 4, 2026 at 21:58:34","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 633556

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.064 | 0.1 | 1.383 | 42.2 | 0.055 | 0.97x0.97 | 770x779 | 244 | 94 |

<details><summary>Code</summary>

```python
# Block 1: industry-neutral 1-day reversal (cs_rank for outlier robustness)
reversal = cs_indneut(cs_rank(-ret1), industry)


# Block 2: earnings-proximity clock, spikes in final days before report
# trading_days_until_next_earnings_announcement >= 0 (0..127), so max(.,0) is a no-op
days_to_earnings = trading_days_until_next_earnings_announcement
clock = 1.0 / (1.0 + days_to_earnings)


# Combine: reversal weighted by clock, re-neutralized after weighting
alpha = cs_indneut(reversal * clock, industry)
```

</details>

---

<!-- alpha-tracker:uuid:eeb62adfb5764c5e83778478893a29ce -->
<!-- alpha-meta:{"uuid":"eeb62adfb5764c5e83778478893a29ce","simulatedOn":"October 4, 2026 at 21:42:55","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 633154

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.047 | 0.036 | 0.65 | 14.4 | 0.059 | 1.00x1.00 | 770x770 | 639 | 270 |

<details><summary>Code</summary>

```python
def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))


prev = at_zero2nan(ts_delay(close, 1))
gap = (open - prev) / prev
gapz = np.clip(gap / at_zero2nan(ts_std(gap, 20)), -3, 3)
intra = (close - open) / open
izs = intra / at_zero2nan(ts_std(intra, 20))


gv = at_zero2nan(ts_delay(ts_std(gap, 40), 1))
g  = np.clip(gap / gv, -3, 3)
i  = np.clip(izs, -3, 3)


alpha = finish(-ts_decay_linear(g, 5))
```

</details>

---

<!-- alpha-tracker:uuid:10aad116316142f2a840d1a4ff236731 -->
<!-- alpha-meta:{"uuid":"10aad116316142f2a840d1a4ff236731","simulatedOn":"October 4, 2026 at 21:40:23","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 633081

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.016 | -0.014 | 0.44 | 32.3 | -0.024 | 0.78x0.78 | 952x597 | 126 | 57 |

<details><summary>Code</summary>

```python
annual_return = ts_norm(ts_sum(ret1, 252), 252)
reversal_signal = -cs_zscore(annual_return)
alpha = cs_scale(cs_indneut(reversal_signal, industry))
```

</details>

---

<!-- alpha-tracker:uuid:1d33b654dc914d8cb2542c8418703691 -->
<!-- alpha-meta:{"uuid":"1d33b654dc914d8cb2542c8418703691","simulatedOn":"October 4, 2026 at 21:39:32","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"market","region":"us","universe":null}} -->
## Alpha 633038

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.005 | 0.007 | 0.099 | 42.9 | 0.015 | 1.00x1.00 | 772x774 | 2777 | 1020 |

<details><summary>Code</summary>

```python
m     = ret1_spx                                   # market return (S&P 500), in place of barra_beta
beta  = (ts_mean(ret1 * m, 126) - ts_mean(ret1, 126) * ts_mean(m, 126)) / at_zero2nan(ts_std(m, 126) ** 2)
idio  = ret1 - beta * m                            # daily idiosyncratic return


twelve_month_return = ts_sum(idio, 252) / at_zero2nan(ts_std(idio, 252) * np.sqrt(252))   # trailing 1-year idiosyncratic return, vol-standardized
long_term_reversal  = -twelve_month_return                                                 # fade it: long the 12-month laggards, short the winners
alpha = cs_scale(cs_factorneut(cs_rank(long_term_reversal), [beta], int_factors=[industry]))   # remove beta and industry exposure
```

</details>

---

<!-- alpha-tracker:uuid:ad821972b5d943c08d2b6125e51b2ba4 -->
<!-- alpha-meta:{"uuid":"ad821972b5d943c08d2b6125e51b2ba4","simulatedOn":"October 4, 2026 at 18:46:53","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 628461

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.061 | 0.074 | 1.373 | 29.8 | 0.052 | 1.00x1.00 | 774x774 | 366 | 154 |

<details><summary>Code</summary>

```python
z = -ts_zscore(ret1, 252)                          # your 0.071 base


# A: industry neutralization: reversal is stronger against industry peers
alpha = cs_scale(cs_indneut(cs_rank(z), industry))


# B: drop earnings-driven moves: news moves tend to continue, not revert
# dte = trading_days_until_next_earnings_announcement
# just_reported = ts_max(ts_diff(dte, 1), 3) > 5     # announcement in the last ~3 days
# alpha = cs_scale(cs_indneut(cs_rank(np.where(just_reported, np.nan, z)), industry))


# C: upweight low-volume moves: thin-volume moves revert, heavy-volume ones carry info
# vol_ratio = volume / at_zero2nan(ts_mean(volume, 20))
# w = 3.0 - cs_scale(vol_ratio)                      # in [1, 2]
# alpha = cs_scale(cs_indneut(cs_rank(z * w), industry))


# D: residual returns: fade the stock-specific move only
# alpha = cs_scale(cs_indneut(cs_rank(-ts_zscore(ret1 - beta * ret1_spx, 252)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:4da9bc256f524ca99e556098c8edf1d0 -->
<!-- alpha-meta:{"uuid":"4da9bc256f524ca99e556098c8edf1d0","simulatedOn":"October 4, 2026 at 18:38:19","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 628214

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 | 0 | 0.038 | 67.8 | 0 | 1.00x1.00 | 736x807 | 553 | 224 |

<details><summary>Code</summary>

```python
alpha = barra_beta
```

</details>

---

<!-- alpha-tracker:uuid:76e8ea7565f14e4faa8f56afaeb67ca3 -->
<!-- alpha-meta:{"uuid":"76e8ea7565f14e4faa8f56afaeb67ca3","simulatedOn":"October 4, 2026 at 18:37:40","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 628106

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.053 | 0.067 | 0.615 | 31.3 | 0.068 | 1.00x1.00 | 775x775 | 728 | 307 |

<details><summary>Code</summary>

```python
m     = ret1_spx
beta  = (ts_mean(ret1 * m, 126) - ts_mean(ret1, 126) * ts_mean(m, 126)) / at_zero2nan(ts_std(m, 126) ** 2)
resid = ret1 - beta * m                               # idiosyncratic daily return
z     = resid / at_zero2nan(ts_std(resid, 63))        # vol-scaled
rev   = -ts_sum(z, 5)                                 # fade the 5-day idiosyncratic move
alpha = cs_scale(cs_factorneut(cs_rank(rev), [beta], int_factors=[industry]))
```

</details>

---

<!-- alpha-tracker:uuid:164f7bb1ad084d45bc2ed1d59ee3feba -->
<!-- alpha-meta:{"uuid":"164f7bb1ad084d45bc2ed1d59ee3feba","simulatedOn":"October 4, 2026 at 18:28:25","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 627771

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.071 | 0.095 | 1.446 | 35.5 | 0.059 | 1.00x1.00 | 778x770 | 353 | 145 |

<details><summary>Code</summary>

```python
history_score = ts_zscore(ret1, 252)
reversal_signal = -history_score
alpha = cs_factorneut(reversal_signal, [barra_beta])
```

</details>

---

<!-- alpha-tracker:uuid:a58e7370e67942dea1b13b1144b59eaf -->
<!-- alpha-meta:{"uuid":"a58e7370e67942dea1b13b1144b59eaf","simulatedOn":"October 4, 2026 at 18:08:41","settings":{"delay":null,"lookback":"200","mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 626921

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.094 | 0.075 | 0.475 | 9.3 | 0.137 | 1.00x1.00 | 779x771 | 863 | 369 |

<details><summary>Code</summary>

```python
lookback = 200
clv = ((close - low) - (high - close)) / at_zero2nan(high - low)
eq  = ts_fill(total_shareholders_equity)
ok  = eq > 0                                   # negative equity flips ROE and leverage signs
roe = np.where(ok, ts_fill(return_on_equity), np.nan)
lev = np.where(ok, ts_fill(net_debt_to_shareholders_equity), np.nan)


quality      = cs_rank(roe) - cs_rank(lev)
clv_reversal = -cs_rank(ts_mean(clv, 5))       # the "- 1.5" does nothing under cs_zscore
alpha = at_zero2nan(at_nan2zero(cs_zscore(quality)) + 0.5 * at_nan2zero(cs_zscore(clv_reversal)))
```

</details>

---

<!-- alpha-tracker:uuid:164c1371868a406bac9e51b430d887a0 -->
<!-- alpha-meta:{"uuid":"164c1371868a406bac9e51b430d887a0","simulatedOn":"October 4, 2026 at 17:50:12","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 626893

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.074 | 0.098 | 1.446 | 33 | 0.062 | 1.00x1.00 | 778x769 | 352 | 145 |

<details><summary>Code</summary>

```python
history_score = ts_zscore(ret1, 252)
reversal_signal = -history_score
alpha = cs_factorneut(reversal_signal, [barra_beta])
```

</details>

---

<!-- alpha-tracker:uuid:9682a1411a27439fb50e4c3c5fb6bf4e -->
<!-- alpha-meta:{"uuid":"9682a1411a27439fb50e4c3c5fb6bf4e","simulatedOn":"October 4, 2026 at 17:48:18","settings":{"delay":null,"lookback":"200","mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 626852

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.1 | 0.076 | 0.416 | 12.6 | 0.155 | 1.00x1.00 | 777x772 | 1045 | 448 |

<details><summary>Code</summary>

```python
lookback = 200
clv = ((close - low) - (high - close)) / at_zero2nan(high - low)
eq  = ts_fill(total_shareholders_equity)
ok  = eq > 0                                   # negative equity flips ROE and leverage signs
roe = np.where(ok, ts_fill(return_on_equity), np.nan)
lev = np.where(ok, ts_fill(net_debt_to_shareholders_equity), np.nan)


quality      = cs_rank(roe) - cs_rank(lev)
clv_reversal = -cs_rank(ts_mean(clv, 5))       # the "- 1.5" does nothing under cs_zscore
alpha = at_zero2nan(at_nan2zero(cs_zscore(quality)) + 0.5 * at_nan2zero(cs_zscore(clv_reversal)))
```

</details>

---

<!-- alpha-tracker:uuid:1b434c9520ee4f5da3c495a7664dfd66 -->
<!-- alpha-meta:{"uuid":"1b434c9520ee4f5da3c495a7664dfd66","simulatedOn":"October 4, 2026 at 17:47:14","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 626829

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.081 | 0.079 | 0.566 | 15.9 | 0.108 | 0.98x0.98 | 235x232 | 239 | 106 |

<details><summary>Code</summary>

```python
clv          = ((close - low) - (high - close)) / at_zero2nan(high - low)
clv_reversal = -(cs_rank(ts_mean(clv, 3)) - 1.5)
quality      = cs_rank(return_on_equity) - cs_rank(net_debt_to_shareholders_equity)
alpha        = cs_zscore(quality) + cs_zscore(clv_reversal)
```

</details>

---

<!-- alpha-tracker:uuid:04ba71d4966245bcbb6fd546259b02c4 -->
<!-- alpha-meta:{"uuid":"04ba71d4966245bcbb6fd546259b02c4","simulatedOn":"October 4, 2026 at 17:46:44","settings":{"delay":null,"lookback":"120","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 626811

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.043 | 0.031 | 0.688 | 16.5 | 0.052 | 1.00x1.00 | 772x771 | 617 | 262 |

<details><summary>Code</summary>

```python
lookback = 120
prev  = at_zero2nan(ts_delay(close, 1))
gap   = (open - prev) / prev
gapz  = np.clip(gap / at_zero2nan(ts_std(gap, 20)), -3, 3)
intra = (close - open) / open
izs   = intra / at_zero2nan(ts_std(intra, 20))


fill  = -gapz * izs
alpha = cs_scale(cs_indneut(cs_rank(-ts_decay_linear(gapz, 5) * ts_rank(fill, 10)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:e1bb9b09a5114b2fa134a4910a96c97a -->
<!-- alpha-meta:{"uuid":"e1bb9b09a5114b2fa134a4910a96c97a","simulatedOn":"October 4, 2026 at 17:45:42","settings":{"delay":null,"lookback":"120","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 626771

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.029 | 0.021 | 0.649 | 16 | 0.036 | 1.00x1.00 | 771x771 | 638 | 272 |

<details><summary>Code</summary>

```python
lookback = 120
prev  = at_zero2nan(ts_delay(close, 1))
gap   = (open - prev) / prev
gapz  = np.clip(gap / at_zero2nan(ts_std(gap, 20)), -3, 3)
intra = (close - open) / open
izs   = intra / at_zero2nan(ts_std(intra, 20))


rgap  = ts_beta_resid(gapz, cs_mean(gapz), 60)
alpha = cs_scale(cs_indneut(cs_rank(-ts_decay_linear(rgap, 5)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:b9f6c4d2f985498b9c188cecb2920c4b -->
<!-- alpha-meta:{"uuid":"b9f6c4d2f985498b9c188cecb2920c4b","simulatedOn":"October 4, 2026 at 17:44:21","settings":{"delay":null,"lookback":"120","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 626737

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.044 | 0.034 | 0.651 | 15.1 | 0.055 | 1.00x1.00 | 771x771 | 645 | 274 |

<details><summary>Code</summary>

```python
lookback = 120
prev  = at_zero2nan(ts_delay(close, 1))
gap   = (open - prev) / prev
gapz  = np.clip(gap / at_zero2nan(ts_std(gap, 20)), -3, 3)
intra = (close - open) / open
izs   = intra / at_zero2nan(ts_std(intra, 20))
alpha = cs_scale(cs_indneut(cs_rank(-ts_decay_linear(gapz, 5)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:9ca62e1a98ea4434a2897f73e512641f -->
<!-- alpha-meta:{"uuid":"9ca62e1a98ea4434a2897f73e512641f","simulatedOn":"October 4, 2026 at 14:36:40","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 620461

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.087 | 0.084 | 0.61 | 14.3 | 0.111 | 0.98x0.98 | 235x232 | 219 | 96 |

<details><summary>Code</summary>

```python
clv          = ((close - low) - (high - close)) / at_zero2nan(high - low)
clv_reversal = -(cs_rank(ts_mean(clv, 3)) - 1.5)
quality      = cs_rank(return_on_equity) - cs_rank(net_debt_to_shareholders_equity)
alpha        = cs_zscore(quality) + cs_zscore(clv_reversal)
```

</details>

---

<!-- alpha-tracker:uuid:93403c98d1094122be0d58962b4cabfe -->
<!-- alpha-meta:{"uuid":"93403c98d1094122be0d58962b4cabfe","simulatedOn":"October 4, 2026 at 14:07:24","settings":{"delay":null,"lookback":"60","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 620148

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.05 | 0.039 | 0.745 | 13.8 | 0.058 | 1.00x1.00 | 773x773 | 566 | 241 |

<details><summary>Code</summary>

```python
lookback = 60
prev  = at_zero2nan(ts_delay(close, 1))
vol = at_zero2nan(ts_std(ret1, lookback))
gap = ((open - prev) / prev) / vol
alpha = cs_scale(cs_indneut(cs_rank(-ts_mean(gap, 3)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:373e3fa8581b47219c961dde4c3ab09c -->
<!-- alpha-meta:{"uuid":"373e3fa8581b47219c961dde4c3ab09c","simulatedOn":"October 4, 2026 at 14:05:34","settings":{"delay":null,"lookback":"260","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 620095

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.017 | -0.039 | 0.163 | 106.4 | -0.042 | 1.00x1.00 | 773x776 | 2261 | 730 |

<details><summary>Code</summary>

```python
lookback = 260
alpha = cs_scale(cs_indneut(cs_rank(close / at_zero2nan(ts_max(high, 252))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:e83d0be34ee64a8e9c8f6e336ebda431 -->
<!-- alpha-meta:{"uuid":"e83d0be34ee64a8e9c8f6e336ebda431","simulatedOn":"October 4, 2026 at 14:05:12","settings":{"delay":null,"lookback":"520","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 620084

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.016 | 0.012 | 0.314 | 31.4 | 0.029 | 1.00x1.00 | 628x626 | 1004 | 429 |

<details><summary>Code</summary>

```python
lookback = 520
y1 = ts_delay(ret20, 232)    # return over the coming 20-day window, one year ago
y2 = ts_delay(ret20, 484)    # ...two years ago
seas  = at_zero2nan(at_nan2zero(y1) + at_nan2zero(y2))
alpha = cs_scale(cs_indneut(cs_rank(seas), industry))
```

</details>

---

<!-- alpha-tracker:uuid:726c5491e2d1495c8b879e5b96fdcf6f -->
<!-- alpha-meta:{"uuid":"726c5491e2d1495c8b879e5b96fdcf6f","simulatedOn":"October 4, 2026 at 14:02:53","settings":{"delay":null,"lookback":"60","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 620022

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.048 | 0.036 | 0.744 | 12.2 | 0.055 | 1.00x1.00 | 775x775 | 562 | 240 |

<details><summary>Code</summary>

```python
lookback = 60
prev  = at_zero2nan(ts_delay(close, 1))
gap   = ((open - prev) / prev) / at_zero2nan(ts_std(ret1, 20))
alpha = cs_scale(cs_indneut(cs_rank(-ts_sum(gap, 3)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:a5fc1a53d7884679bb078d610e544e5f -->
<!-- alpha-meta:{"uuid":"a5fc1a53d7884679bb078d610e544e5f","simulatedOn":"October 4, 2026 at 14:01:53","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 619995

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.007 | 0.007 | 0.931 | 18.3 | 0.007 | 1.00x1.00 | 783x756 | 374 | 162 |

<details><summary>Code</summary>

```python
idio_ret = ret1 - ret1_spx
residual_move = ts_sum(idio_ret, 3)
dollar_volume = close * volume
volume_shock = ts_mean(dollar_volume, 3) / at_zero2nan(ts_mean(ts_delay(dollar_volume, 3), 20))
raw = -cs_zscore(residual_move) * (cs_rank(volume_shock) - 1.5)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(raw, 0.02, False))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:90b9a897bded4e83abc8c6e407e5187b -->
<!-- alpha-meta:{"uuid":"90b9a897bded4e83abc8c6e407e5187b","simulatedOn":"October 4, 2026 at 14:00:11","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 619950

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.029 | 0.022 | 0.149 | 11.8 | 0.075 | 0.97x0.97 | 482x482 | 305 | 211 |

<details><summary>Code</summary>

```python
dte   = trading_days_until_next_earnings_announcement
reset = (ts_diff(dte, 1) > 5).astype("float")             # dte jumps up once an announcement passes
idio  = ret1 - ret1_spx
ear   = ts_sum(idio, 3) / at_zero2nan(ts_std(idio, 63))   # vol-scaled 3-day reaction
event = np.where(ts_delay(reset, 1) > 0, ear, 0.0)
pead  = at_zero2nan(ts_sum(at_nan2zero(event), 40))       # hold ~40 days after the event
alpha = cs_scale(cs_indneut(cs_zscore(cs_winsor(pead, 0.02, False)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:1443732a564646288ea8354652eba6b8 -->
<!-- alpha-meta:{"uuid":"1443732a564646288ea8354652eba6b8","simulatedOn":"October 4, 2026 at 13:58:15","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 619904

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.033 | 0.031 | 0.059 | 23 | 0.137 | 0.95x0.95 | 192x199 | 246 | 139 |

<details><summary>Code</summary>

```python
gp = ts_fill(gross_profit) / at_zero2nan(ts_fill(total_assets))
gp_change = gp - ts_delay(gp, 252)
accrual = (ts_fill(net_income) - ts_fill(cash_from_operations)) / at_zero2nan(ts_fill(total_assets))
gp_z = cs_zscore(cs_winsor(gp_change, 0.02, False))
ac_z = cs_zscore(cs_winsor(accrual, 0.02, False))
raw = gp_z - ac_z
alpha = cs_scale(cs_indneut(at_nan2zero(raw), industry))
```

</details>

---

<!-- alpha-tracker:uuid:abff0f4de9424a2ba2caa139f654bbe7 -->
<!-- alpha-meta:{"uuid":"abff0f4de9424a2ba2caa139f654bbe7","simulatedOn":"October 4, 2026 at 13:54:37","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 619798

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.033 | 0.063 | 0.819 | 36.9 | 0.036 | 1.00x1.00 | 773x766 | 506 | 218 |

<details><summary>Code</summary>

```python
idio_ret = ret1 - ret1_spx
residual_move = ts_sum(idio_ret, 3)
dollar_volume = close * volume
volume_shock = ts_mean(dollar_volume, 3) / at_zero2nan(ts_mean(ts_delay(dollar_volume, 3), 20))
raw = -cs_zscore(residual_move) * cs_rank(volume_shock)
alpha = cs_scale(cs_indneut(cs_winsor(raw, 0.02, False), industry))
```

</details>

---

<!-- alpha-tracker:uuid:2868bdb7f9cf4ae4b6767b3df0fc77fa -->
<!-- alpha-meta:{"uuid":"2868bdb7f9cf4ae4b6767b3df0fc77fa","simulatedOn":"October 4, 2026 at 13:53:45","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 619770

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.01 | -0.02 | 0.306 | 72.6 | -0.017 | 1.00x1.00 | 628x564 | 724 | 334 |

<details><summary>Code</summary>

```python
mom = np.log(at_zero2nan(ts_delay(close, 21)) / at_zero2nan(ts_delay(close, 252)))
log_ret = np.log(close / at_zero2nan(ts_delay(close, 1)))
jump = ts_max(np.abs(log_ret), 5) / at_zero2nan(ts_sum(np.abs(log_ret), 252))
raw = mom * (1.0 - cs_rank(jump))
alpha = cs_scale(cs_indneut(cs_zscore(raw), industry))
```

</details>

---

<!-- alpha-tracker:uuid:953937b37eb142bb935e562f57ac1b5b -->
<!-- alpha-meta:{"uuid":"953937b37eb142bb935e562f57ac1b5b","simulatedOn":"October 4, 2026 at 13:50:54","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 619673

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.025 | -0.06 | 0.16 | 119.4 | -0.063 | 1.00x1.00 | 775x772 | 344 | 279 |

<details><summary>Code</summary>

```python
m    = ret1_spx
beta = (ts_mean(ret1 * m, 126) - ts_mean(ret1, 126) * ts_mean(m, 126)) / at_zero2nan(ts_std(m, 126) ** 2)
b    = cs_indneut(cs_rank(beta), industry)
alpha = cs_scale(np.where(days_until_next_fomc_meeting <= 1, b, -b))
```

</details>

---

<!-- alpha-tracker:uuid:9e7cd5ac734c4e7a9c85208974880093 -->
<!-- alpha-meta:{"uuid":"9e7cd5ac734c4e7a9c85208974880093","simulatedOn":"October 4, 2026 at 13:49:52","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 619636

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.006 | 0.005 | 0.295 | 20.7 | 0.011 | 1.00x1.00 | 744x768 | 743 | 282 |

<details><summary>Code</summary>

```python
hl_ratio = np.log(high / at_zero2nan(low))
intraday_var = ts_mean(hl_ratio * hl_ratio, 20) / (4.0 * np.log(2.0))
close_return = np.log(close / at_zero2nan(ts_delay(close, 1)))
slow_std = ts_std(close_return, 20)
slow_var = slow_std * slow_std
vol_dislocation = intraday_var / at_zero2nan(slow_var)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(vol_dislocation, 0.01, True))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:b38cdeae07814496921668a23e49f9cd -->
<!-- alpha-meta:{"uuid":"b38cdeae07814496921668a23e49f9cd","simulatedOn":"October 4, 2026 at 13:49:26","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 619623

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.014 | 0.013 | 1.467 | 19.9 | 0.011 | 1.00x1.00 | 744x744 | 263 | 114 |

<details><summary>Code</summary>

```python
liquidity_ratio = volume_last_hour / at_zero2nan(ts_mean(volume_first_hour, 20))
morning_trend = return_first_hour
squeeze_factor = morning_trend * (1.0 - liquidity_ratio)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(squeeze_factor, 0.02, True))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:9917f1a9c3694602a33be090165f9658 -->
<!-- alpha-meta:{"uuid":"9917f1a9c3694602a33be090165f9658","simulatedOn":"October 4, 2026 at 13:48:02","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 618945

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.09 | 0.067 | 0.266 | 13.9 | 0.175 | 1.00x1.00 | 776x773 | 1393 | 549 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 19.5, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.3 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
```

</details>

---

<!-- alpha-tracker:uuid:1d540f5af95f476e97e8d0d4f44d9740 -->
<!-- alpha-meta:{"uuid":"1d540f5af95f476e97e8d0d4f44d9740","simulatedOn":"October 4, 2026 at 13:26:48","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 618866

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.094 | 0.066 | 0.23 | 13.9 | 0.195 | 1.00x1.00 | 773x776 | 1779 | 699 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 19.5, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.3 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
```

</details>

---

<!-- alpha-tracker:uuid:ce38a7d1bfae4a6bbb665a17d256038a -->
<!-- alpha-meta:{"uuid":"ce38a7d1bfae4a6bbb665a17d256038a","simulatedOn":"October 4, 2026 at 13:26:04","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 618838

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.093 | 0.065 | 0.229 | 13.9 | 0.194 | 1.00x1.00 | 773x776 | 1785 | 699 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 20, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.3 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
```

</details>

---

<!-- alpha-tracker:uuid:d1a7b54414a741e196f776d08984ab71 -->
<!-- alpha-meta:{"uuid":"d1a7b54414a741e196f776d08984ab71","simulatedOn":"October 4, 2026 at 13:25:11","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 618801

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.094 | 0.066 | 0.231 | 14.2 | 0.195 | 1.00x1.00 | 773x777 | 1770 | 699 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 18.5, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.3 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
```

</details>

---

<!-- alpha-tracker:uuid:0c987b819793409895f4e4839275cd7b -->
<!-- alpha-meta:{"uuid":"0c987b819793409895f4e4839275cd7b","simulatedOn":"October 4, 2026 at 13:24:22","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 618770

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.094 | 0.066 | 0.232 | 14 | 0.194 | 1.00x1.00 | 773x777 | 1766 | 699 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 17.5, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.3 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
```

</details>

---

<!-- alpha-tracker:uuid:78493ce9e7e4469abea5af742dee7d73 -->
<!-- alpha-meta:{"uuid":"78493ce9e7e4469abea5af742dee7d73","simulatedOn":"October 4, 2026 at 13:23:36","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 618739

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.094 | 0.066 | 0.234 | 13.9 | 0.194 | 1.00x1.00 | 773x776 | 1757 | 694 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 16.5, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.3 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
```

</details>

---

<!-- alpha-tracker:uuid:82a332db47504c8a96398bd729c5e622 -->
<!-- alpha-meta:{"uuid":"82a332db47504c8a96398bd729c5e622","simulatedOn":"October 4, 2026 at 13:21:53","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 618682

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.095 | 0.068 | 0.242 | 14.3 | 0.194 | 1.00x1.00 | 772x777 | 1715 | 685 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 13.5, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.3 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
```

</details>

---

<!-- alpha-tracker:uuid:01473ee3a6e14baa8dc39e7ad89a98ec -->
<!-- alpha-meta:{"uuid":"01473ee3a6e14baa8dc39e7ad89a98ec","simulatedOn":"October 4, 2026 at 13:20:59","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 618654

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.095 | 0.068 | 0.246 | 14.4 | 0.192 | 1.00x1.00 | 772x777 | 1693 | 676 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 12.5, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.3 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
```

</details>

---

<!-- alpha-tracker:uuid:55028668e7a84047b6f609af647291a0 -->
<!-- alpha-meta:{"uuid":"55028668e7a84047b6f609af647291a0","simulatedOn":"October 4, 2026 at 13:16:37","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 618482

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.087 | 0.082 | 0.383 | 12.7 | 0.141 | 1.00x1.00 | 778x772 | 1091 | 465 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(0.5 * cs_zscore(fund_quality)) + 0.5 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
```

</details>

---

<!-- alpha-tracker:uuid:4006225711204e489b268871c6371b27 -->
<!-- alpha-meta:{"uuid":"4006225711204e489b268871c6371b27","simulatedOn":"October 4, 2026 at 13:00:58","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 617940

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.054 | 0.063 | 0.265 | 20.6 | 0.105 | 1.00x1.00 | 774x776 | 1553 | 671 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
raw = at_nan2zero(cs_zscore(price_revert))   # sweep 0.3 / 0.5 / 0.7
alpha = ts_mean_exp(raw, 3, 0.3)
```

</details>

---

<!-- alpha-tracker:uuid:6cdcde77cf7d4ca98ba09dc79ef88c34 -->
<!-- alpha-meta:{"uuid":"6cdcde77cf7d4ca98ba09dc79ef88c34","simulatedOn":"October 4, 2026 at 12:59:37","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 617894

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.072 | 0.051 | 0.131 | 13.5 | 0.199 | 1.00x1.00 | 765x785 | 2557 | 855 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
raw = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.25 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
alpha = ts_mean_exp(raw, 3, 0.3)
```

</details>

---

<!-- alpha-tracker:uuid:8a8a82f2cccc47c69caa8157a7067c16 -->
<!-- alpha-meta:{"uuid":"8a8a82f2cccc47c69caa8157a7067c16","simulatedOn":"October 4, 2026 at 12:58:33","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 617869

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.076 | 0.054 | 0.149 | 12.8 | 0.198 | 1.00x1.00 | 773x777 | 2386 | 862 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
raw = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.322 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
alpha = ts_mean_exp(raw, 3, 0.3)
```

</details>

---

<!-- alpha-tracker:uuid:715716f575524815aadba5ea9f7406a9 -->
<!-- alpha-meta:{"uuid":"715716f575524815aadba5ea9f7406a9","simulatedOn":"October 4, 2026 at 12:57:51","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 617835

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.077 | 0.054 | 0.155 | 12.6 | 0.196 | 1.00x1.00 | 774x775 | 2322 | 855 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
raw = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.35 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
alpha = ts_mean_exp(raw, 3, 0.3)
```

</details>

---

<!-- alpha-tracker:uuid:6fde38f591cd4eaf8c44f4c9e2f393b2 -->
<!-- alpha-meta:{"uuid":"6fde38f591cd4eaf8c44f4c9e2f393b2","simulatedOn":"October 4, 2026 at 12:57:13","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 617810

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.078 | 0.056 | 0.166 | 12.2 | 0.193 | 1.00x1.00 | 777x773 | 2215 | 840 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
raw = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.4 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
alpha = ts_mean_exp(raw, 3, 0.3)
```

</details>

---

<!-- alpha-tracker:uuid:907f29c523ff4b49871fc2905b895651 -->
<!-- alpha-meta:{"uuid":"907f29c523ff4b49871fc2905b895651","simulatedOn":"October 4, 2026 at 12:56:33","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 617785

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.079 | 0.057 | 0.175 | 11.9 | 0.188 | 1.00x1.00 | 778x771 | 2124 | 820 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
raw = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.45 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
alpha = ts_mean_exp(raw, 3, 0.3)
```

</details>

---

<!-- alpha-tracker:uuid:05dc0c2e81d54c3ab50abb5d68d6a2a4 -->
<!-- alpha-meta:{"uuid":"05dc0c2e81d54c3ab50abb5d68d6a2a4","simulatedOn":"October 4, 2026 at 12:55:44","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 617752

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.075 | 0.062 | 0.209 | 10.5 | 0.165 | 1.00x1.00 | 779x771 | 1837 | 746 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
raw = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.7 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
alpha = ts_mean_exp(raw, 3, 0.3)
```

</details>

---

<!-- alpha-tracker:uuid:4eaacf5b55674e229c965e8cf3622f4b -->
<!-- alpha-meta:{"uuid":"4eaacf5b55674e229c965e8cf3622f4b","simulatedOn":"October 4, 2026 at 12:55:15","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 617738

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.078 | 0.059 | 0.183 | 11.6 | 0.183 | 1.00x1.00 | 779x771 | 2047 | 806 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
raw = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.5 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
alpha = ts_mean_exp(raw, 3, 0.3)
```

</details>

---

<!-- alpha-tracker:uuid:fc4a162fc2924979a18959514de5bfd3 -->
<!-- alpha-meta:{"uuid":"fc4a162fc2924979a18959514de5bfd3","simulatedOn":"October 4, 2026 at 12:54:17","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 617708

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.075 | 0.053 | 0.144 | 13.1 | 0.198 | 1.00x1.00 | 771x779 | 2441 | 862 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
raw = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.3 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
alpha = ts_mean_exp(raw, 3, 0.3)
```

</details>

---

<!-- alpha-tracker:uuid:44a2fbbdd3974e8f9f17c3d9af0d5e31 -->
<!-- alpha-meta:{"uuid":"44a2fbbdd3974e8f9f17c3d9af0d5e31","simulatedOn":"October 4, 2026 at 12:49:01","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 617559

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.071 | 0.05 | 0.128 | 13.6 | 0.199 | 1.00x1.00 | 763x786 | 2575 | 855 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
raw = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.24 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
alpha = ts_mean_exp(raw, 3, 0.3)
```

</details>

---

<!-- alpha-tracker:uuid:9c14d7b4a4a3469bb66f664b8c3992fa -->
<!-- alpha-meta:{"uuid":"9c14d7b4a4a3469bb66f664b8c3992fa","simulatedOn":"October 4, 2026 at 12:43:43","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 617420

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.088 | 0.063 | 0.211 | 15.4 | 0.191 | 1.00x1.00 | 765x784 | 1934 | 735 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
eq  = ts_fill(total_shareholders_equity)
valid = eq > 0
roe = np.where(valid, ts_fill(return_on_equity), np.nan)
lev = np.where(valid, ts_fill(net_debt_to_shareholders_equity), np.nan)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.24 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7


# pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
# eq  = ts_fill(total_shareholders_equity)
# valid = eq > 0
# roe = np.where(valid, ts_fill(return_on_equity), np.nan)
# lev = np.where(valid, ts_fill(net_debt_to_shareholders_equity), np.nan)


# price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))
# fund_quality = cs_indneut(cs_rank(roe) - cs_rank(lev), industry)


# raw   = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.24 * at_nan2zero(cs_zscore(price_revert)))
# alpha = ts_mean_exp(raw, 5, 0.3)
```

</details>

---

<!-- alpha-tracker:uuid:3f3615c58b0745269646a81161818410 -->
<!-- alpha-meta:{"uuid":"3f3615c58b0745269646a81161818410","simulatedOn":"October 4, 2026 at 12:39:52","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 617326

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.066 | 0.047 | 0.113 | 14.9 | 0.195 | 1.00x1.00 | 772x777 | 2685 | 833 |

<details><summary>Code</summary>

```python
# pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
# roe = ts_fill(return_on_equity)
# lev = ts_fill(net_debt_to_shareholders_equity)
# eq  = ts_fill(total_shareholders_equity)


# price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
# fund_quality = cs_rank(roe) - cs_rank(lev)
# alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.24 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7


pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
eq  = ts_fill(total_shareholders_equity)
valid = eq > 0
roe = np.where(valid, ts_fill(return_on_equity), np.nan)
lev = np.where(valid, ts_fill(net_debt_to_shareholders_equity), np.nan)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))
fund_quality = cs_indneut(cs_rank(roe) - cs_rank(lev), industry)


raw   = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.24 * at_nan2zero(cs_zscore(price_revert)))
alpha = ts_mean_exp(raw, 5, 0.3)
```

</details>

---

<!-- alpha-tracker:uuid:1461692ef0864ce4b98bb28a528f8cfc -->
<!-- alpha-meta:{"uuid":"1461692ef0864ce4b98bb28a528f8cfc","simulatedOn":"October 4, 2026 at 12:37:01","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 617261

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.09 | 0.063 | 0.209 | 14.5 | 0.196 | 1.00x1.00 | 766x783 | 1950 | 741 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.24 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
```

</details>

---

<!-- alpha-tracker:uuid:0a85e8b14ad2455b94ff15f6e514b161 -->
<!-- alpha-meta:{"uuid":"0a85e8b14ad2455b94ff15f6e514b161","simulatedOn":"October 4, 2026 at 12:02:57","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 615489

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.064 | 0.044 | 0.108 | 13.1 | 0.193 | 1.00x1.00 | 768x781 | 2905 | 1000 |

<details><summary>Code</summary>

```python
pp = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))
fund_quality = cs_rank(roe) - cs_rank(lev)


raw = at_nan2zero(cs_zscore(fund_quality)) + 0.3 * at_nan2zero(cs_zscore(price_revert))
alpha = at_nan2zero(ts_mean_exp(raw, 5, 0.1))
```

</details>

---

<!-- alpha-tracker:uuid:e9e21baea99142afb22a1802cf4ea1e2 -->
<!-- alpha-meta:{"uuid":"e9e21baea99142afb22a1802cf4ea1e2","simulatedOn":"October 4, 2026 at 12:02:42","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 615481

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.014 | 0.009 | 0.298 | 12.1 | 0.026 | 1.00x1.00 | 774x772 | 1315 | 535 |

<details><summary>Code</summary>

```python
price_z = np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))
volume_z = volume / at_zero2nan(ts_mean(volume, 20))
shock_fast = cs_rank(ts_mean(volume_z, 3)) - cs_rank(ts_mean(price_z, 3))
shock_slow = cs_rank(ts_mean(volume_z, 15)) - cs_rank(ts_mean(price_z, 15))
raw = 0.5 * shock_fast + 0.5 * shock_slow
alpha = ts_decay_linear(raw, 5)
```

</details>

---

<!-- alpha-tracker:uuid:121fd3688ff44147acc5e7efcedb70b4 -->
<!-- alpha-meta:{"uuid":"121fd3688ff44147acc5e7efcedb70b4","simulatedOn":"October 4, 2026 at 12:01:01","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 615375

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.082 | 0.047 | 0.328 | 9.6 | 0.143 | 1.00x1.00 | 488x466 | 247 | 98 |

<details><summary>Code</summary>

```python
c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = 1.0*c1 + 0.25*c2 +1.0*c3 - 0.5*c4
alpha = cs_scale(cs_indneut(base, industry))
```

</details>

---

<!-- alpha-tracker:uuid:83909ee651ac42bebec744b135b56be9 -->
<!-- alpha-meta:{"uuid":"83909ee651ac42bebec744b135b56be9","simulatedOn":"October 4, 2026 at 11:25:38","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 615287

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.004 | 0.002 | 0.191 | 17 | 0.009 | 1.00x1.00 | 775x771 | 1721 | 606 |

<details><summary>Code</summary>

```python
price_z = np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))
volume_z = volume / at_zero2nan(ts_mean(volume, 20))
shock_fast = cs_rank(ts_mean(volume_z, 3)) - cs_rank(ts_mean(price_z, 3))
shock_slow = cs_rank(ts_mean(volume_z, 15)) - cs_rank(ts_mean(price_z, 15))
raw = 0.5 * shock_fast + 0.5 * shock_slow
alpha = ts_mean_exp(raw, 10, 0.1)
```

</details>

---

<!-- alpha-tracker:uuid:f06a9540cbcc41e786b26a89d0124a1b -->
<!-- alpha-meta:{"uuid":"f06a9540cbcc41e786b26a89d0124a1b","simulatedOn":"October 4, 2026 at 11:16:29","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"subindustry","region":"us","universe":null}} -->
## Alpha 614718

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.073 | 0.063 | 1.39 | 8 | 0.062 | 1.00x1.00 | 742x740 | 268 | 116 |

<details><summary>Code</summary>

```python
dev = -at_nan2zero((close_price_last_hour - vwap_last_hour) / at_zero2nan(vwap_last_hour))
# W2: finer neutralization at the end (subindustry)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(dev, 0.02, False))), subindustry))
```

</details>

---

<!-- alpha-tracker:uuid:fcb0a99d47d14d44b1ee8e98a41d31f7 -->
<!-- alpha-meta:{"uuid":"fcb0a99d47d14d44b1ee8e98a41d31f7","simulatedOn":"October 4, 2026 at 11:09:49","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 614373

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.063 | 0.036 | 0.325 | 10.7 | 0.11 | 0.99x0.99 | 482x463 | 241 | 96 |

<details><summary>Code</summary>

```python
c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = 1.0*c1 + 0.25*c2 +1.0*c3 - 0.5*c4
alpha = cs_scale(cs_indneut(base, industry))
```

</details>

---

<!-- alpha-tracker:uuid:b0107c16823640cfb4d74c19a5e79dad -->
<!-- alpha-meta:{"uuid":"b0107c16823640cfb4d74c19a5e79dad","simulatedOn":"October 4, 2026 at 10:50:48","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 614355

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.102 | 0.058 | 0.332 | 11.7 | 0.178 | 1.00x1.00 | 510x483 | 279 | 117 |

<details><summary>Code</summary>

```python
c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = 1.0*c1 + 0.25*c2 +1.0*c3 - 0.5*c4
alpha = cs_scale(cs_indneut(base, industry))
```

</details>

---

<!-- alpha-tracker:uuid:74dd581dae1743d69590c29359ab8b82 -->
<!-- alpha-meta:{"uuid":"74dd581dae1743d69590c29359ab8b82","simulatedOn":"October 4, 2026 at 10:50:13","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 614331

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.102 | 0.058 | 0.331 | 11.5 | 0.178 | 1.00x1.00 | 510x483 | 284 | 119 |

<details><summary>Code</summary>

```python
c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = 1.0*c1 + 0.35*c2 +1.0*c3 - 0.5*c4
alpha = cs_scale(cs_indneut(base, industry))
```

</details>

---

<!-- alpha-tracker:uuid:4bc50926bf3f482e9cc50e45fae8a45a -->
<!-- alpha-meta:{"uuid":"4bc50926bf3f482e9cc50e45fae8a45a","simulatedOn":"October 4, 2026 at 10:49:34","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 614312

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.101 | 0.057 | 0.33 | 11 | 0.176 | 1.00x1.00 | 509x484 | 292 | 122 |

<details><summary>Code</summary>

```python
c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = 1.0*c1 + 0.5*c2 +1.0*c3 - 0.5*c4
alpha = cs_scale(cs_indneut(base, industry))
```

</details>

---

<!-- alpha-tracker:uuid:a44926c0bb744f5ba86cb7dc70dbb0bc -->
<!-- alpha-meta:{"uuid":"a44926c0bb744f5ba86cb7dc70dbb0bc","simulatedOn":"October 4, 2026 at 10:45:39","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 614196

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.099 | 0.057 | 0.352 | 12.8 | 0.166 | 1.00x1.00 | 514x479 | 259 | 106 |

<details><summary>Code</summary>

```python
c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = 1.0*c1 + 0.7*c2 +1.5*c3 - 0.5*c4
alpha = cs_scale(cs_indneut(base, industry))
```

</details>

---

<!-- alpha-tracker:uuid:5bf9f4ae30944266b9c955cf8d842e12 -->
<!-- alpha-meta:{"uuid":"5bf9f4ae30944266b9c955cf8d842e12","simulatedOn":"October 4, 2026 at 10:45:00","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 614173

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.1 | 0.056 | 0.327 | 10.3 | 0.175 | 1.00x1.00 | 508x485 | 304 | 127 |

<details><summary>Code</summary>

```python
c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = 1.0*c1 + 0.7*c2 +1.0*c3 - 0.5*c4
alpha = cs_scale(cs_indneut(base, industry))
```

</details>

---

<!-- alpha-tracker:uuid:322c39c33e3e4d6bacf86b773ab4286d -->
<!-- alpha-meta:{"uuid":"322c39c33e3e4d6bacf86b773ab4286d","simulatedOn":"October 4, 2026 at 10:44:18","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 614160

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.094 | 0.061 | 1.347 | 10.1 | 0.081 | 1.00x1.00 | 767x782 | 326 | 139 |

<details><summary>Code</summary>

```python
price_shock = cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))) - 0.5
volume_baseline = ts_mean_exp(volume, 20, 0.2)
volume_shock = cs_rank(volume / at_zero2nan(volume_baseline)) - 0.5
raw = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))
alpha = raw
```

</details>

---

<!-- alpha-tracker:uuid:dc1e22eec2644306876d87802c68f104 -->
<!-- alpha-meta:{"uuid":"dc1e22eec2644306876d87802c68f104","simulatedOn":"October 4, 2026 at 10:44:14","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 614151

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.1 | 0.055 | 0.319 | 9.7 | 0.177 | 1.00x1.00 | 507x486 | 317 | 133 |

<details><summary>Code</summary>

```python
c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = 1.0*c1 + 0.7*c2 +0.9*c3 - 0.5*c4
alpha = cs_scale(cs_indneut(base, industry))
```

</details>

---

<!-- alpha-tracker:uuid:7f1a2076034e4bac81eb814ebdd4fdf0 -->
<!-- alpha-meta:{"uuid":"7f1a2076034e4bac81eb814ebdd4fdf0","simulatedOn":"October 4, 2026 at 10:43:19","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 614123

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.071 | 0.038 | 0.198 | 4.7 | 0.16 | 1.00x1.00 | 436x433 | 437 | 185 |

<details><summary>Code</summary>

```python
c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = 1.0*c1 + 0.7*c2 - 0.5*c4
alpha = cs_scale(cs_indneut(base, industry))
```

</details>

---

<!-- alpha-tracker:uuid:48b55a7186ef4e1e813f375ecaf82599 -->
<!-- alpha-meta:{"uuid":"48b55a7186ef4e1e813f375ecaf82599","simulatedOn":"October 4, 2026 at 10:42:37","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 614107

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.088 | 0.059 | 1.276 | 7.1 | 0.077 | 1.00x1.00 | 773x776 | 347 | 148 |

<details><summary>Code</summary>

```python
price_shock = cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))) - 0.5
volume_shock = cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - 0.5
raw = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))
alpha = cs_scale(cs_indneut(cs_zscore(raw), industry))
```

</details>

---

<!-- alpha-tracker:uuid:d8c3bf4e5e284682b251e80971b1a65d -->
<!-- alpha-meta:{"uuid":"d8c3bf4e5e284682b251e80971b1a65d","simulatedOn":"October 4, 2026 at 10:41:50","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 614078

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.087 | 0.046 | 0.237 | 4.7 | 0.179 | 1.00x1.00 | 502x491 | 440 | 186 |

<details><summary>Code</summary>

```python
c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = 1.0*c1 + 0.7*c2 + 0.25*c3 - 0.5*c4
alpha = cs_scale(cs_indneut(base, industry))
```

</details>

---

<!-- alpha-tracker:uuid:07ba486b1f104ab0a7789ecbfd117fa4 -->
<!-- alpha-meta:{"uuid":"07ba486b1f104ab0a7789ecbfd117fa4","simulatedOn":"October 4, 2026 at 10:41:03","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 614051

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.086 | 0.046 | 0.23 | 6.7 | 0.179 | 1.00x1.00 | 503x491 | 369 | 158 |

<details><summary>Code</summary>

```python
c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = 1.0*c1 + 0.25*c2 + 0.25*c3 - at_nan2zero(c4)
# alpha = cs_scale(cs_indneut(base, industry))
alpha = cs_scale(cs_indneut(base, industry))
```

</details>

---

<!-- alpha-tracker:uuid:aa27dfa01dd2442bb9ce9ec9dbe818be -->
<!-- alpha-meta:{"uuid":"aa27dfa01dd2442bb9ce9ec9dbe818be","simulatedOn":"October 4, 2026 at 10:38:49","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 613976

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.086 | 0.046 | 0.23 | 6.7 | 0.179 | 1.00x1.00 | 503x491 | 369 | 158 |

<details><summary>Code</summary>

```python
c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = 1.0*c1 + 0.25*c2 + 0.25*c3 - at_nan2zero(c4)
# alpha = cs_scale(cs_indneut(base, industry))
alpha = at_nan2zero(cs_scale(cs_indneut(base, industry)))
```

</details>

---

<!-- alpha-tracker:uuid:ab5c4256b05e4f9fa855b299242fcdfd -->
<!-- alpha-meta:{"uuid":"ab5c4256b05e4f9fa855b299242fcdfd","simulatedOn":"October 4, 2026 at 10:36:29","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 613918

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.098 | 0.052 | 0.273 | 6.8 | 0.188 | 1.00x1.00 | 505x488 | 382 | 163 |

<details><summary>Code</summary>

```python
c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = 1.5*c1 + 0.7*c2 + 0.7*c3 - 0.5*c4
alpha = cs_scale(cs_indneut(base, industry))
```

</details>

---

<!-- alpha-tracker:uuid:b1bb2a0f6f7c4b0a8fcebedd1aed97ec -->
<!-- alpha-meta:{"uuid":"b1bb2a0f6f7c4b0a8fcebedd1aed97ec","simulatedOn":"October 4, 2026 at 10:34:39","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 613865

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.099 | 0.054 | 0.301 | 8 | 0.179 | 1.00x1.00 | 506x487 | 347 | 147 |

<details><summary>Code</summary>

```python
c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = 1.0*c1 + 0.7*c2 + 0.7*c3 - 0.4*c4
alpha = cs_scale(cs_indneut(base, industry))
```

</details>

---

<!-- alpha-tracker:uuid:5f35973fc6494f418046516168e40d97 -->
<!-- alpha-meta:{"uuid":"5f35973fc6494f418046516168e40d97","simulatedOn":"October 4, 2026 at 10:33:47","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 613851

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.099 | 0.054 | 0.301 | 8.2 | 0.18 | 1.00x1.00 | 506x487 | 348 | 148 |

<details><summary>Code</summary>

```python
c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = 1.0*c1 + 0.7*c2 + 0.7*c3 - 0.5*c4
alpha = cs_scale(cs_indneut(base, industry))
```

</details>

---

<!-- alpha-tracker:uuid:b03bdaa2e473416fa00d5f50224b83e1 -->
<!-- alpha-meta:{"uuid":"b03bdaa2e473416fa00d5f50224b83e1","simulatedOn":"October 4, 2026 at 10:32:14","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 613819

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.057 | 0.033 | 0.667 | 13.7 | 0.069 | 1.00x1.00 | 493x480 | 466 | 210 |

<details><summary>Code</summary>

```python
c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
w = lambda x: cs_winsor(x, 0.03, False)
base = w(c1) + w(c2) + w(c3) - w(c4)
alpha = cs_scale(cs_indneut(base, industry))
```

</details>

---

<!-- alpha-tracker:uuid:0e0161e93b53474ab5b0e9b6a1923b92 -->
<!-- alpha-meta:{"uuid":"0e0161e93b53474ab5b0e9b6a1923b92","simulatedOn":"October 4, 2026 at 10:30:42","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 613786

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.071 | 0.053 | 1.261 | 15.3 | 0.063 | 1.00x1.00 | 763x783 | 397 | 171 |

<details><summary>Code</summary>

```python
price_shock = np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))
volume_shock = volume / at_zero2nan(ts_mean(volume, 20))
raw = volume_shock - price_shock
alpha = cs_rank(raw) - 0.5
```

</details>

---

<!-- alpha-tracker:uuid:9c2e5ad99819472b85f7f085dd01feb6 -->
<!-- alpha-meta:{"uuid":"9c2e5ad99819472b85f7f085dd01feb6","simulatedOn":"October 4, 2026 at 10:30:49","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 613782

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.063 | 0.033 | 0.154 | 6.6 | 0.159 | 1.00x1.00 | 504x489 | 1184 | 505 |

<details><summary>Code</summary>

```python
c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = c1 + c2 + c3 - c4
alpha = cs_scale(cs_indneut(ts_mean_exp(base, 10, 0.10), industry))
```

</details>

---

<!-- alpha-tracker:uuid:70bd0eed196d445b8b51e7c377b67e28 -->
<!-- alpha-meta:{"uuid":"70bd0eed196d445b8b51e7c377b67e28","simulatedOn":"October 4, 2026 at 10:28:08","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 613715

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.088 | 0.059 | 1.274 | 7 | 0.078 | 1.00x1.00 | 765x784 | 347 | 147 |

<details><summary>Code</summary>

```python
price_vol = ts_mean_exp(ts_std(ret1, 20), 5, 0.2)
price_shock = cs_rank(np.abs(ret1) / at_zero2nan(price_vol)) - 0.5
volume_shock = cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - 0.5
raw = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))
alpha = raw
```

</details>

---

<!-- alpha-tracker:uuid:61302de4e40347b0b61c06748ca9e1c2 -->
<!-- alpha-meta:{"uuid":"61302de4e40347b0b61c06748ca9e1c2","simulatedOn":"October 4, 2026 at 10:27:10","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 613684

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.088 | 0.059 | 1.275 | 6.9 | 0.078 | 1.00x1.00 | 764x785 | 347 | 147 |

<details><summary>Code</summary>

```python
price_shock = cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))) - 0.5
volume_shock = cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - 0.5
raw = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))
change = raw - ts_delay(raw, 1)
alpha = np.where(np.abs(change) < 0.05, ts_delay(raw, 1), raw)
```

</details>

---

<!-- alpha-tracker:uuid:4d91d4bb29b9499b9c7615a76c295d80 -->
<!-- alpha-meta:{"uuid":"4d91d4bb29b9499b9c7615a76c295d80","simulatedOn":"October 4, 2026 at 10:20:21","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 613486

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.098 | 0.054 | 0.311 | 9.5 | 0.175 | 1.00x1.00 | 506x488 | 330 | 140 |

<details><summary>Code</summary>

```python
c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = c1 + c2 + c3 - c4
alpha = cs_scale(cs_indneut(base, industry))
```

</details>

---

<!-- alpha-tracker:uuid:9c32e16a1afe4d8f85516ecf2e84a73b -->
<!-- alpha-meta:{"uuid":"9c32e16a1afe4d8f85516ecf2e84a73b","simulatedOn":"October 4, 2026 at 10:36:40","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 613475

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.091 | 0.068 | 0.273 | 13.9 | 0.174 | 1.00x1.00 | 776x773 | 1368 | 543 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.3 * at_nan2zero(cs_zscore(price_revert)))
```

</details>

---

<!-- alpha-tracker:uuid:1a46cfc6984945acbb2c0fa1760f47e5 -->
<!-- alpha-meta:{"uuid":"1a46cfc6984945acbb2c0fa1760f47e5","simulatedOn":"October 4, 2026 at 10:19:34","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 613462

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.064 | 0.034 | 0.19 | 7.5 | 0.148 | 1.00x1.00 | 505x488 | 869 | 376 |

<details><summary>Code</summary>

```python
c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = c1 + c2 + c3 - c4
alpha = cs_scale(cs_indneut(ts_mean(base,5),industry))
```

</details>

---

<!-- alpha-tracker:uuid:ab8e3e06cc9e4f53b9901e314eb60efc -->
<!-- alpha-meta:{"uuid":"ab8e3e06cc9e4f53b9901e314eb60efc","simulatedOn":"October 4, 2026 at 10:17:40","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 613425

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.068 | 0.034 | 1.199 | 4.4 | 0.062 | 1.00x1.00 | 751x797 | 414 | 175 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.3 * at_nan2zero(cs_zscore(price_revert))) + skew_volume_last_hour
```

</details>

---

<!-- alpha-tracker:uuid:3be5a71041d6477aa5e16639061fcaa4 -->
<!-- alpha-meta:{"uuid":"3be5a71041d6477aa5e16639061fcaa4","simulatedOn":"October 4, 2026 at 10:17:09","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 613412

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.094 | 0.067 | 0.236 | 14 | 0.194 | 1.00x1.00 | 772x777 | 1747 | 694 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.3 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
```

</details>

---

<!-- alpha-tracker:uuid:9877ae1d96344aeb9f714161a204f282 -->
<!-- alpha-meta:{"uuid":"9877ae1d96344aeb9f714161a204f282","simulatedOn":"October 4, 2026 at 10:16:39","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 613395

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.047 | 0.024 | 0.383 | 7.9 | 0.076 | 1.00x1.00 | 487x489 | 267 | 117 |

<details><summary>Code</summary>

```python
cash_z = ts_norm(ts_fill(cash_and_investments_to_current_assets_pct),100)


c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-cash_z),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_norm(ts_fill(cash_flow_to_total_liabilities),100)-cash_z),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_norm(ts_fill(cash_ratio),100)+ts_norm(ts_fill(income_tax_expenses),100)),200),20,0.10),35),100)-cash_z),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = c1 + c2 + c3 - c4
alpha = cs_scale(cs_indneut(base, industry))
```

</details>

---

<!-- alpha-tracker:uuid:0a5e4f6b25c6485aaa58e596e9af9e88 -->
<!-- alpha-meta:{"uuid":"0a5e4f6b25c6485aaa58e596e9af9e88","simulatedOn":"October 4, 2026 at 10:16:02","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 613385

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.089 | 0.06 | 1.27 | 6.9 | 0.079 | 1.00x1.00 | 765x784 | 347 | 147 |

<details><summary>Code</summary>

```python
price_shock = cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))) - 0.5
volume_shock = cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - 0.5
raw = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))
change = raw - ts_delay(raw, 1)
alpha = np.where(np.abs(change) < 0.10, ts_delay(raw, 1), raw)
```

</details>

---

<!-- alpha-tracker:uuid:86269c721688431daf466e1ffbcc5fcc -->
<!-- alpha-meta:{"uuid":"86269c721688431daf466e1ffbcc5fcc","simulatedOn":"October 4, 2026 at 10:15:03","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 613360

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.09 | 0.08 | 0.367 | 11.4 | 0.148 | 1.00x1.00 | 778x771 | 1136 | 483 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.85 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
```

</details>

---

<!-- alpha-tracker:uuid:1bdc07f907e94b7ca15a051dfff41bc0 -->
<!-- alpha-meta:{"uuid":"1bdc07f907e94b7ca15a051dfff41bc0","simulatedOn":"October 4, 2026 at 10:14:20","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 613344

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.077 | 0.056 | 0.162 | 15.3 | 0.192 | 1.00x1.00 | 743x807 | 2383 | 775 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.15 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
```

</details>

---

<!-- alpha-tracker:uuid:0107028e63534ea593d2d79948308b9c -->
<!-- alpha-meta:{"uuid":"0107028e63534ea593d2d79948308b9c","simulatedOn":"October 4, 2026 at 10:12:05","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 613297

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.088 | 0.089 | 0.469 | 14 | 0.129 | 1.00x1.00 | 564x560 | 784 | 336 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 10, 0.1))
fund_quality = cs_rank(roe) - cs_rank(lev)
raw = at_nan2zero(cs_zscore(fund_quality)) + at_nan2zero(cs_zscore(price_revert))
alpha = cs_scale(cs_remove_middle(cs_indneut(raw, industry), 0.3))   # sweep 0.2 / 0.3 / 0.4                                        # sweep 3 / 5
```

</details>

---

<!-- alpha-tracker:uuid:4a71bff5696640a6b38cf9a352864429 -->
<!-- alpha-meta:{"uuid":"4a71bff5696640a6b38cf9a352864429","simulatedOn":"October 4, 2026 at 10:11:02","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 613282

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.064 | 0.046 | 0.154 | 9.4 | 0.164 | 1.00x1.00 | 777x772 | 2502 | 1000 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


roe_w = cs_winsor(roe, 0.02, False)
lev_w = cs_winsor(lev, 0.02, False)
roe_c = np.where(eq <= 0, -1e6, roe_w)
lev_c = np.where(eq <= 0,  1e6, lev_w)
fund_quality = cs_indneut(at_nan2zero(cs_rank(roe_c) - cs_rank(lev_c)), industry)
price_revert = -cs_rank(ts_mean_exp(pp, 10, 0.1))
raw    = at_nan2zero(cs_zscore(fund_quality)) + 0.5 * at_nan2zero(cs_zscore(price_revert))
smooth = ts_mean_exp(raw, 5, 0.1)
alpha  = at_zero2nan(cs_scale(cs_indneut(smooth, industry)))                                        # sweep 3 / 5
```

</details>

---

<!-- alpha-tracker:uuid:9b060f714cc7423f8a217b221ededaf8 -->
<!-- alpha-meta:{"uuid":"9b060f714cc7423f8a217b221ededaf8","simulatedOn":"October 4, 2026 at 10:10:40","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 613278

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.088 | 0.059 | 1.276 | 7 | 0.078 | 1.00x1.00 | 764x785 | 347 | 148 |

<details><summary>Code</summary>

```python
price_shock = cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))) - 0.5
volume_shock = cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - 0.5
raw = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))
alpha = raw
```

</details>

---

<!-- alpha-tracker:uuid:c3dd020a2c5f4b108fa4ae62494d33bb -->
<!-- alpha-meta:{"uuid":"c3dd020a2c5f4b108fa4ae62494d33bb","simulatedOn":"October 4, 2026 at 10:07:21","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 613204

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.089 | 0.065 | 0.215 | 17.9 | 0.192 | 1.00x1.00 | 775x775 | 1947 | 735 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


roa = ts_fill(return_on_assets)
fund_quality = cs_rank(roe) + 0.5 * cs_rank(roa) - cs_rank(lev)                         # also try normalized_roe in place of roa
price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.24 * at_nan2zero(cs_zscore(price_revert)))                                         # sweep 3 / 5
```

</details>

---

<!-- alpha-tracker:uuid:e0d38eebd0914303a5c80f9a9a0d8a8b -->
<!-- alpha-meta:{"uuid":"e0d38eebd0914303a5c80f9a9a0d8a8b","simulatedOn":"October 4, 2026 at 10:06:40","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 613192

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.008 | 0.011 | 0.222 | 30.5 | 0.017 | 1.00x1.00 | 772x774 | 2044 | 847 |

<details><summary>Code</summary>

```python
price_z = cs_winsor(ts_mean(at_signsqrt(ret1 * ret1), 5) / at_zero2nan(ts_std(ret1, 20)), 0.03, False)
volume_z = cs_winsor(ts_mean(volume, 5) / at_zero2nan(ts_mean(volume, 20)), 0.03, False)
shock_cs = cs_rank(volume_z) - cs_rank(price_z)
shock_ts = ts_rank(volume_z, 20) - ts_rank(price_z, 20)
raw = 0.6 * cs_zscore(shock_cs) + 0.4 * cs_zscore(shock_ts)
alpha = cs_scale(cs_indneut(ts_mean_exp(raw, 8, 0.1), industry))
```

</details>

---

<!-- alpha-tracker:uuid:7c17e9cc65584b06a84238bcf95232f5 -->
<!-- alpha-meta:{"uuid":"7c17e9cc65584b06a84238bcf95232f5","simulatedOn":"October 4, 2026 at 10:06:01","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 613170

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.068 | 0.048 | 0.123 | 13.4 | 0.194 | 1.00x1.00 | 763x786 | 2722 | 926 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))
fund_quality = cs_rank(roe) - cs_rank(lev)
raw   = at_nan2zero(cs_zscore(fund_quality)) + 0.24 * at_nan2zero(cs_zscore(price_revert))
alpha = at_zero2nan(ts_mean_exp(raw, 3, 0.1))                                           # sweep 3 / 5
```

</details>

---

<!-- alpha-tracker:uuid:cd3c74171db341a6b914053ea66960b1 -->
<!-- alpha-meta:{"uuid":"cd3c74171db341a6b914053ea66960b1","simulatedOn":"October 4, 2026 at 10:04:26","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 613136

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.016 | 0.011 | 0.393 | 17.6 | 0.025 | 1.00x1.00 | 773x775 | 935 | 273 |

<details><summary>Code</summary>

```python
price_shock  = cs_rank(ts_mean_exp(np.abs(ret1) / at_zero2nan(ts_std(ret1, 60)), 10, 0.1))
volume_shock = cs_rank(ts_mean_exp(ts_norm(volume, 50), 20, 0.1))
raw = at_nan2zero(volume_shock) - at_nan2zero(price_shock)
alpha = at_zero2nan(cs_scale(cs_indneut(raw, industry)))
# also test: cs_scale(cs_indneut(at_nan2zero(cs_zscore(raw)), industry))
# and: cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(raw, 0.02, False))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:bd36563a71cf4c649a0db6df38658ec7 -->
<!-- alpha-meta:{"uuid":"bd36563a71cf4c649a0db6df38658ec7","simulatedOn":"October 4, 2026 at 10:03:49","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 613123

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.088 | 0.062 | 0.208 | 14.2 | 0.192 | 1.00x1.00 | 766x783 | 1968 | 769 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


fund_quality = ts_mean_exp(cs_rank(roe), 5, 0.1) - ts_mean_exp(cs_rank(lev), 10, 0.1)   # sweep 3 / 5 / 10
price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.24 * at_nan2zero(cs_zscore(price_revert)))
```

</details>

---

<!-- alpha-tracker:uuid:4c7fc80e9a3c4d91bc3ce059ee4c28ac -->
<!-- alpha-meta:{"uuid":"4c7fc80e9a3c4d91bc3ce059ee4c28ac","simulatedOn":"October 4, 2026 at 10:03:34","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 613120

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.038 | 0.027 | 1.01 | 10.8 | 0.038 | 1.00x1.00 | 767x782 | 486 | 201 |

<details><summary>Code</summary>

```python
price_shock  = cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 60)))
volume_shock = cs_rank(ts_mean_exp(ts_norm(volume, 50), 20, 0.1))
alpha = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))                                 # sweep 5 / 10 / 20
```

</details>

---

<!-- alpha-tracker:uuid:4a72c696d5e2473e86ffd7a463f71643 -->
<!-- alpha-meta:{"uuid":"4a72c696d5e2473e86ffd7a463f71643","simulatedOn":"October 4, 2026 at 10:02:48","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 613095

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.088 | 0.062 | 0.209 | 14.2 | 0.193 | 1.00x1.00 | 766x783 | 1965 | 758 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


fund_quality = ts_mean_exp(cs_rank(roe), 5, 0.1) - ts_mean_exp(cs_rank(lev), 3, 0.1)   # sweep 3 / 5 / 10
price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.24 * at_nan2zero(cs_zscore(price_revert)))
```

</details>

---

<!-- alpha-tracker:uuid:c7aabb4a7031454899b7e5832e8983cf -->
<!-- alpha-meta:{"uuid":"c7aabb4a7031454899b7e5832e8983cf","simulatedOn":"October 4, 2026 at 10:02:14","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 613072

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.088 | 0.062 | 0.208 | 14.2 | 0.192 | 1.00x1.00 | 766x783 | 1968 | 763 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


fund_quality = ts_mean_exp(cs_rank(roe), 5, 0.1) - ts_mean_exp(cs_rank(lev), 5, 0.1)   # sweep 3 / 5 / 10
price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.24 * at_nan2zero(cs_zscore(price_revert)))
```

</details>

---

<!-- alpha-tracker:uuid:85a9f9d60d7649d18c96008dd6af4c9b -->
<!-- alpha-meta:{"uuid":"85a9f9d60d7649d18c96008dd6af4c9b","simulatedOn":"October 4, 2026 at 10:00:55","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 613034

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.045 | 0.029 | 0.371 | 10.6 | 0.075 | 1.00x1.00 | 776x774 | 1156 | 485 |

<details><summary>Code</summary>

```python
price_shock  = cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20)))
volume_shock = cs_rank(volume / at_zero2nan(ts_mean(volume, 20)))
raw   = at_nan2zero(volume_shock) - at_nan2zero(price_shock)
alpha = at_zero2nan(ts_mean_exp(raw, 10, 0.1))                                  # sweep 5 / 10 / 20
```

</details>

---

<!-- alpha-tracker:uuid:6ab3e5a95eba4c98b14d14a36c7eab13 -->
<!-- alpha-meta:{"uuid":"6ab3e5a95eba4c98b14d14a36c7eab13","simulatedOn":"October 4, 2026 at 10:00:36","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 613025

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.086 | 0.06 | 0.207 | 9.9 | 0.188 | 1.00x1.00 | 784x766 | 1986 | 758 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


roe_c = np.where(eq <= 0, -1e6, cs_winsor(roe, 0.02, False))
lev_c = np.where(eq <= 0,  1e6, cs_winsor(lev, 0.02, False))
fund_quality = cs_rank(roe_c) - cs_rank(lev_c)
price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.24 * at_nan2zero(cs_zscore(price_revert)))
```

</details>

---

<!-- alpha-tracker:uuid:19fb8cf8b90a470b8bd3540b1664354b -->
<!-- alpha-meta:{"uuid":"19fb8cf8b90a470b8bd3540b1664354b","simulatedOn":"October 4, 2026 at 09:59:19","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612981

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.081 | 0.079 | 0.566 | 15.9 | 0.108 | 0.98x0.98 | 235x232 | 239 | 106 |

<details><summary>Code</summary>

```python
clv          = ((close - low) - (high - close)) / at_zero2nan(high - low)
clv_reversal = -(cs_rank(ts_mean(clv, 3)) - 1.5)
quality      = cs_rank(return_on_equity) - cs_rank(net_debt_to_shareholders_equity)
alpha        = cs_zscore(quality) + cs_zscore(clv_reversal)
```

</details>

---

<!-- alpha-tracker:uuid:e1a8bf4d796948a694fbfe6b68fb5f2c -->
<!-- alpha-meta:{"uuid":"e1a8bf4d796948a694fbfe6b68fb5f2c","simulatedOn":"October 4, 2026 at 09:59:01","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612972

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.033 | 0.022 | 0.467 | 10.8 | 0.048 | 1.00x1.00 | 772x777 | 759 | 235 |

<details><summary>Code</summary>

```python
price_shock  = cs_rank(ts_mean_exp(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20)), 10, 0.1))
volume_shock = cs_rank(ts_mean_exp(volume / at_zero2nan(ts_mean(volume, 20)), 10, 0.1))
alpha = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))   # sweep window 5 / 10 / 20
```

</details>

---

<!-- alpha-tracker:uuid:8409f62eefdf4e248115e77ede267923 -->
<!-- alpha-meta:{"uuid":"8409f62eefdf4e248115e77ede267923","simulatedOn":"October 4, 2026 at 09:55:49","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612888

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.09 | 0.061 | 1.273 | 8.1 | 0.08 | 1.00x1.00 | 763x782 | 353 | 151 |

<details><summary>Code</summary>

```python
price_shock  = cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))) - 1.5
volume_shock = cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - 1.5
alpha        = volume_shock - price_shock
```

</details>

---

<!-- alpha-tracker:uuid:61675b60878541c5b513a0184754922c -->
<!-- alpha-meta:{"uuid":"61675b60878541c5b513a0184754922c","simulatedOn":"October 4, 2026 at 09:53:24","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612799

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.008 | 0.014 | 0.235 | 38.3 | 0.017 | 1.00x1.00 | 762x784 | 1843 | 763 |

<details><summary>Code</summary>

```python
price_z = ts_mean(at_signsqrt(ret1 * ret1), 5) / at_zero2nan(ts_std(ret1, 20))
volume_z = ts_mean(volume, 5) / at_zero2nan(ts_mean(volume, 20))
raw = cs_rank(volume_z) - cs_rank(price_z)
alpha = ts_mean_exp(raw, 5, 0.1)
```

</details>

---

<!-- alpha-tracker:uuid:6d91d6faf79e45ba9d82ee78ec9c35cc -->
<!-- alpha-meta:{"uuid":"6d91d6faf79e45ba9d82ee78ec9c35cc","simulatedOn":"October 4, 2026 at 10:12:01","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 612786

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.068 | 0.038 | 0.308 | 8.1 | 0.123 | 1.00x1.00 | 480x464 | 285 | 117 |

<details><summary>Code</summary>

```python
c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = c1 + c2 + c3 - c4
alpha = cs_scale(cs_indneut(base, industry))
```

</details>

---

<!-- alpha-tracker:uuid:ff934655c14c40b6bc2344e0294221c9 -->
<!-- alpha-meta:{"uuid":"ff934655c14c40b6bc2344e0294221c9","simulatedOn":"October 4, 2026 at 09:52:38","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 612773

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.098 | 0.054 | 0.311 | 9.5 | 0.175 | 1.00x1.00 | 506x488 | 330 | 140 |

<details><summary>Code</summary>

```python
c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = c1 + c2 + c3 - c4
alpha = cs_scale(cs_indneut(base, industry))
```

</details>

---

<!-- alpha-tracker:uuid:29e1ef3620274674866256f9463600c9 -->
<!-- alpha-meta:{"uuid":"29e1ef3620274674866256f9463600c9","simulatedOn":"October 4, 2026 at 09:47:19","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612656

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.01 | 0.021 | 0.206 | 48.8 | 0.023 | 1.00x1.00 | 763x787 | 1416 | 360 |

<details><summary>Code</summary>

```python
price_shock = cs_rank(at_signsqrt(ret1 * ret1) / at_zero2nan(ts_std(ret1, 20))) - 0.5
volume_shock = cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - 0.5


raw = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))
alpha = ts_mean_exp(raw, 10, 0.1)
```

</details>

---

<!-- alpha-tracker:uuid:4a92c09b62d640ba889794a25bbe21a7 -->
<!-- alpha-meta:{"uuid":"4a92c09b62d640ba889794a25bbe21a7","simulatedOn":"October 4, 2026 at 09:46:27","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 612630

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.004 | 0.008 | 0.074 | 52.3 | 0.013 | 1.00x1.00 | 787x759 | 1159 | 418 |

<details><summary>Code</summary>

```python
price_shock = ts_mean_exp(ts_mean(at_signsqrt(ret1 * ret1), 5) / at_zero2nan(ts_std(ret1, 20)), 15, 0.1)
volume_shock = ts_mean_exp(ts_mean(volume, 5) / at_zero2nan(ts_mean(volume, 20)), 15, 0.1)
shock = at_zero2nan(volume_shock) - at_zero2nan(price_shock)
shock = cs_winsor(shock, 0.02, False)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(shock)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:49aa2ac8bb124284a5e80bc9d5f45bb2 -->
<!-- alpha-meta:{"uuid":"49aa2ac8bb124284a5e80bc9d5f45bb2","simulatedOn":"October 4, 2026 at 09:44:30","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612594

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.028 | 0.02 | 0.41 | 16.7 | 0.043 | 1.00x1.00 | 769x777 | 1055 | 431 |

<details><summary>Code</summary>

```python
volume_shock = cs_rank(ts_mean_exp(ts_zscore(volume, 50), 20, 0.1)) - 1.5
price_shock  = cs_rank(ts_mean_exp(np.abs(ret1) / at_zero2nan(ts_std(ret1, 60)), 10, 0.1)) - 1.5
alpha = at_zero2nan(at_nan2zero(volume_shock) - 1.5 * at_nan2zero(price_shock))   # w = 0.3 / 0.5 / 1.5 / 2
```

</details>

---

<!-- alpha-tracker:uuid:fa8751df83c445319b1169fffac95c19 -->
<!-- alpha-meta:{"uuid":"fa8751df83c445319b1169fffac95c19","simulatedOn":"October 4, 2026 at 09:43:23","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612569

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.023 | 0.014 | 0.278 | 12.9 | 0.044 | 1.00x1.00 | 774x773 | 1486 | 571 |

<details><summary>Code</summary>

```python
volume_shock = cs_rank(ts_mean_exp(ts_zscore(volume, 50), 20, 0.1)) - 1.5
price_shock  = cs_rank(ts_mean_exp(np.abs(ret1) / at_zero2nan(ts_std(ret1, 60)), 10, 0.1)) - 1.5
alpha = at_zero2nan(at_nan2zero(volume_shock) - 0.5 * at_nan2zero(price_shock))   # w = 0.3 / 0.5 / 1.5 / 2
```

</details>

---

<!-- alpha-tracker:uuid:108d96ee8b8c4f7283bfff2cfc492742 -->
<!-- alpha-meta:{"uuid":"108d96ee8b8c4f7283bfff2cfc492742","simulatedOn":"October 4, 2026 at 09:42:53","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612560

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.018 | 0.01 | 0.237 | 15.4 | 0.036 | 1.00x1.00 | 774x772 | 1660 | 629 |

<details><summary>Code</summary>

```python
volume_shock = cs_rank(ts_mean_exp(ts_zscore(volume, 50), 20, 0.1)) - 1.5
price_shock  = cs_rank(ts_mean_exp(np.abs(ret1) / at_zero2nan(ts_std(ret1, 60)), 10, 0.1)) - 1.5
alpha = at_zero2nan(at_nan2zero(volume_shock) - 0.3 * at_nan2zero(price_shock))   # w = 0.3 / 0.5 / 1.5 / 2
```

</details>

---

<!-- alpha-tracker:uuid:678ad9af20934d73863b9506c48a8540 -->
<!-- alpha-meta:{"uuid":"678ad9af20934d73863b9506c48a8540","simulatedOn":"October 4, 2026 at 09:42:06","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 612546

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.028 | 0.019 | 0.376 | 13.2 | 0.046 | 1.00x1.00 | 773x773 | 1133 | 455 |

<details><summary>Code</summary>

```python
volume_shock = cs_rank(ts_mean_exp(ts_zscore(volume, 50), 20, 0.1)) - 1.5
price_shock  = cs_rank(ts_mean_exp(np.abs(ret1) / at_zero2nan(ts_std(ret1, 60)), 10, 0.1)) - 1.5
raw   = at_nan2zero(volume_shock) - at_nan2zero(price_shock)
alpha = at_zero2nan(cs_scale(cs_indneut(raw, industry)))
```

</details>

---

<!-- alpha-tracker:uuid:837b73794fc5446f881e1f0a8d234304 -->
<!-- alpha-meta:{"uuid":"837b73794fc5446f881e1f0a8d234304","simulatedOn":"October 4, 2026 at 09:41:27","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612527

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.026 | 0.018 | 0.403 | 15.8 | 0.041 | 1.00x1.00 | 768x777 | 1033 | 420 |

<details><summary>Code</summary>

```python
vol_base  = ts_delay(ts_std(ret1, 60), 1)
vlm_base  = ts_delay(ts_mean(volume, 60), 1)
price_shock  = cs_rank(ts_mean_exp(np.abs(ret1) / at_zero2nan(vol_base), 10, 0.1)) - 1.5
volume_shock = cs_rank(ts_mean_exp(volume / at_zero2nan(vlm_base), 10, 0.1)) - 1.5
alpha = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))
```

</details>

---

<!-- alpha-tracker:uuid:231f6f88f13e40cc92fdb3fa1a57d676 -->
<!-- alpha-meta:{"uuid":"231f6f88f13e40cc92fdb3fa1a57d676","simulatedOn":"October 4, 2026 at 09:40:43","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612517

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.045 | 0.03 | 0.331 | 9.3 | 0.079 | 1.00x1.00 | 778x772 | 1321 | 565 |

<details><summary>Code</summary>

```python
price_shock  = cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))) - 1.5
volume_shock = cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - 1.5
raw   = at_nan2zero(volume_shock) - at_nan2zero(price_shock)
alpha = at_zero2nan(ts_mean_exp(raw, 20, 0.1))      # sweep 5 / 10 / 20
```

</details>

---

<!-- alpha-tracker:uuid:9da4e85e309b4f4e88484c13301ad5a9 -->
<!-- alpha-meta:{"uuid":"9da4e85e309b4f4e88484c13301ad5a9","simulatedOn":"October 4, 2026 at 09:40:03","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612491

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.059 | 0.037 | 0.5 | 7 | 0.084 | 1.00x1.00 | 775x775 | 898 | 385 |

<details><summary>Code</summary>

```python
price_shock  = cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))) - 1.5
volume_shock = cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - 1.5
raw   = at_nan2zero(volume_shock) - at_nan2zero(price_shock)
alpha = at_zero2nan(ts_mean_exp(raw, 5, 0.1))      # sweep 5 / 10 / 20
```

</details>

---

<!-- alpha-tracker:uuid:51936f167e7349b49a2ea9102544523b -->
<!-- alpha-meta:{"uuid":"51936f167e7349b49a2ea9102544523b","simulatedOn":"October 4, 2026 at 09:39:25","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612477

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.046 | 0.03 | 0.37 | 10.1 | 0.076 | 1.00x1.00 | 776x773 | 1196 | 515 |

<details><summary>Code</summary>

```python
price_shock  = cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))) - 1.5
volume_shock = cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - 1.5
raw   = at_nan2zero(volume_shock) - at_nan2zero(price_shock)
alpha = at_zero2nan(ts_mean_exp(raw, 10, 0.1))      # sweep 5 / 10 / 20
```

</details>

---

<!-- alpha-tracker:uuid:59541e733858403c950e44f510a38b45 -->
<!-- alpha-meta:{"uuid":"59541e733858403c950e44f510a38b45","simulatedOn":"October 4, 2026 at 09:38:52","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612464

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.039 | 0.026 | 0.51 | 12.4 | 0.055 | 1.00x1.00 | 771x778 | 883 | 376 |

<details><summary>Code</summary>

```python
price_shock  = cs_rank(ts_mean_exp(np.abs(ret1) / at_zero2nan(ts_std(ret1, 10)), 5, 0.1)) - 1.5   # sweep window 5 / 10 / 20
volume_shock = cs_rank(ts_mean_exp(volume / at_zero2nan(ts_mean(volume, 20)), 10, 0.1)) - 1.5
alpha = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))
```

</details>

---

<!-- alpha-tracker:uuid:893de22438154f64bfedbefa3e5c56e7 -->
<!-- alpha-meta:{"uuid":"893de22438154f64bfedbefa3e5c56e7","simulatedOn":"October 4, 2026 at 09:38:14","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612450

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.034 | 0.024 | 0.473 | 14 | 0.049 | 1.00x1.00 | 772x777 | 935 | 389 |

<details><summary>Code</summary>

```python
price_shock  = cs_rank(ts_mean_exp(np.abs(ret1) / at_zero2nan(ts_std(ret1, 10)), 20, 0.1)) - 1.5   # sweep window 5 / 10 / 20
volume_shock = cs_rank(ts_mean_exp(volume / at_zero2nan(ts_mean(volume, 20)), 10, 0.1)) - 1.5
alpha = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))
```

</details>

---

<!-- alpha-tracker:uuid:6d9de37f0f0e4d2a96bf774274fb785a -->
<!-- alpha-meta:{"uuid":"6d9de37f0f0e4d2a96bf774274fb785a","simulatedOn":"October 4, 2026 at 09:35:51","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612403

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.04 | 0.028 | 0.504 | 9.8 | 0.056 | 1.00x1.00 | 771x778 | 894 | 377 |

<details><summary>Code</summary>

```python
price_shock  = cs_rank(ts_mean_exp(np.abs(ret1) / at_zero2nan(ts_std(ret1, 5)), 10, 0.1)) - 1.5   # sweep window 5 / 10 / 20
volume_shock = cs_rank(ts_mean_exp(volume / at_zero2nan(ts_mean(volume, 20)), 10, 0.1)) - 1.5
alpha = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))
```

</details>

---

<!-- alpha-tracker:uuid:f94a306a8b6242d2a848fbfe8c28d638 -->
<!-- alpha-meta:{"uuid":"f94a306a8b6242d2a848fbfe8c28d638","simulatedOn":"October 4, 2026 at 09:35:26","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612396

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.035 | 0.024 | 0.455 | 10.3 | 0.052 | 1.00x1.00 | 774x775 | 947 | 397 |

<details><summary>Code</summary>

```python
price_shock  = cs_rank(ts_mean_exp(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20)), 10, 0.1)) - 1.5   # sweep window 5 / 10 / 20
volume_shock = cs_rank(ts_mean_exp(volume / at_zero2nan(ts_mean(volume, 20)), 10, 0.1)) - 1.5
alpha = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))
```

</details>

---

<!-- alpha-tracker:uuid:5e5fcfdda340455fa1c50427dae49a39 -->
<!-- alpha-meta:{"uuid":"5e5fcfdda340455fa1c50427dae49a39","simulatedOn":"October 4, 2026 at 09:49:20","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612341

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.085 | 0.063 | 0.24 | 15.1 | 0.174 | 1.00x1.00 | 772x777 | 1519 | 585 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.24 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
```

</details>

---

<!-- alpha-tracker:uuid:55929d54eb42411a8a84b0a8ddfdd0fd -->
<!-- alpha-meta:{"uuid":"55929d54eb42411a8a84b0a8ddfdd0fd","simulatedOn":"October 4, 2026 at 09:31:59","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612327

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.09 | 0.063 | 0.209 | 14.5 | 0.196 | 1.00x1.00 | 766x783 | 1950 | 741 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.24 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
```

</details>

---

<!-- alpha-tracker:uuid:68b397ab276e4045a59c9044f47251e4 -->
<!-- alpha-meta:{"uuid":"68b397ab276e4045a59c9044f47251e4","simulatedOn":"October 4, 2026 at 09:31:31","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612318

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.068 | 0.052 | 0.132 | 16.7 | 0.187 | 1.00x1.00 | 716x833 | 2545 | 719 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.1 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
```

</details>

---

<!-- alpha-tracker:uuid:9a4c965d28c94eb5aa61e55353fb7e61 -->
<!-- alpha-meta:{"uuid":"9a4c965d28c94eb5aa61e55353fb7e61","simulatedOn":"October 4, 2026 at 09:31:07","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612306

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.094 | 0.067 | 0.236 | 14 | 0.194 | 1.00x1.00 | 772x777 | 1747 | 694 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.3 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
```

</details>

---

<!-- alpha-tracker:uuid:e7e7313ef5c746beaba3c4f9603ad5b1 -->
<!-- alpha-meta:{"uuid":"e7e7313ef5c746beaba3c4f9603ad5b1","simulatedOn":"October 4, 2026 at 09:30:39","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612297

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.085 | 0.061 | 0.189 | 14.7 | 0.195 | 1.00x1.00 | 759x790 | 2124 | 763 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.2 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
```

</details>

---

<!-- alpha-tracker:uuid:6ff04957331946aba29205c7c7a60829 -->
<!-- alpha-meta:{"uuid":"6ff04957331946aba29205c7c7a60829","simulatedOn":"October 4, 2026 at 09:30:10","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612284

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.094 | 0.067 | 0.236 | 14 | 0.194 | 1.00x1.00 | 772x777 | 1747 | 694 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.3 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
```

</details>

---

<!-- alpha-tracker:uuid:a6957dc35cce4ae48f0709539e510c4e -->
<!-- alpha-meta:{"uuid":"a6957dc35cce4ae48f0709539e510c4e","simulatedOn":"October 4, 2026 at 09:28:37","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612255

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.097 | 0.074 | 0.304 | 12.6 | 0.176 | 1.00x1.00 | 778x771 | 1370 | 575 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + 0.5 * at_nan2zero(cs_zscore(price_revert)))   # sweep 0.3 / 0.5 / 0.7
```

</details>

---

<!-- alpha-tracker:uuid:66b0be80d12c4052947ec379d327955f -->
<!-- alpha-meta:{"uuid":"66b0be80d12c4052947ec379d327955f","simulatedOn":"October 4, 2026 at 09:27:34","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612240

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.084 | 0.079 | 0.37 | 13.3 | 0.138 | 1.00x1.00 | 778x771 | 1123 | 476 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 20, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + at_nan2zero(cs_zscore(price_revert)))
```

</details>

---

<!-- alpha-tracker:uuid:3caeb22ae08b4512bbe821c50780c89e -->
<!-- alpha-meta:{"uuid":"3caeb22ae08b4512bbe821c50780c89e","simulatedOn":"October 4, 2026 at 09:27:03","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612227

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.087 | 0.082 | 0.383 | 12.7 | 0.141 | 1.00x1.00 | 778x772 | 1091 | 465 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 15, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + at_nan2zero(cs_zscore(price_revert)))
```

</details>

---

<!-- alpha-tracker:uuid:dcc768bd39d040bf880f512826c973df -->
<!-- alpha-meta:{"uuid":"dcc768bd39d040bf880f512826c973df","simulatedOn":"October 4, 2026 at 09:26:25","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 612198

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.089 | 0.083 | 0.417 | 12.7 | 0.138 | 1.00x1.00 | 776x773 | 1010 | 437 |

<details><summary>Code</summary>

```python
pp  = ((close - low) - (high - close)) / at_zero2nan(high - low)
roe = ts_fill(return_on_equity)
lev = ts_fill(net_debt_to_shareholders_equity)
eq  = ts_fill(total_shareholders_equity)


price_revert = -cs_rank(ts_mean_exp(pp, 10, 0.1))      # sweep window 5 / 10 / 15 / 20
fund_quality = cs_rank(roe) - cs_rank(lev)
alpha = at_zero2nan(at_nan2zero(cs_zscore(fund_quality)) + at_nan2zero(cs_zscore(price_revert)))
```

</details>

---

<!-- alpha-tracker:uuid:5b3b913eed074199bb8771dfc8e51267 -->
<!-- alpha-meta:{"uuid":"5b3b913eed074199bb8771dfc8e51267","simulatedOn":"October 3, 2026 at 21:59:57","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"subindustry","region":"us","universe":null}} -->
## Alpha 598228

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.09 | 0.066 | 1.357 | 7.1 | 0.077 | 1.00x1.00 | 741x740 | 302 | 130 |

<details><summary>Code</summary>

```python
dev = -at_nan2zero((close_price_last_hour - vwap_last_hour) / at_zero2nan(vwap_last_hour))
# W2: finer neutralization at the end (subindustry)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(dev, 0.02, False))), subindustry))
```

</details>

---

<!-- alpha-tracker:uuid:3e68fb0452a84e8db779cc621ad07c71 -->
<!-- alpha-meta:{"uuid":"3e68fb0452a84e8db779cc621ad07c71","simulatedOn":"October 4, 2026 at 05:52:44","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 597983

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.085 | 0.062 | 1.245 | 12.7 | 0.076 | 1.00x1.00 | 766x783 | 383 | 164 |

<details><summary>Code</summary>

```python
price_shock = cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))) - 1.5
volume_shock = cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - 1.5
alpha = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))
```

</details>

---

<!-- alpha-tracker:uuid:0cd9e48689c345ccb5b3fadfc3ee34a8 -->
<!-- alpha-meta:{"uuid":"0cd9e48689c345ccb5b3fadfc3ee34a8","simulatedOn":"October 4, 2026 at 05:36:52","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 592020

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.087 | 0.084 | 0.61 | 14.3 | 0.111 | 0.98x0.98 | 235x232 | 219 | 96 |

<details><summary>Code</summary>

```python
price_pressure = ((close - low) - (high - close)) / at_zero2nan(high - low)
price_revert   = -(cs_rank(ts_mean(price_pressure, 3)) - 1.5)
fund_quality   = cs_rank(return_on_equity) - cs_rank(net_debt_to_shareholders_equity)
alpha          = cs_zscore(fund_quality) + cs_zscore(price_revert)
```

</details>

---

<!-- alpha-tracker:uuid:846cae35507d475baefbaeb8690444fd -->
<!-- alpha-meta:{"uuid":"846cae35507d475baefbaeb8690444fd","simulatedOn":"October 3, 2026 at 18:17:15","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 592001

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.081 | 0.079 | 0.566 | 15.9 | 0.108 | 0.98x0.98 | 235x232 | 239 | 106 |

<details><summary>Code</summary>

```python
price_pressure = ((close - low) - (high - close)) / at_zero2nan(high - low)
price_revert   = -(cs_rank(ts_mean(price_pressure, 3)) - 1.5)
fund_quality   = cs_rank(return_on_equity) - cs_rank(net_debt_to_shareholders_equity)
alpha          = cs_zscore(fund_quality) + cs_zscore(price_revert)
```

</details>

---

<!-- alpha-tracker:uuid:3e2e2518556840109126fd7754d9baee -->
<!-- alpha-meta:{"uuid":"3e2e2518556840109126fd7754d9baee","simulatedOn":"October 3, 2026 at 18:16:08","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 591960

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.068 | 0.068 | 0.552 | 19 | 0.092 | 0.97x0.97 | 233x234 | 240 | 106 |

<details><summary>Code</summary>

```python
clv = ((close - low) - (high - close)) / at_zero2nan(high - low)
clv_signal = -cs_rank(ts_mean(clv, 3) - 1.5)
quality = cs_rank(return_on_equity / at_zero2nan(1 + abs(net_debt_to_shareholders_equity)))
alpha = cs_zscore(quality) + cs_zscore(clv_signal)
```

</details>

---

<!-- alpha-tracker:uuid:39b88c2bab4e461d9439508d2337a0df -->
<!-- alpha-meta:{"uuid":"39b88c2bab4e461d9439508d2337a0df","simulatedOn":"October 3, 2026 at 18:15:14","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 591923

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.069 | 0.069 | 0.431 | 18.9 | 0.105 | 0.97x0.97 | 232x235 | 295 | 130 |

<details><summary>Code</summary>

```python
clv = ((close - low) - (high - close)) / at_zero2nan(high - low)
clv_signal = -cs_rank(ts_mean(clv, 5))
quality = cs_rank(return_on_equity / at_zero2nan(1 + abs(net_debt_to_shareholders_equity)))
alpha = cs_zscore(quality) + cs_zscore(clv_signal)
```

</details>

---

<!-- alpha-tracker:uuid:f68e4445d349459aab2ca82238664819 -->
<!-- alpha-meta:{"uuid":"f68e4445d349459aab2ca82238664819","simulatedOn":"October 3, 2026 at 18:06:25","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 591312

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.094 | 0.069 | 0.527 | 6.2 | 0.129 | 1.00x1.00 | 787x762 | 365 | 143 |

<details><summary>Code</summary>

```python
sigA = ts_mean_exp((ts_mean_exp((return_first_hour*ts_mean_exp((return_first_hour*return_last_hour),63,0.05)),5,0.40)*(return_last_hour*at_signlog((skew_return_first_hour+std_dev_return_last_hour)))),15,0.13)
cA = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(sigA,0.02,False))),industry))))
sigB = ts_norm(ts_norm(ts_norm(ts_fill(cash_to_total_assets_ratio),5),10),8)
cB = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(sigB,0.02,False))),industry))))
sigC = ts_norm((ts_norm(ts_norm(ts_fill(total_debt),10),250)-ts_fill(cash_and_investments_to_current_assets_pct)),10)
cC = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(sigC),industry))))
sigD = ret20*ts_fill(cash_generation_to_cash_requirements_ratio)
cD = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(sigD),industry))))
base = cA + cB + cC + cD
alpha = cs_scale(cs_indneut(base, industry))
```

</details>

---

<!-- alpha-tracker:uuid:2212ff6ca7694c9290016aee393686a6 -->
<!-- alpha-meta:{"uuid":"2212ff6ca7694c9290016aee393686a6","simulatedOn":"October 3, 2026 at 17:29:30","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 590674

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.084 | 0.083 | 0.602 | 14.9 | 0.109 | 0.98x0.98 | 235x232 | 223 | 99 |

<details><summary>Code</summary>

```python
day_range = at_zero2nan(high - low)
relative_range = day_range / at_zero2nan(close)
clv = (2.0 * close - high - low) / day_range
weighted_clv = ts_mean(clv * relative_range, 3) / at_zero2nan(ts_mean(relative_range, 3))
clv_reversal = -cs_rank(weighted_clv)
quality = cs_rank(return_on_equity) - cs_rank(net_debt_to_shareholders_equity)
alpha = cs_zscore(quality) + cs_zscore(clv_reversal)
```

</details>

---

<!-- alpha-tracker:uuid:76fd09821a634c668e7b39daed391fae -->
<!-- alpha-meta:{"uuid":"76fd09821a634c668e7b39daed391fae","simulatedOn":"October 3, 2026 at 17:06:47","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 590482

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.115 | 0.083 | 0.421 | 6.4 | 0.177 | 1.00x1.00 | 785x764 | 434 | 168 |

<details><summary>Code</summary>

```python
sigA = ts_mean_exp((ts_mean_exp((return_first_hour*ts_mean_exp((return_first_hour*return_last_hour),63,0.05)),5,0.40)*(return_last_hour*at_signlog((skew_return_first_hour+std_dev_return_last_hour)))),15,0.13)
cA = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(sigA,0.02,False))),industry))))
sigB = ts_norm(ts_norm(ts_norm(ts_fill(cash_to_total_assets_ratio),5),10),8)
cB = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(sigB,0.02,False))),industry))))
sigC = ts_norm((ts_norm(ts_norm(ts_fill(total_debt),10),250)-ts_fill(cash_and_investments_to_current_assets_pct)),10)
cC = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(sigC),industry))))
sigD = ret20*ts_fill(cash_generation_to_cash_requirements_ratio)
cD = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(sigD),industry))))
base = cA + cB + cC + cD
alpha = cs_scale(cs_indneut(base, industry))
```

</details>

---

<!-- alpha-tracker:uuid:85740eaafe674b87a9f4585beae7cb95 -->
<!-- alpha-meta:{"uuid":"85740eaafe674b87a9f4585beae7cb95","simulatedOn":"October 3, 2026 at 17:02:40","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 590374

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.04 | 0.048 | 1.391 | 15.5 | 0.034 | 1.00x1.00 | 786x760 | 327 | 140 |

<details><summary>Code</summary>

```python
ret_ = ret1
avg_px = (high + low + close) / 3.0
mcap_ = mktcap
T_Rank = ts_rank


def _c(a):
    return np.asarray(a, dtype=np.float32)


def rk(x):
    return cs_rank(_c(x))


def lag(x, n):
    return ts_delay(_c(x), int(round(n)))


def diff_(x, n):
    return ts_diff(_c(x), int(round(n)))


def sd(x, n):
    return ts_std(_c(x), int(round(n)))


def sm(x, n):
    return ts_sum(_c(x), int(round(n)))


def corr_(x, y, n):
    return ts_corr_binary(_c(x), _c(y), int(round(n)))


def cov_(x, y, n):
    n = int(round(n))
    return ts_corr_binary(_c(x), _c(y), n) * ts_std(_c(x), n) * ts_std(_c(y), n)


def scl(x, a=1.0):
    x = _c(x)
alpha = cs_scale(cs_indneut(((-1 * r_h) * r_c) * r_l, industry))
```

</details>

---

<!-- alpha-tracker:uuid:9cd9383d474749518aa0584f0625e855 -->
<!-- alpha-meta:{"uuid":"9cd9383d474749518aa0584f0625e855","simulatedOn":"October 3, 2026 at 16:59:41","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 590279

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.078 | 0.064 | 1.388 | 10.1 | 0.066 | 1.00x1.00 | 800x746 | 373 | 159 |

<details><summary>Code</summary>

```python
ret_ = ret1
avg_px = (high + low + close) / 3.0
mcap_ = mktcap
T_Rank = ts_rank


def _c(a):
    return np.asarray(a, dtype=np.float32)


def rk(x):
    return cs_rank(_c(x))


def lag(x, n):
    return ts_delay(_c(x), int(round(n)))


def diff_(x, n):
    return ts_diff(_c(x), int(round(n)))


def sd(x, n):
    return ts_std(_c(x), int(round(n)))


def sm(x, n):
    return ts_sum(_c(x), int(round(n)))


def corr_(x, y, n):
    return ts_corr_binary(_c(x), _c(y), int(round(n)))


def cov_(x, y, n):
    n = int(round(n))
    return ts_corr_binary(_c(x), _c(y), n) * ts_std(_c(x), n) * ts_std(_c(y), n)


def scl(x, a=1.0):
alpha = -rk(open - lag(high, 1)) * rk(open - lag(close, 1)) * rk(open - lag(low, 1))
```

</details>

---

<!-- alpha-tracker:uuid:21864e082f2c491695aa0351a7e5ebda -->
<!-- alpha-meta:{"uuid":"21864e082f2c491695aa0351a7e5ebda","simulatedOn":"October 3, 2026 at 16:58:30","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 590245

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.031 | 0.039 | 1.375 | 13.7 | 0.026 | 1.00x1.00 | 774x771 | 322 | 138 |

<details><summary>Code</summary>

```python
ret_ = ret1
avg_px = (high + low + close) / 3.0
mcap_ = mktcap
T_Rank = ts_rank


def _c(a):
    return np.asarray(a, dtype=np.float32)


def rk(x):
    return cs_rank(_c(x))


def lag(x, n):
    return ts_delay(_c(x), int(round(n)))


def diff_(x, n):
    return ts_diff(_c(x), int(round(n)))


def sd(x, n):
    return ts_std(_c(x), int(round(n)))


def sm(x, n):
    return ts_sum(_c(x), int(round(n)))


def corr_(x, y, n):
    return ts_corr_binary(_c(x), _c(y), int(round(n)))


def cov_(x, y, n):
    n = int(round(n))
    return ts_corr_binary(_c(x), _c(y), n) * ts_std(_c(x), n) * ts_std(_c(y), n)


def scl(x, a=1.0):
alpha = -at_signlog(cs_zscore(open / at_zero2nan(lag(close, 1)) - 1)+ cs_zscore(open / at_zero2nan(lag(high, 1)) - 1)+ cs_zscore(open / at_zero2nan(lag(low, 1)) - 1))
```

</details>

---

<!-- alpha-tracker:uuid:901fc529dfbf4a479cd4a6ec7201b3ef -->
<!-- alpha-meta:{"uuid":"901fc529dfbf4a479cd4a6ec7201b3ef","simulatedOn":"October 3, 2026 at 16:57:40","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 590220

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.078 | 0.064 | 1.388 | 10.1 | 0.066 | 1.00x1.00 | 800x746 | 373 | 159 |

<details><summary>Code</summary>

```python
returns = ret1
vwap = (high + low + close) / 3.0
cap = mktcap
Ts_Rank = ts_rank
def _f(a): return np.asarray(a, dtype=np.float32)
def rank(x): return cs_rank(_f(x))
def delay(x, d): return ts_delay(_f(x), int(round(d)))
def delta(x, d): return ts_diff(_f(x), int(round(d)))
def stddev(x, d): return ts_std(_f(x), int(round(d)))
def sum(x, d): return ts_sum(_f(x), int(round(d)))
def correlation(x, y, d): return ts_corr_binary(_f(x), _f(y), int(round(d)))
def covariance(x, y, d):
    d = int(round(d)); return ts_corr_binary(_f(x), _f(y), d) * ts_std(_f(x), d) * ts_std(_f(y), d)
def scale(x, a=1.0):
    x = _f(x); s = np.nansum(np.abs(x), axis=0, keepdims=True); s = np.where(s == 0, np.nan, s)
    return a * x / s
def signedpower(x, a): x = _f(x); return np.sign(x) * (np.abs(x) ** a)
SignedPower = signedpower
def decay_linear(x, d):
    x = _f(x); d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d): out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)
def IndNeutralize(x, g): return cs_indneut(_f(x), g)
indneutralize = IndNeutralize
def product(x, d):
    x = _f(x); d = int(round(d)); out = ts_delay(x, 0) * 1.0
    for j in range(1, d): out = out * ts_delay(x, j)
    return out
def ts_argmax(x, d):
    x = _f(x); d = int(round(d)); m = ts_max(x, d); out = np.full(x.shape, np.nan)
    for j in range(d):
        hit = (ts_delay(x, j) == m); out = np.where(np.isnan(out) & hit, float(j), out)
    return out
def ts_argmin(x, d):
    x = _f(x); d = int(round(d)); m = ts_min(x, d); out = np.full(x.shape, np.nan)
    for j in range(d):
        hit = (ts_delay(x, j) == m); out = np.where(np.isnan(out) & hit, float(j), out)
    return out
Ts_ArgMax = ts_argmax
Ts_ArgMin = ts_argmin
def sign(x): return np.sign(_f(x))
Sign = sign
def log(x): return np.log(np.abs(_f(x)) + 1e-12)
Log = log
alpha = (((-1*rank((open-delay(high,1))))*rank((open-delay(close,1))))*rank((open-delay(low,1))))
```

</details>

---

<!-- alpha-tracker:uuid:ed2bc8cfc97442b392c26f83eb319f60 -->
<!-- alpha-meta:{"uuid":"ed2bc8cfc97442b392c26f83eb319f60","simulatedOn":"October 3, 2026 at 16:57:07","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 590209

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.031 | 0.039 | 1.375 | 13.7 | 0.026 | 1.00x1.00 | 774x771 | 322 | 138 |

<details><summary>Code</summary>

```python
g_c = open / at_zero2nan(ts_delay(close, 1)) - 1
g_h = open / at_zero2nan(ts_delay(high, 1)) - 1
g_l = open / at_zero2nan(ts_delay(low, 1)) - 1
alpha = -at_signlog(cs_zscore(g_c) + cs_zscore(g_h) + cs_zscore(g_l))
```

</details>

---

<!-- alpha-tracker:uuid:628108b8d16048969ab4ac4841f6d190 -->
<!-- alpha-meta:{"uuid":"628108b8d16048969ab4ac4841f6d190","simulatedOn":"October 3, 2026 at 16:41:34","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"subindustry","region":"us","universe":null}} -->
## Alpha 589761

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.073 | 0.063 | 1.39 | 8 | 0.062 | 1.00x1.00 | 742x740 | 268 | 116 |

<details><summary>Code</summary>

```python
dev = -at_nan2zero((close_price_last_hour - vwap_last_hour) / at_zero2nan(vwap_last_hour))
# W2: finer neutralization at the end (subindustry)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(dev, 0.02, False))), subindustry))
```

</details>

---

<!-- alpha-tracker:uuid:92abbc74715546178bf41deb04854200 -->
<!-- alpha-meta:{"uuid":"92abbc74715546178bf41deb04854200","simulatedOn":"October 3, 2026 at 16:22:02","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"subindustry","region":"us","universe":null}} -->
## Alpha 589372

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.09 | 0.066 | 1.357 | 7.1 | 0.077 | 1.00x1.00 | 741x740 | 302 | 130 |

<details><summary>Code</summary>

```python
dev = -at_nan2zero((close_price_last_hour - vwap_last_hour) / at_zero2nan(vwap_last_hour))
# W2: finer neutralization at the end (subindustry)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(dev, 0.02, False))), subindustry))
```

</details>

---

<!-- alpha-tracker:uuid:fd2f5e4df1554dc698f3fdbbd4d3aba5 -->
<!-- alpha-meta:{"uuid":"fd2f5e4df1554dc698f3fdbbd4d3aba5","simulatedOn":"October 3, 2026 at 16:20:53","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 589257

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.07 | 0.077 | 1.407 | 8.9 | 0.059 | 1.00x1.00 | 776x773 | 268 | 118 |

<details><summary>Code</summary>

```python
dev = -at_nan2zero((close_price_last_hour - vwap_last_hour) / at_zero2nan(vwap_last_hour))
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(cs_indneut(dev, industry), 0.02, False))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:6ed6e49ec37740e3b67cfeaae55c967a -->
<!-- alpha-meta:{"uuid":"6ed6e49ec37740e3b67cfeaae55c967a","simulatedOn":"October 3, 2026 at 16:00:45","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 588749

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.089 | 0.06 | 1.273 | 7.9 | 0.079 | 1.00x1.00 | 765x784 | 354 | 152 |

<details><summary>Code</summary>

```python
price_shock = cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))) - 1.5
volume_shock = cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - 1.5
alpha = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))
```

</details>

---

<!-- alpha-tracker:uuid:5f2de726503646e78ad61da1b2471fc7 -->
<!-- alpha-meta:{"uuid":"5f2de726503646e78ad61da1b2471fc7","simulatedOn":"October 3, 2026 at 16:00:13","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 588735

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.08 | 0.087 | 1.398 | 8.3 | 0.068 | 1.00x1.00 | 776x773 | 269 | 118 |

<details><summary>Code</summary>

```python
dev = -at_nan2zero((close_price_last_hour - vwap_last_hour) / at_zero2nan(vwap_last_hour))
# W1: neutralize the raw signal by industry before winsorizing, so the tails are stock-specific rather than industry-wide
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(cs_indneut(dev, industry), 0.02, False))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:2d3031f87ab24e32a7d221839ba896b2 -->
<!-- alpha-meta:{"uuid":"2d3031f87ab24e32a7d221839ba896b2","simulatedOn":"October 3, 2026 at 15:59:18","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 588702

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.089 | 0.06 | 1.273 | 7.9 | 0.079 | 1.00x1.00 | 765x784 | 354 | 152 |

<details><summary>Code</summary>

```python
price_shock = cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))) - 1.5
volume_shock = cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - 1.5
alpha = at_zero2nan(at_nan2zero(volume_shock) - at_nan2zero(price_shock))
```

</details>

---

<!-- alpha-tracker:uuid:1f87022c9e87480695e6dabbf8d11c03 -->
<!-- alpha-meta:{"uuid":"1f87022c9e87480695e6dabbf8d11c03","simulatedOn":"October 3, 2026 at 15:56:47","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 588473

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.068 | 0.069 | 1.382 | 7.5 | 0.058 | 1.00x1.00 | 775x774 | 284 | 124 |

<details><summary>Code</summary>

```python
dev = -at_nan2zero((close_price_last_hour - vwap_last_hour) / at_zero2nan(vwap_last_hour))
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(dev, 0.02, False))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:5ffe0857614546a2afbc8cfacaac8a8e -->
<!-- alpha-meta:{"uuid":"5ffe0857614546a2afbc8cfacaac8a8e","simulatedOn":"October 3, 2026 at 15:47:56","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 588283

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.077 | 0.067 | 1.321 | 6.3 | 0.067 | 1.00x1.00 | 775x774 | 325 | 142 |

<details><summary>Code</summary>

```python
dev = -at_nan2zero((close_price_last_hour - vwap_last_hour) / at_zero2nan(vwap_last_hour))
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(dev, 0.02, False))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:bcf6bcb56d1d498193379ca4418eca60 -->
<!-- alpha-meta:{"uuid":"bcf6bcb56d1d498193379ca4418eca60","simulatedOn":"October 3, 2026 at 15:37:42","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 587991

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.076 | 0.075 | 0.571 | 19.8 | 0.101 | 0.98x0.98 | 235x232 | 236 | 105 |

<details><summary>Code</summary>

```python
day_range = at_zero2nan(high - low)
relative_range = day_range / at_zero2nan(close)
clv = (2.0 * close - high - low) / day_range
weighted_clv = ts_mean(clv * relative_range, 3) / at_zero2nan(ts_mean(relative_range, 3))
clv_reversal = -cs_rank(weighted_clv)
quality = cs_rank(return_on_equity) - cs_rank(net_debt_to_shareholders_equity)
alpha = cs_zscore(quality) + cs_zscore(clv_reversal)
```

</details>

---

<!-- alpha-tracker:uuid:12807594a17d4d7bb1efa9bd94ea279f -->
<!-- alpha-meta:{"uuid":"12807594a17d4d7bb1efa9bd94ea279f","simulatedOn":"October 3, 2026 at 15:37:15","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 587970

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.055 | 0.076 | 1.235 | 17.4 | 0.05 | 0.57x0.57 | 69x69 | 68 | 29 |

<details><summary>Code</summary>

```python
clv_raw = ((close - low) - (high - close)) / at_zero2nan(high - low)
clv = np.where(clv_raw > 1.0, 1.0, np.where(clv_raw < -1.0, -1.0, clv_raw))
clv_z = cs_zscore(ts_mean(clv, 3))
clv_tail = np.where((clv_z > 1.0) | (clv_z < -1.0), -clv_z, 0.0)
clv_reversal = cs_zscore(cs_indneut(clv_tail, industry))
quality = cs_zscore(cs_indneut(cs_rank(return_on_equity) - cs_rank(net_debt_to_shareholders_equity), industry))
alpha = quality + clv_reversal
```

</details>

---

<!-- alpha-tracker:uuid:bb1c5bb3ad1345a7b2610379de97bc93 -->
<!-- alpha-meta:{"uuid":"bb1c5bb3ad1345a7b2610379de97bc93","simulatedOn":"October 3, 2026 at 15:33:01","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 587839

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.007 | -0.004 | 0.568 | 13.7 | -0.009 | 1.00x1.00 | 786x762 | 278 | 119 |

<details><summary>Code</summary>

```python
# --- clean inputs (0 = missing in the intraday group) ---
cl  = at_zero2nan(close_price_last_hour)
vw  = at_zero2nan(vwap_last_hour)
sd  = at_zero2nan(std_close_last_hour)


# --- last-hour dislocation, scaled by own dispersion (dimensionless) ---
dev = (cl - vw) / sd


# --- remove stock-level bias, then smooth to control turnover ---
sig = -ts_norm(dev, 20)
sig = ts_mean_exp(sig, 5, 0.10)


# --- standard wrapper, then mask names with no valid data ---
valid = np.isfinite(cl) & np.isfinite(vw) & np.isfinite(sd)
out   = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(sig, 0.02, False))), industry))
alpha = np.where(valid, out, np.nan)
```

</details>

---

<!-- alpha-tracker:uuid:00193ecbad2c41d8bd8284d88e9a12ae -->
<!-- alpha-meta:{"uuid":"00193ecbad2c41d8bd8284d88e9a12ae","simulatedOn":"October 3, 2026 at 15:32:10","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 587807

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.081 | 0.079 | 0.566 | 15.9 | 0.108 | 0.98x0.98 | 235x232 | 239 | 106 |

<details><summary>Code</summary>

```python
clv          = ((close - low) - (high - close)) / at_zero2nan(high - low)
clv_reversal = -(cs_rank(ts_mean(clv, 3)) - 1.5)
quality      = cs_rank(return_on_equity) - cs_rank(net_debt_to_shareholders_equity)
alpha        = cs_zscore(quality) + cs_zscore(clv_reversal)
```

</details>

---

<!-- alpha-tracker:uuid:09280ed08f7b4fa4a962f39c9a11e92b -->
<!-- alpha-meta:{"uuid":"09280ed08f7b4fa4a962f39c9a11e92b","simulatedOn":"October 3, 2026 at 15:31:22","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 587783

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.053 | 0.064 | 0.731 | 21.3 | 0.062 | 0.97x0.97 | 234x233 | 194 | 83 |

<details><summary>Code</summary>

```python
range_pos    = (2 * close - high - low) / at_zero2nan(high - low)
clv_rev      = -cs_zscore(ts_mean(range_pos, 3))
quality      = cs_zscore(return_on_equity) - cs_zscore(net_debt_to_shareholders_equity)
alpha        = cs_scale(cs_indneut(clv_rev + quality, industry))
```

</details>

---

<!-- alpha-tracker:uuid:c6b7e5c97204472c810690d3f8934e6b -->
<!-- alpha-meta:{"uuid":"c6b7e5c97204472c810690d3f8934e6b","simulatedOn":"October 3, 2026 at 15:30:40","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 587755

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.054 | 0.067 | 0.397 | 25 | 0.086 | 0.97x0.97 | 235x232 | 326 | 136 |

<details><summary>Code</summary>

```python
clv      = (2*close - high - low) / at_zero2nan(high - low)
reversal = -cs_zscore(ts_mean(clv, 10))
quality  = cs_zscore(return_on_equity) - cs_zscore(net_debt_to_shareholders_equity)
alpha    = cs_scale(cs_indneut(reversal + quality, industry))
```

</details>

---

<!-- alpha-tracker:uuid:481414ca97ad4090af5f31ef5aca66a3 -->
<!-- alpha-meta:{"uuid":"481414ca97ad4090af5f31ef5aca66a3","simulatedOn":"October 3, 2026 at 15:28:39","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 587681

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.041 | 0.052 | 0.566 | 22.7 | 0.054 | 0.98x0.98 | 233x233 | 229 | 103 |

<details><summary>Code</summary>

```python
clv      = (2*close - high - low) / at_zero2nan(high - low)
reversal = -cs_zscore(ts_mean(clv, 5)) * cs_rank(ts_std(ret1, 20))
quality  = cs_zscore(ts_mean(return_on_equity, 252)) - cs_zscore(ts_mean(net_debt_to_shareholders_equity, 252))
alpha    = cs_scale(cs_indneut(reversal + quality, industry))
```

</details>

---

<!-- alpha-tracker:uuid:f7356bd4ca2845468787e63f08cc3265 -->
<!-- alpha-meta:{"uuid":"f7356bd4ca2845468787e63f08cc3265","simulatedOn":"October 3, 2026 at 15:28:04","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 587663

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.036 | 0.049 | 0.539 | 20.7 | 0.05 | 0.95x0.95 | 196x194 | 207 | 90 |

<details><summary>Code</summary>

```python
clv      = (2*close - high - low) / at_zero2nan(high - low)
reversal = -cs_zscore(ts_mean(clv, 5))
quality  = cs_zscore(ts_mean(return_on_equity, 252)) - cs_zscore(ts_mean(net_debt_to_shareholders_equity, 252)) + cs_zscore(ts_mean(cash_from_operations / at_zero2nan(mktcap), 252))
alpha    = cs_scale(cs_indneut(reversal + quality, industry))
```

</details>

---

<!-- alpha-tracker:uuid:498a986201264e72baf1ed67302baaca -->
<!-- alpha-meta:{"uuid":"498a986201264e72baf1ed67302baaca","simulatedOn":"October 3, 2026 at 15:27:46","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 587651

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.037 | 0.045 | 0.571 | 22 | 0.049 | 0.96x0.96 | 233x234 | 233 | 102 |

<details><summary>Code</summary>

```python
clv      = (2*close - high - low) / at_zero2nan(high - low)
reversal = -cs_zscore(ts_mean(clv, 5))
quality  = cs_zscore(ts_mean(return_on_equity, 252)) - cs_zscore(ts_mean(net_debt_to_shareholders_equity, 252))
alpha    = cs_scale(cs_indneut(0.5 * (reversal + quality) + 0.5 * reversal * quality, industry))
```

</details>

---

<!-- alpha-tracker:uuid:da31003b607f43319299422661ff1a62 -->
<!-- alpha-meta:{"uuid":"da31003b607f43319299422661ff1a62","simulatedOn":"October 3, 2026 at 15:27:37","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 587645

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.039 | 0.046 | 0.568 | 22.2 | 0.052 | 0.97x0.97 | 234x233 | 238 | 103 |

<details><summary>Code</summary>

```python
clv      = (2*close - high - low) / at_zero2nan(high - low)
reversal = -cs_zscore(ts_mean(clv, 5))
roe_chg  = cs_zscore(ts_mean(return_on_equity, 63) - ts_mean(return_on_equity, 252))
lev_chg  = -cs_zscore(ts_mean(net_debt_to_shareholders_equity, 63) - ts_mean(net_debt_to_shareholders_equity, 252))
alpha    = cs_scale(cs_indneut(reversal + roe_chg + lev_chg, industry))
```

</details>

---

<!-- alpha-tracker:uuid:83818ee8c52f4f3fa4561e07ed85f944 -->
<!-- alpha-meta:{"uuid":"83818ee8c52f4f3fa4561e07ed85f944","simulatedOn":"October 3, 2026 at 15:22:47","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 587295

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.071 | 0.069 | 0.949 | 10.4 | 0.073 | 1.00x1.00 | 504x496 | 273 | 140 |

<details><summary>Code</summary>

```python
cashflow_yield = ts_rank(ts_fill(cash_from_operations) / at_zero2nan(mktcap), 30)
dte = trading_days_until_next_earnings_announcement
earnings_proximity = cs_indneut(cs_rank(-dte) - 1.5, industry)
is_friday = (day_of_the_week == 5).astype("float")
friday_momentum = cs_zscore(ts_mean(ret1, 20)) * (-cs_zscore(at_signlog(mktcap)))
friday_signal = at_zero2nan(friday_momentum * is_friday)
taper_power = 1.0
near_earnings = (dte >= 0) & (dte <= 3)
event_weight = np.where(near_earnings, ((4.0 - dte) / 4.0) ** taper_power, 0.0)
non_friday_signal = np.where(near_earnings, (1.0 - event_weight) * cashflow_yield + event_weight * earnings_proximity, cashflow_yield)
alpha = np.where(day_of_the_week == 5, friday_signal, non_friday_signal)
```

</details>

---

<!-- alpha-tracker:uuid:8a94d5204e4f43cabdc99cbf0236b902 -->
<!-- alpha-meta:{"uuid":"8a94d5204e4f43cabdc99cbf0236b902","simulatedOn":"October 3, 2026 at 15:14:46","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 587279

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.084 | 0.099 | 1.138 | 12.8 | 0.079 | 1.00x1.00 | 555x542 | 282 | 142 |

<details><summary>Code</summary>

```python
cashflow_yield = ts_rank(ts_fill(cash_from_operations) / at_zero2nan(mktcap), 30)
earnings_proximity = cs_indneut(cs_rank(-trading_days_until_next_earnings_announcement) - 1.5, industry)
is_friday = (day_of_the_week == 5).astype('float')
mom = cs_zscore(ts_mean(ret1, 20))
smallness = -cs_zscore(at_signlog(mktcap))
friday_momentum = cs_indneut(mom * smallness, industry)
friday_signal = at_zero2nan(friday_momentum * is_friday)
alpha = np.where(day_of_the_week == 5, friday_signal, np.where(trading_days_until_next_earnings_announcement <= 3, earnings_proximity, cashflow_yield))
```

</details>

---

<!-- alpha-tracker:uuid:936b823d5f494a21842455d80c081597 -->
<!-- alpha-meta:{"uuid":"936b823d5f494a21842455d80c081597","simulatedOn":"October 3, 2026 at 15:13:17","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 587240

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.075 | 0.072 | 0.939 | 9.3 | 0.078 | 1.00x1.00 | 539x530 | 285 | 147 |

<details><summary>Code</summary>

```python
cashflow_yield = ts_rank(ts_fill(cash_from_operations) / at_zero2nan(mktcap), 30)
dte = trading_days_until_next_earnings_announcement
earnings_proximity = cs_indneut(cs_rank(-dte) - 1.5, industry)
is_friday = (day_of_the_week == 5).astype("float")
friday_momentum = cs_zscore(ts_mean(ret1, 20)) * (-cs_zscore(at_signlog(mktcap)))
friday_signal = at_zero2nan(friday_momentum * is_friday)
taper_power = 1.0
near_earnings = (dte >= 0) & (dte <= 3)
event_weight = np.where(near_earnings, ((4.0 - dte) / 4.0) ** taper_power, 0.0)
non_friday_signal = np.where(near_earnings, (1.0 - event_weight) * cashflow_yield + event_weight * earnings_proximity, cashflow_yield)
alpha = np.where(day_of_the_week == 5, friday_signal, non_friday_signal)
```

</details>

---

<!-- alpha-tracker:uuid:b2b7552b1e27497b88025645947fb829 -->
<!-- alpha-meta:{"uuid":"b2b7552b1e27497b88025645947fb829","simulatedOn":"October 3, 2026 at 15:09:40","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 587166

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.083 | 0.097 | 1.138 | 13.3 | 0.078 | 1.00x1.00 | 553x544 | 283 | 143 |

<details><summary>Code</summary>

```python
cashflow_yield     = ts_rank(ts_fill(cash_from_operations) / at_zero2nan(mktcap), 30)
earnings_proximity = cs_indneut(cs_rank(-trading_days_until_next_earnings_announcement) - 1.5, industry)
is_friday          = (day_of_the_week == 5).astype('float')
friday_momentum    = cs_zscore(ts_mean(ret1, 20)) * (-cs_zscore(at_signlog(mktcap)))
friday_signal      = at_zero2nan(friday_momentum * is_friday)
alpha              = np.where(day_of_the_week == 5, friday_signal,np.where(trading_days_until_next_earnings_announcement <= 3, earnings_proximity, cashflow_yield))
```

</details>

---

<!-- alpha-tracker:uuid:69b90e104749473cad1044d7844afaaf -->
<!-- alpha-meta:{"uuid":"69b90e104749473cad1044d7844afaaf","simulatedOn":"October 3, 2026 at 15:07:31","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 587113

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.083 | 0.097 | 1.138 | 13.3 | 0.078 | 1.00x1.00 | 553x544 | 283 | 143 |

<details><summary>Code</summary>

```python
cashflow_yield     = ts_rank(ts_fill(cash_from_operations) / at_zero2nan(mktcap), 30)
earnings_proximity = cs_indneut(cs_rank(-trading_days_until_next_earnings_announcement) - 1.5, industry)
is_friday          = (day_of_the_week == 5).astype('float')
friday_momentum    = cs_zscore(ts_mean(ret1, 20)) * (-cs_zscore(at_signlog(mktcap)))
friday_signal      = at_zero2nan(friday_momentum * is_friday)
alpha              = np.where(day_of_the_week == 5, friday_signal,np.where(trading_days_until_next_earnings_announcement <= 3, earnings_proximity, cashflow_yield))
```

</details>

---

<!-- alpha-tracker:uuid:f118b76039a24a5092cbd0f85cf2cf71 -->
<!-- alpha-meta:{"uuid":"f118b76039a24a5092cbd0f85cf2cf71","simulatedOn":"October 3, 2026 at 15:06:12","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 587079

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.062 | 0.068 | 1.174 | 24.8 | 0.057 | 1.00x1.00 | 556x556 | 326 | 155 |

<details><summary>Code</summary>

```python
cashflow_yield     = ts_rank(ts_fill(cash_from_operations) / at_zero2nan(mktcap), 30)
earnings_proximity = cs_indneut(cs_rank(-trading_days_until_next_earnings_announcement) - 1.5, industry)
days               = trading_days_until_next_earnings_announcement
earn_taper         = np.exp(-((days - 3.0) ** 2) / 8.0)
earnings_leg       = earnings_proximity * earn_taper


mom_ra             = ts_mean(ret1, 20) / at_zero2nan(ts_std(ret1, 20))
friday_momentum    = cs_zscore(mom_ra) * (-cs_zscore(at_signlog(mktcap)))
friday_signal      = at_zero2nan(friday_momentum * (day_of_the_week == 5).astype('float'))


alpha              = np.where(day_of_the_week == 5, friday_signal,np.where(days <= 5, earnings_leg, cashflow_yield))
```

</details>

---

<!-- alpha-tracker:uuid:01c41f96654d4b6ab021efde9a9a9ebc -->
<!-- alpha-meta:{"uuid":"01c41f96654d4b6ab021efde9a9a9ebc","simulatedOn":"October 3, 2026 at 15:04:46","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 587059

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.001 | 0.002 | 1.046 | 42.9 | 0.001 | 1.00x1.00 | 551x556 | 323 | 172 |

<details><summary>Code</summary>

```python
cap = at_zero2nan(mktcap)
dte = trading_days_until_next_earnings_announcement


# Cross-sectional cash-flow yield, smoothed to reduce daily ranking noise
cf_yield = ts_fill(cash_from_operations) / cap
cashflow_leg = cs_indneut(ts_mean(cs_rank(cf_yield), 5), industry)


# Skip the latest five sessions; use bounded ranks for momentum and size
mom_20_skip5 = ts_mean(ts_delay(ret1, 5), 20)
mom_rank = 2.0 * cs_rank(mom_20_skip5) - 1.0
small_rank = 2.0 * cs_rank(-at_signlog(cap)) - 1.0
friday_leg = cs_indneut(mom_rank * small_rank, industry)


# Restrict the event signal to upcoming announcements in the next 0-3 days
event_window = (dte >= 0) & (dte <= 3)
event_urgency = np.where(event_window, 4.0 - dte, 0.0)
earnings_leg = cs_indneut(cs_rank(event_urgency), industry)


# Preserve Friday precedence
alpha = np.where(day_of_the_week == 5, friday_leg,np.where(event_window, earnings_leg, cashflow_leg))
```

</details>

---

<!-- alpha-tracker:uuid:2c6456ceffa5405fb174140b7e476d15 -->
<!-- alpha-meta:{"uuid":"2c6456ceffa5405fb174140b7e476d15","simulatedOn":"October 3, 2026 at 15:03:59","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 587046

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.01 | -0.019 | 0.79 | 69.8 | -0.012 | 0.26x0.26 | 35x34 | 5 | 3 |

<details><summary>Code</summary>

```python
cash_yield = ts_mean(ts_fill(cash_from_operations) / at_zero2nan(mktcap), 5)
value = cs_indneut(cs_rank(cash_yield), industry)


trend = cs_indneut(cs_rank(ts_mean(ret1, 20)), industry)


days = trading_days_until_next_earnings_announcement
pre_earn = np.where((days >= 1) & (days <= 5),(6.0 - days) / 5.0,0.0)
catalyst = cs_indneut(np.where(pre_earn > 0, pre_earn * (0.5 + trend), 0.0),industry)


alpha = cs_indneut(0.65 * value + 0.25 * catalyst + 0.10 * trend,industry)
```

</details>

---

<!-- alpha-tracker:uuid:324d33c265ca41a192ce57c8fe110c13 -->
<!-- alpha-meta:{"uuid":"324d33c265ca41a192ce57c8fe110c13","simulatedOn":"October 3, 2026 at 15:02:52","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 587026

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.055 | 0.057 | 1.221 | 13.8 | 0.049 | 1.00x1.00 | 593x591 | 293 | 166 |

<details><summary>Code</summary>

```python
friday_mom = cs_zscore(ts_mean(ret1, 20)) * (-cs_zscore(at_signlog(mktcap)))
vwap_fade = cs_zscore(-at_nan2zero((close_price_last_hour - vwap_last_hour) / at_zero2nan(vwap_last_hour)))
friday_signal = at_zero2nan(at_nan2zero(friday_mom) + at_nan2zero(vwap_fade))
monday_signal = at_zero2nan(cs_indneut(cs_rank(-trading_days_until_next_earnings_announcement) - 1.5, industry))
default = at_nan2zero(cs_zscore(cs_indneut(cs_rank(ts_zscore(at_nan2zero(ts_fill(cash_from_operations) / at_zero2nan(mktcap)), 60)), industry)))
alpha = np.where(day_of_the_week == 5, friday_signal,np.where(day_of_the_week == 1, monday_signal,np.where(trading_days_until_next_earnings_announcement <= 0, default, default)))
```

</details>

---

<!-- alpha-tracker:uuid:301300ef705641eb9b015473641b7b04 -->
<!-- alpha-meta:{"uuid":"301300ef705641eb9b015473641b7b04","simulatedOn":"October 3, 2026 at 15:00:55","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 586997

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.098 | 0.054 | 0.311 | 9.5 | 0.175 | 1.00x1.00 | 506x488 | 330 | 140 |

<details><summary>Code</summary>

```python
c1 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry)))))
c2 = at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry)))))
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry))))
c4 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry))))
base = c1 + c2 + c3 - c4
alpha = cs_scale(cs_indneut(base, industry))
```

</details>

---

<!-- alpha-tracker:uuid:6c2ce8cd1816438bac95c82257e53d72 -->
<!-- alpha-meta:{"uuid":"6c2ce8cd1816438bac95c82257e53d72","simulatedOn":"October 3, 2026 at 14:43:27","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 586541

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.039 | -0.025 | 0.07 | 41.8 | -0.146 | 1.00x1.00 | 379x383 | 1159 | 490 |

<details><summary>Code</summary>

```python
# --- dimensionless inputs ---
ta      = ts_fill(total_assets)
debt    = ts_fill(total_debt) / ta
tax     = ts_fill(income_tax_expenses) / ta
cashpct = at_signlog(ts_fill(cash_and_investments_to_current_assets_pct) / 100)
cfl     = at_signlog(ts_fill(cash_flow_to_total_liabilities))
crz     = at_nan2zero(cs_zscore(at_signlog(ts_fill(cash_ratio))))
taxz    = at_nan2zero(cs_zscore(tax))
eyz     = at_nan2zero(cs_zscore(ts_fill(earnings_yield)))
catz    = at_nan2zero(cs_zscore(ts_fill(current_assets_to_total_assets_ratio)))
dmcz    = at_nan2zero(cs_zscore(at_signlog(ts_fill(debt_to_market_cap))))


# --- component 1: debt vs cash (assets-based leverage) ---
c1 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_mean(ts_norm(debt, 126), 21) - ts_norm(cashpct, 126), 63)), industry))))


# --- component 2: cash flow coverage vs cash ---
c2 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_mean_exp(ts_norm(cfl, 126) - ts_norm(cashpct, 126), 20, 0.10)), industry))))


# --- component 3: liquidity + tax burden vs cash (winsorized) ---
c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_mean(ts_mean_exp(ts_sum(crz + taxz, 200), 20, 0.10), 35), 126)- ts_norm(cashpct, 126), 0.03, False))), industry))))


# --- component 4: earnings yield / current assets vs market-cap leverage ---
c4 = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(eyz + catz, 126) - ts_norm(dmcz, 126))), industry))))


# --- combine, smooth, mask, neutralize ---
combo = at_nan2zero(c1) + at_nan2zero(c2) + at_nan2zero(c3) + at_nan2zero(c4)
combo = ts_mean_exp(combo, 10, 0.10)
valid = np.isfinite(ta) & np.isfinite(ts_fill(total_debt))
combo = np.where(valid, combo, np.nan)


alpha = cs_scale(cs_indneut(combo, industry))
```

</details>

---

<!-- alpha-tracker:uuid:2a45644848e341e595f816331f304fdc -->
<!-- alpha-meta:{"uuid":"2a45644848e341e595f816331f304fdc","simulatedOn":"October 3, 2026 at 14:41:35","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 586490

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.014 | -0.007 | 0.308 | 18.9 | -0.025 | 1.00x1.00 | 651x651 | 528 | 216 |

<details><summary>Code</summary>

```python
ta      = ts_fill(total_assets)
debt    = ts_fill(total_debt) / ta
tax     = ts_fill(income_tax_expenses) / ta
cashpct = ts_fill(cash_and_investments_to_current_assets_pct) / 100
cfl     = at_signlog(ts_fill(cash_flow_to_total_liabilities))
crz     = at_nan2zero(cs_zscore(at_signlog(ts_fill(cash_ratio))))
taxz    = at_nan2zero(cs_zscore(tax))
eyz     = at_nan2zero(cs_zscore(ts_fill(earnings_yield)))
catz    = at_nan2zero(cs_zscore(ts_fill(current_assets_to_total_assets_ratio)))
dmcz    = at_nan2zero(cs_zscore(at_signlog(ts_fill(debt_to_market_cap))))


c1 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(debt,15),100),35),100),100) - cashpct, 12)), industry))))


c2 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(cfl - cashpct, 20), 20)), industry))))


c3 = at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_norm(ts_mean(ts_mean_exp(ts_sum(crz + taxz, 200), 20, 0.10), 35), 100) - cashpct, 12), 3),0.03, False))), industry))))


c4 = -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm(ts_norm(eyz + catz, 18) - dmcz, 20))), industry))))


alpha = cs_scale(cs_indneut(at_zero2nan(at_nan2zero(c1) + at_nan2zero(c2) + at_nan2zero(c3) + at_nan2zero(c4)),industry))
```

</details>

---

<!-- alpha-tracker:uuid:f72020f677bc4e349ded18fe9731ab01 -->
<!-- alpha-meta:{"uuid":"f72020f677bc4e349ded18fe9731ab01","simulatedOn":"October 3, 2026 at 14:28:00","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 586129

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.068 | 0.069 | 1.382 | 7.5 | 0.058 | 1.00x1.00 | 775x774 | 284 | 124 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-at_nan2zero((close_price_last_hour - vwap_last_hour) / at_zero2nan(vwap_last_hour)), 0.02, False))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:25a3169a1b1c4788a756fdcd12d873bc -->
<!-- alpha-meta:{"uuid":"25a3169a1b1c4788a756fdcd12d873bc","simulatedOn":"October 3, 2026 at 14:23:01","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 586037

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.068 | 0.069 | 1.382 | 7.5 | 0.058 | 1.00x1.00 | 775x774 | 284 | 124 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-at_nan2zero((close_price_last_hour - vwap_last_hour) / at_zero2nan(vwap_last_hour)), 0.02, False))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:3c82ccc48b7849c08850e053fbf74be9 -->
<!-- alpha-meta:{"uuid":"3c82ccc48b7849c08850e053fbf74be9","simulatedOn":"October 3, 2026 at 14:18:57","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 585664

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.068 | 0.038 | 0.308 | 8.1 | 0.123 | 1.00x1.00 | 480x464 | 285 | 117 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry))))) + at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry))))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry)))) + -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry)))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:d787919a94aa430abb3b2dbcb1ea99f5 -->
<!-- alpha-meta:{"uuid":"d787919a94aa430abb3b2dbcb1ea99f5","simulatedOn":"October 3, 2026 at 14:03:34","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 585650

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.075 | 0.059 | 1.341 | 8.2 | 0.065 | 1.00x1.00 | 775x774 | 341 | 147 |

<details><summary>Code</summary>

```python
disloc = -at_nan2zero((close_price_last_hour - vwap_last_hour) / at_zero2nan(vwap_last_hour))
info = at_nan2zero(information_ratio_first_hour) - at_nan2zero(information_ratio_last_hour)
combined = at_zero2nan(at_nan2zero(cs_zscore(disloc)) + at_nan2zero(cs_zscore(info)))
alpha = cs_scale(cs_indneut(cs_rank(combined), industry))
```

</details>

---

<!-- alpha-tracker:uuid:e0796da1988c4a468df09888df11a22b -->
<!-- alpha-meta:{"uuid":"e0796da1988c4a468df09888df11a22b","simulatedOn":"October 3, 2026 at 14:03:18","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 585647

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.077 | 0.067 | 1.321 | 6.3 | 0.067 | 1.00x1.00 | 775x774 | 325 | 142 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-at_nan2zero((close_price_last_hour - vwap_last_hour) / at_zero2nan(vwap_last_hour)), 0.02, False))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:0aeb2f3b8d3f4bb497e56649b65664d6 -->
<!-- alpha-meta:{"uuid":"0aeb2f3b8d3f4bb497e56649b65664d6","simulatedOn":"October 3, 2026 at 13:58:36","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 585556

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.051 | -0.037 | 1.504 | 64 | -0.042 | 1.00x1.00 | 665x666 | 310 | 133 |

<details><summary>Code</summary>

```python
prev_close = at_zero2nan(ts_delay(close, 1))
gap = at_nan2zero((open - prev_close) / at_zero2nan(prev_close))
gap_vol = at_nan2zero(gap / at_zero2nan(ts_std(ret1, 20)))
volume_shock = at_nan2zero(volume_first_hour / at_zero2nan(ts_mean(volume, 20)))
raw_signal = gap_vol * cs_rank(volume_shock)
alpha = cs_zscore(cs_indneut(cs_winsor(raw_signal, 0.01, True), industry))
```

</details>

---

<!-- alpha-tracker:uuid:0b8bd1d69d6e40dcb49beef98fa42102 -->
<!-- alpha-meta:{"uuid":"0b8bd1d69d6e40dcb49beef98fa42102","simulatedOn":"October 3, 2026 at 13:58:21","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 585552

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.059 | -0.042 | 1.52 | 67.1 | -0.048 | 1.00x1.00 | 663x668 | 309 | 132 |

<details><summary>Code</summary>

```python
prev_close = at_zero2nan(ts_delay(close, 1))
# 1. Overnight gap relative to daily volatility, divided by prev close to keep it dimensionless (open/close share CAX_ADJ_DIV_D1 adjustment, so the ratio is clean)
overnight_gap = at_nan2zero(((open - prev_close) / prev_close) / at_zero2nan(ts_std(ret1, 20)))
# 2. First-hour volume vs 20d mean (no 15-min granularity exists; volume_first_hour is the closest field)
volume_shock = at_nan2zero(volume_first_hour / at_zero2nan(ts_mean(volume, 20)))
# 3. Institutional drift signal (at_nan2zero per leg before multiplying, per combining rule)
raw_signal = overnight_gap * volume_shock
# 4. Winsorize + industry-neutralize + scale
alpha = cs_scale(cs_zscore(cs_indneut(cs_winsor(raw_signal, 0.01, True), industry)))
```

</details>

---

<!-- alpha-tracker:uuid:0c6dd6942cf3454fa1703b61429a4227 -->
<!-- alpha-meta:{"uuid":"0c6dd6942cf3454fa1703b61429a4227","simulatedOn":"October 3, 2026 at 13:57:28","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 585536

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.046 | 0.028 | 0.109 | 8.9 | 0.14 | 1.00x1.00 | 704x695 | 955 | 412 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(at_nan2zero(cs_zscore(cs_indneut(cs_rank(ts_norm(-ts_fill(net_debt_to_ebitda), 100)), industry))) + at_nan2zero(cs_zscore(cs_indneut(cs_rank(ts_zscore(at_nan2zero(ts_fill(free_cash_flow) / at_zero2nan(mktcap)), 60)), industry))) + at_nan2zero(cs_zscore(cs_indneut(cs_rank(ts_norm(ts_fill(gross_profit) / at_zero2nan(ts_fill(total_assets)), 100)), industry))))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:8118050b76e24a3484b9e19ed5a9b1d3 -->
<!-- alpha-meta:{"uuid":"8118050b76e24a3484b9e19ed5a9b1d3","simulatedOn":"October 3, 2026 at 13:56:21","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 585503

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.027 | 0.018 | 0.12 | 14 | 0.077 | 1.00x1.00 | 757x756 | 1177 | 552 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(at_nan2zero(cs_zscore(cs_indneut(cs_rank(ts_norm(ts_fill(return_on_assets), 100)), industry))) + at_nan2zero(cs_zscore(cs_indneut(cs_rank(ts_norm(ts_fill(ebitda_margin), 100)), industry))) + at_nan2zero(cs_zscore(cs_indneut(cs_rank(ts_zscore(at_nan2zero(ts_fill(cash_from_operations) / at_zero2nan(mktcap)), 60)), industry))) + at_nan2zero(cs_zscore(cs_indneut(cs_rank(ts_norm(at_nan2zero(ts_sum(ts_fill(cashdvd), 250) / at_zero2nan(mktcap)), 100)), industry))))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:4030626b37bb42b38b90937b2169ec23 -->
<!-- alpha-meta:{"uuid":"4030626b37bb42b38b90937b2169ec23","simulatedOn":"October 3, 2026 at 13:55:55","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 585495

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.077 | 0.067 | 1.321 | 6.3 | 0.067 | 1.00x1.00 | 775x774 | 325 | 142 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-at_nan2zero((close_price_last_hour - vwap_last_hour) / at_zero2nan(vwap_last_hour)), 0.02, False))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:d2d3931baf2b4dc3a8a601cddb1a3f48 -->
<!-- alpha-meta:{"uuid":"d2d3931baf2b4dc3a8a601cddb1a3f48","simulatedOn":"October 3, 2026 at 13:53:48","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 585442

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.005 | 0.005 | 0.497 | 17.2 | 0.007 | 1.00x1.00 | 775x775 | 711 | 312 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(- ts_mean(at_nan2zero((close_price_last_hour - vwap_last_hour) / (vwap_last_hour + 1e-6)) - at_nan2zero((close_price_first_hour - vwap_first_hour) / (vwap_first_hour + 1e-6)), 7)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:23b1312796034d28bf1253affa1e5739 -->
<!-- alpha-meta:{"uuid":"23b1312796034d28bf1253affa1e5739","simulatedOn":"October 3, 2026 at 13:53:01","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 585427

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.054 | 0.034 | 0.411 | 9.4 | 0.084 | 1.00x1.00 | 775x775 | 1000 | 417 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(- ts_mean(at_nan2zero((close_price_last_hour - vwap_last_hour) / (vwap_last_hour + 1e-6)), 10) / at_zero2nan(ts_std(at_nan2zero((close_price_last_hour - vwap_last_hour) / (vwap_last_hour + 1e-6)), 20) + 1e-6)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:1efccfe52b474ae0b88b81bf2d07af92 -->
<!-- alpha-meta:{"uuid":"1efccfe52b474ae0b88b81bf2d07af92","simulatedOn":"October 3, 2026 at 13:52:27","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 585416

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.039 | 0.032 | 0.407 | 14.4 | 0.061 | 1.00x1.00 | 774x775 | 817 | 353 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(-ts_mean(at_nan2zero((close_price_last_hour - vwap_last_hour) / (vwap_last_hour + 1e-6)), 10)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:348814e8842d4a0db4f89ad56fffc7f2 -->
<!-- alpha-meta:{"uuid":"348814e8842d4a0db4f89ad56fffc7f2","simulatedOn":"October 3, 2026 at 13:51:42","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 585397

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.037 | 0.033 | 1.477 | 18.2 | 0.031 | 1.00x1.00 | 757x748 | 308 | 130 |

<details><summary>Code</summary>

```python
prev_close = ts_delay(close, 1)
# 1. Normalize the dollar gap into a percentage return before dividing by percentage volatility
normalized_gap = ((open - prev_close) / prev_close) / at_zero2nan(ts_std(ret1, 20))


# 2. Dampen extreme spikes in volume shocks using a logarithm to avoid heavy-tail noise
volume_shock = at_signlog(volume_first_hour / at_zero2nan(ts_mean(volume, 20)))


# 3. Formulate the raw interactive signal
raw_signal = normalized_gap * volume_shock


# 4. Invert the expression (-) to capture the mean-reversion premium, winsorize, and neutralize
alpha = -cs_scale(cs_zscore(cs_indneut(cs_winsor(raw_signal, 0.01, True), industry)))
```

</details>

---

<!-- alpha-tracker:uuid:346f28e0c7a2452e9927d91a9502f07b -->
<!-- alpha-meta:{"uuid":"346f28e0c7a2452e9927d91a9502f07b","simulatedOn":"October 3, 2026 at 13:48:10","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 585332

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.051 | -0.037 | 1.504 | 64 | -0.042 | 1.00x1.00 | 665x666 | 310 | 133 |

<details><summary>Code</summary>

```python
prev_close = at_zero2nan(ts_delay(close, 1))
gap = at_nan2zero((open - prev_close) / at_zero2nan(prev_close))
gap_vol = at_nan2zero(gap / at_zero2nan(ts_std(ret1, 20)))
volume_shock = at_nan2zero(volume_first_hour / at_zero2nan(ts_mean(volume, 20)))
raw_signal = gap_vol * cs_rank(volume_shock)
alpha = cs_zscore(cs_indneut(cs_winsor(raw_signal, 0.01, True), industry))
```

</details>

---

<!-- alpha-tracker:uuid:818c871e7df14c3ea7d0d0c5d0f294c9 -->
<!-- alpha-meta:{"uuid":"818c871e7df14c3ea7d0d0c5d0f294c9","simulatedOn":"October 3, 2026 at 13:44:32","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 585076

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.063 | 0.064 | 1.462 | 9.4 | 0.052 | 1.00x1.00 | 747x741 | 255 | 111 |

<details><summary>Code</summary>

```python
gap = (close_price_last_hour - vwap_last_hour) / at_zero2nan(vwap_last_hour)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(-gap, 0.02, True))) * cs_rank(abs(return_last_hour)),industry))
```

</details>

---

<!-- alpha-tracker:uuid:5077f6a88f3b4751be2613466ce5d653 -->
<!-- alpha-meta:{"uuid":"5077f6a88f3b4751be2613466ce5d653","simulatedOn":"October 3, 2026 at 13:35:04","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 585012

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.059 | -0.042 | 1.52 | 67.1 | -0.048 | 1.00x1.00 | 663x668 | 309 | 132 |

<details><summary>Code</summary>

```python
prev_close = at_zero2nan(ts_delay(close, 1))
# 1. Overnight gap relative to daily volatility, divided by prev close to keep it dimensionless (open/close share CAX_ADJ_DIV_D1 adjustment, so the ratio is clean)
overnight_gap = at_nan2zero(((open - prev_close) / prev_close) / at_zero2nan(ts_std(ret1, 20)))
# 2. First-hour volume vs 20d mean (no 15-min granularity exists; volume_first_hour is the closest field)
volume_shock = at_nan2zero(volume_first_hour / at_zero2nan(ts_mean(volume, 20)))
# 3. Institutional drift signal (at_nan2zero per leg before multiplying, per combining rule)
raw_signal = overnight_gap * volume_shock
# 4. Winsorize + industry-neutralize + scale
alpha = cs_scale(cs_zscore(cs_indneut(cs_winsor(raw_signal, 0.01, True), industry)))
```

</details>

---

<!-- alpha-tracker:uuid:918cdcf9be4947a684942307c7320b6a -->
<!-- alpha-meta:{"uuid":"918cdcf9be4947a684942307c7320b6a","simulatedOn":"October 3, 2026 at 13:30:07","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 584759

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.07 | 0.064 | 1.337 | 6.1 | 0.06 | 1.00x1.00 | 775x775 | 327 | 143 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(-at_nan2zero((close_price_last_hour - vwap_last_hour) / (vwap_last_hour + 1e-6))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:c51d7e706d1f4a8da4dd8f46c8882c68 -->
<!-- alpha-meta:{"uuid":"c51d7e706d1f4a8da4dd8f46c8882c68","simulatedOn":"October 3, 2026 at 13:18:43","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 584432

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.087 | 0.135 | 0.804 | 26.4 | 0.097 | 0.64x0.64 | 350x347 | 80 | 37 |

<details><summary>Code</summary>

```python
days = trading_days_until_next_earnings_announcement


# 1. Shift the peak closer to the event (from 5.0 down to 2.0 days)
event_weight = at_zero2nan(np.exp(-((days - 2.0) ** 2) / (2 * 2.0 ** 2)))


idio_ret = ret1 - ret1_spx
idio_vol = at_zero2nan(ts_std(idio_ret, 63))


# 2. Normalize returns inside the time-series window
pre_event_drift = ts_sum(idio_ret / idio_vol, 10)


# 3. Add a negative sign (-) to exploit the mean-reversion premium
persistence_signal = -cs_zscore(cs_indneut(cs_winsor(pre_event_drift, 0.02, True), industry))


alpha = event_weight * persistence_signal
```

</details>

---

<!-- alpha-tracker:uuid:2e2183ad43a54b1c8fa46ddac2c84301 -->
<!-- alpha-meta:{"uuid":"2e2183ad43a54b1c8fa46ddac2c84301","simulatedOn":"October 3, 2026 at 13:11:34","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 584358

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.072 | 0.114 | 1.072 | 15.5 | 0.07 | 0.60x0.60 | 285x280 | 56 | 28 |

<details><summary>Code</summary>

```python
days = trading_days_until_next_earnings_announcement


# 1. Shift the peak closer to the event (from 5.0 down to 2.0 days)
event_weight = at_zero2nan(np.exp(-((days - 2.0) ** 2) / (2 * 2.0 ** 2)))


idio_ret = ret1 - ret1_spx
idio_vol = at_zero2nan(ts_std(idio_ret, 63))


# 2. Normalize returns inside the time-series window
pre_event_drift = ts_sum(idio_ret / idio_vol, 10)


# 3. Add a negative sign (-) to exploit the mean-reversion premium
persistence_signal = -cs_zscore(cs_indneut(cs_winsor(pre_event_drift, 0.02, True), industry))


alpha = event_weight * persistence_signal
```

</details>

---

<!-- alpha-tracker:uuid:377baf41174c4656a2e66c65d30df2ec -->
<!-- alpha-meta:{"uuid":"377baf41174c4656a2e66c65d30df2ec","simulatedOn":"October 3, 2026 at 13:09:32","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 584254

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.069 | 0.053 | 0.777 | 7.4 | 0.079 | 1.00x1.00 | 738x740 | 508 | 198 |

<details><summary>Code</summary>

```python
days = trading_days_until_next_earnings_announcement
event = ((days >= 1) & (days <= 9)).astype("float")
idio_ret = ret1 - ret1_spx
idio_vol = at_zero2nan(ts_std(idio_ret, 63))
pre_event_drift = ts_sum(ts_delay(idio_ret, 3), 10) / idio_vol
alpha = cs_scale(cs_indneut(cs_rank(std_dev_return_last_hour / at_zero2nan(ts_std(ret1, 20))), industry)) - event * cs_zscore(cs_indneut(cs_winsor(pre_event_drift, 0.02, True), industry))
```

</details>

---

<!-- alpha-tracker:uuid:9f4ad9c604a24de6a14e664f3028e027 -->
<!-- alpha-meta:{"uuid":"9f4ad9c604a24de6a14e664f3028e027","simulatedOn":"October 3, 2026 at 13:08:48","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 584228

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.082 | -0.111 | 0.611 | 177.7 | -0.105 | 0.79x0.79 | 579x551 | 181 | 73 |

<details><summary>Code</summary>

```python
days = trading_days_until_next_earnings_announcement
event_weight = at_zero2nan(np.exp(-((days - 5.0) ** 2) / (2 * 3.0 ** 2)))


idio_ret = ret1 - ret1_spx
idio_vol = at_zero2nan(ts_std(idio_ret, 63))


pre_event_drift = ts_sum(idio_ret, 10) / idio_vol
persistence_signal = cs_zscore(cs_indneut(cs_winsor(pre_event_drift, 0.02, True), industry))


alpha = event_weight * persistence_signal
```

</details>

---

<!-- alpha-tracker:uuid:8c436c160e8040c8b19cd2c053d44bde -->
<!-- alpha-meta:{"uuid":"8c436c160e8040c8b19cd2c053d44bde","simulatedOn":"October 3, 2026 at 13:05:47","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 584106

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.03 | 0.022 | 0.79 | 13.9 | 0.034 | 1.00x1.00 | 772x773 | 624 | 260 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(std_dev_return_last_hour / at_zero2nan(ts_std(ret1, 20))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:358ef3bb5c0248a8aea204ddcc647542 -->
<!-- alpha-meta:{"uuid":"358ef3bb5c0248a8aea204ddcc647542","simulatedOn":"October 3, 2026 at 13:04:53","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 584070

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.054 | -0.086 | 0.799 | 145.5 | -0.061 | 0.47x0.47 | 105x104 | 7 | 4 |

<details><summary>Code</summary>

```python
days = trading_days_until_next_earnings_announcement
event = ((days >= 1) & (days <= 9)).astype("float")
idio_ret = ret1 - ret1_spx
idio_vol = at_zero2nan(ts_std(idio_ret, 63))
pre_event_drift = ts_sum(ts_delay(idio_ret, 3), 10) / idio_vol
alpha = event * cs_zscore(cs_indneut(cs_winsor(pre_event_drift, 0.02, True), industry))
```

</details>

---

<!-- alpha-tracker:uuid:82ff21a0bbca4b7488360c651299add4 -->
<!-- alpha-meta:{"uuid":"82ff21a0bbca4b7488360c651299add4","simulatedOn":"October 3, 2026 at 13:03:28","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 584003

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.024 | -0.022 | 0.758 | 48.9 | -0.027 | 1.00x1.00 | 774x775 | 452 | 195 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(number_of_trades_last_hour / at_zero2nan(volume_last_hour)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:3c326032557e4bb4a490d946d6d52e1c -->
<!-- alpha-meta:{"uuid":"3c326032557e4bb4a490d946d6d52e1c","simulatedOn":"October 3, 2026 at 12:58:45","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 583822

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.104 | 0.093 | 1.372 | 10.9 | 0.089 | 0.86x0.86 | 712x709 | 166 | 64 |

<details><summary>Code</summary>

```python
def _rb(y, x, d):
    mx = ts_mean(x, d)
    my = ts_mean(y, d)
    return (ts_mean(x * y, d) - mx * my) / at_zero2nan(ts_mean(x * x, d) - mx * mx)


def ts_regression_resid(y, x, d):
    return (y - ts_mean(y, d)) - _rb(y, x, d) * (x - ts_mean(x, d))


price_residual = ts_regression_resid(close, ts_delay(close, 3), 5)
price_rev = -cs_zscore(cs_indneut(cs_winsor(price_residual, 0.02, True), industry))


intraday_residual = ts_regression_resid(return_last_hour, return_first_hour, 5)
intraday_rev = -cs_zscore(cs_indneut(cs_winsor(intraday_residual, 0.02, True), industry))


earnings_prox = cs_zscore(at_nan2zero((trading_days_until_next_earnings_announcement <= 9).astype('float')))
volume_shock = cs_zscore(cs_indneut(cs_rank(volume / at_zero2nan(ts_mean(volume, 20))), industry))


alpha = cs_scale(cs_indneut((price_rev + intraday_rev) * earnings_prox + 0.25 * intraday_rev * volume_shock, industry))
```

</details>

---

<!-- alpha-tracker:uuid:65e958576f2a4f4180229577f34ff425 -->
<!-- alpha-meta:{"uuid":"65e958576f2a4f4180229577f34ff425","simulatedOn":"October 3, 2026 at 12:50:57","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 583577

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.08 | 0.072 | 1.329 | 6.2 | 0.069 | 1.00x1.00 | 775x775 | 328 | 143 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(-at_nan2zero((close_price_last_hour - vwap_last_hour) / (vwap_last_hour + 1e-6))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:3e6a29f1af0040018c9c4cdbb8272a34 -->
<!-- alpha-meta:{"uuid":"3e6a29f1af0040018c9c4cdbb8272a34","simulatedOn":"October 3, 2026 at 12:49:29","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 583527

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.008 | -0.005 | 1.011 | 32.2 | -0.008 | 1.00x1.00 | 775x775 | 363 | 158 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(at_nan2zero(ts_norm(ret5, 5) / (trading_days_until_next_earnings_announcement + 1.0))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:80f2f61d023c4d9a859cd2cc80fab0c7 -->
<!-- alpha-meta:{"uuid":"80f2f61d023c4d9a859cd2cc80fab0c7","simulatedOn":"October 3, 2026 at 12:48:20","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 583487

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.03 | 0.017 | 0.126 | 9.2 | 0.085 | 1.00x1.00 | 745x746 | 952 | 465 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_indneut(cs_rank(ts_norm(at_nan2zero(ts_sum(ts_fill(cashdvd), 250) / (mktcap + 1.0)), 100)), industry))) + at_nan2zero(cs_zscore(cs_indneut(cs_rank(ts_norm(-at_nan2zero(ts_fill(treasury_stock_amount) / (mktcap + 1.0)), 100)), industry))) + at_nan2zero(cs_zscore(cs_indneut(cs_rank(ts_norm(-at_nan2zero((shsout - ts_delay(shsout, 63)) / (shsout + 1.0)), 100)), industry))) + at_nan2zero(cs_zscore(cs_indneut(cs_rank(ts_norm(ts_fill(quick_ratio), 100)), industry))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:a5ff084eaf3f447bbcc053e556525f95 -->
<!-- alpha-meta:{"uuid":"a5ff084eaf3f447bbcc053e556525f95","simulatedOn":"October 3, 2026 at 12:47:36","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 583459

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.011 | 0.006 | 0.068 | 20.3 | 0.044 | 1.00x1.00 | 628x629 | 669 | 284 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_indneut(cs_rank(ts_norm(ts_fill(return_on_assets), 100)), industry))) + at_nan2zero(cs_zscore(cs_indneut(cs_rank(ts_norm(ts_fill(sales_to_total_assets_ratio), 100)), industry))) + at_nan2zero(cs_zscore(cs_indneut(cs_rank(ts_norm(ts_fill(retained_earnings_to_total_liabilities_and_equity), 100)), industry))) + at_nan2zero(cs_zscore(cs_indneut(cs_rank(ts_norm(ts_fill(cash_flow_to_net_income_ratio), 100)), industry))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:4895e9275c3c41f58acae86fb0cf2dba -->
<!-- alpha-meta:{"uuid":"4895e9275c3c41f58acae86fb0cf2dba","simulatedOn":"October 3, 2026 at 12:46:18","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 583419

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.012 | 0.005 | 1.355 | 9.4 | 0.011 | 1.00x1.00 | 774x774 | 362 | 156 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(ts_norm(skew_return_last_hour, 5)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:fe75beeea2a24a709ff54cec19c0d235 -->
<!-- alpha-meta:{"uuid":"fe75beeea2a24a709ff54cec19c0d235","simulatedOn":"October 3, 2026 at 12:46:03","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 583411

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.039 | 0.026 | 1.164 | 16.1 | 0.036 | 1.00x1.00 | 774x775 | 392 | 165 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(at_nan2zero(volume_last_hour / (volume_first_hour + 1.0))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:539a5f0f5eb8485a96cffea9985460bb -->
<!-- alpha-meta:{"uuid":"539a5f0f5eb8485a96cffea9985460bb","simulatedOn":"October 3, 2026 at 12:45:09","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 583380

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.038 | 0.021 | 1.299 | 16.8 | 0.033 | 1.00x1.00 | 764x784 | 398 | 169 |

<details><summary>Code</summary>

```python
alpha = skew_volume_first_hour + skew_volume_last_hour
```

</details>

---

<!-- alpha-tracker:uuid:17ccc6f74db54620a8f4365656dd948d -->
<!-- alpha-meta:{"uuid":"17ccc6f74db54620a8f4365656dd948d","simulatedOn":"October 3, 2026 at 12:44:25","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 583356

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.028 | 0.018 | 1.267 | 21.8 | 0.025 | 1.00x1.00 | 762x786 | 411 | 177 |

<details><summary>Code</summary>

```python
alpha = skew_volume_first_hour
```

</details>

---

<!-- alpha-tracker:uuid:9ef08395ce534042a10efb84179e29bc -->
<!-- alpha-meta:{"uuid":"9ef08395ce534042a10efb84179e29bc","simulatedOn":"October 3, 2026 at 12:43:16","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 583325

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.018 | 0.008 | 1.345 | 12.2 | 0.015 | 1.00x1.00 | 751x798 | 385 | 163 |

<details><summary>Code</summary>

```python
alpha = skew_volume_last_hour
```

</details>

---

<!-- alpha-tracker:uuid:3b4c921a844447cb8dbb3dc0febc1fed -->
<!-- alpha-meta:{"uuid":"3b4c921a844447cb8dbb3dc0febc1fed","simulatedOn":"October 3, 2026 at 12:42:56","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 583312

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.01 | 0.004 | 1.275 | 11.3 | 0.009 | 1.00x1.00 | 774x774 | 410 | 175 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(skew_volume_last_hour), industry))
```

</details>

---

<!-- alpha-tracker:uuid:b7624350791445b099888cee10d8bdcf -->
<!-- alpha-meta:{"uuid":"b7624350791445b099888cee10d8bdcf","simulatedOn":"October 3, 2026 at 12:41:11","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 583141

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.096 | 0.048 | 1.407 | 7.2 | 0.081 | 1.00x1.00 | 774x775 | 310 | 133 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(skew_return_last_hour, 0.02, False))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:51850120f2504d90a3797433116a24ff -->
<!-- alpha-meta:{"uuid":"51850120f2504d90a3797433116a24ff","simulatedOn":"October 3, 2026 at 12:37:25","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 583085

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.014 | -0.011 | 0.286 | 21.5 | -0.027 | 1.00x1.00 | 772x774 | 1324 | 515 |

<details><summary>Code</summary>

```python
alpha = cs_indneut(-cs_rank(ts_mean(return_first_hour, 20) / at_zero2nan(ts_std(return_first_hour, 20)) - ts_mean(return_last_hour, 20) / at_zero2nan(ts_std(return_last_hour, 20))), industry)
```

</details>

---

<!-- alpha-tracker:uuid:84b739b2397045eeb1ef665ba7e3510d -->
<!-- alpha-meta:{"uuid":"84b739b2397045eeb1ef665ba7e3510d","simulatedOn":"October 3, 2026 at 12:36:36","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 583062

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.044 | 0.032 | 0.182 | 14.9 | 0.103 | 1.00x1.00 | 483x481 | 842 | 410 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(ts_zscore(at_nan2zero(ts_fill(cash_from_operations) / (mktcap + 1.0)), 60)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:280722ccc3b24012af64d70997eb1042 -->
<!-- alpha-meta:{"uuid":"280722ccc3b24012af64d70997eb1042","simulatedOn":"October 3, 2026 at 12:35:57","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 583045

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.09 | 0.045 | 1.4 | 7.3 | 0.076 | 1.00x1.00 | 774x775 | 311 | 134 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(skew_return_last_hour, 0.02, False))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:283402e03ea041c9ae41eccd696818d1 -->
<!-- alpha-meta:{"uuid":"283402e03ea041c9ae41eccd696818d1","simulatedOn":"October 3, 2026 at 12:35:47","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 583041

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.046 | 0.037 | 1.407 | 13.5 | 0.039 | 1.00x1.00 | 776x772 | 305 | 126 |

<details><summary>Code</summary>

```python
alpha = information_ratio_first_hour - information_ratio_last_hour
```

</details>

---

<!-- alpha-tracker:uuid:6b5d17f643fa4230b3a0485025b5cb7b -->
<!-- alpha-meta:{"uuid":"6b5d17f643fa4230b3a0485025b5cb7b","simulatedOn":"October 3, 2026 at 12:34:49","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 583020

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.047 | -0.062 | 1.408 | 106.8 | -0.039 | 1.00x1.00 | 773x776 | 269 | 116 |

<details><summary>Code</summary>

```python
alpha = return_last_hour - return_first_hour
```

</details>

---

<!-- alpha-tracker:uuid:744c94ccd677472d879c2b2b0f67491c -->
<!-- alpha-meta:{"uuid":"744c94ccd677472d879c2b2b0f67491c","simulatedOn":"October 3, 2026 at 12:32:12","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 582933

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.008 | 0.008 | 1.393 | 17.4 | 0.007 | 1.00x1.00 | 775x774 | 311 | 131 |

<details><summary>Code</summary>

```python
alpha = information_ratio_first_hour
```

</details>

---

<!-- alpha-tracker:uuid:7332c60c29444f2cb20957684aae1e59 -->
<!-- alpha-meta:{"uuid":"7332c60c29444f2cb20957684aae1e59","simulatedOn":"October 3, 2026 at 12:29:51","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 582859

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.058 | -0.044 | 1.401 | 71.4 | -0.049 | 1.00x1.00 | 773x776 | 293 | 122 |

<details><summary>Code</summary>

```python
alpha = information_ratio_last_hour
```

</details>

---

<!-- alpha-tracker:uuid:6fc50142f2ed4883af8c7d2b84c913ed -->
<!-- alpha-meta:{"uuid":"6fc50142f2ed4883af8c7d2b84c913ed","simulatedOn":"October 3, 2026 at 12:06:58","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 581999

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.093 | 0.043 | 1.322 | 4.4 | 0.081 | 1.00x1.00 | 775x775 | 356 | 153 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(skew_return_last_hour), industry))
```

</details>

---

<!-- alpha-tracker:uuid:71a395c3161f435088eedcea0d03c4a8 -->
<!-- alpha-meta:{"uuid":"71a395c3161f435088eedcea0d03c4a8","simulatedOn":"October 3, 2026 at 12:02:10","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 581985

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.098 | 0.054 | 0.311 | 9.5 | 0.175 | 1.00x1.00 | 506x488 | 330 | 140 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry))))) + at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),20),20)),industry))))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry)))) + -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),20))),industry)))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:53e9a26a9195448a9013e858ceefec02 -->
<!-- alpha-meta:{"uuid":"53e9a26a9195448a9013e858ceefec02","simulatedOn":"October 3, 2026 at 12:01:42","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 581977

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.046 | 0.023 | 1.342 | 5.9 | 0.04 | 1.00x1.00 | 774x774 | 371 | 159 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(skew_close_last_hour), industry))
```

</details>

---

<!-- alpha-tracker:uuid:e009c699d0db4a8bb1490fce0db16065 -->
<!-- alpha-meta:{"uuid":"e009c699d0db4a8bb1490fce0db16065","simulatedOn":"October 3, 2026 at 12:01:05","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 581961

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.088 | 0.04 | 1.316 | 4.4 | 0.077 | 1.00x1.00 | 774x774 | 357 | 154 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(skew_return_last_hour), industry))
```

</details>

---

<!-- alpha-tracker:uuid:4805930161074a27950dd370de1ef075 -->
<!-- alpha-meta:{"uuid":"4805930161074a27950dd370de1ef075","simulatedOn":"October 3, 2026 at 11:53:02","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 581744

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.015 | 0.008 | 0.235 | 14.9 | 0.031 | 1.00x1.00 | 776x774 | 732 | 327 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(ts_mean_exp(at_nan2zero((ts_norm(ret5, 20) / (trading_days_until_next_earnings_announcement + 1))), 20, 0.10)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:8827ad0381494170b13c6bc7ba2216bf -->
<!-- alpha-meta:{"uuid":"8827ad0381494170b13c6bc7ba2216bf","simulatedOn":"October 3, 2026 at 11:52:39","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 581726

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.028 | 0.018 | 0.03 | 13.3 | 0.163 | 1.00x1.00 | 767x770 | 657 | 415 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(at_nan2zero(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_norm(ts_fill(operating_income_growth), 90), 20, 0.10), 0.03, False))), industry))) + at_nan2zero(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_norm(ts_fill(pretax_margin), 90), 20, 0.10), 0.03, False))), industry))) + at_nan2zero(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_norm(ts_fill(other_assets_turnover_ratio), 90), 20, 0.10), 0.03, False))), industry))) + at_nan2zero(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_norm(ts_fill(cash_flow_to_interest_expense_ratio), 90), 20, 0.10), 0.03, False))), industry))))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:d190fea61940469c920f541d61fefc21 -->
<!-- alpha-meta:{"uuid":"d190fea61940469c920f541d61fefc21","simulatedOn":"October 3, 2026 at 11:51:22","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 581683

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.025 | 0.016 | 0.027 | 12.2 | 0.149 | 1.00x1.00 | 784x761 | 599 | 368 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(at_nan2zero(cs_scale(cs_indneut(cs_rank(ts_mean_exp(ts_norm(ts_fill(return_on_assets), 90), 20, 0.10)), industry))) + at_nan2zero(cs_scale(cs_indneut(cs_rank(ts_mean_exp(ts_norm(ts_fill(ebitda_margin), 90), 20, 0.10)), industry))) + at_nan2zero(cs_scale(cs_indneut(cs_rank(ts_mean_exp(ts_norm(ts_fill(sales_to_total_assets_ratio), 90), 20, 0.10)), industry))) + at_nan2zero(cs_scale(cs_indneut(cs_rank(ts_mean_exp(ts_norm(ts_fill(times_interest_earned_ratio), 90), 20, 0.10)), industry))))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:602ba433a83c465cac03b653757d6b58 -->
<!-- alpha-meta:{"uuid":"602ba433a83c465cac03b653757d6b58","simulatedOn":"October 3, 2026 at 11:50:01","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 581651

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.018 | 0.007 | 0.281 | 5.6 | 0.034 | 1.00x1.00 | 775x775 | 747 | 330 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(-ts_mean_exp(ts_norm(((close_price_last_hour - vwap_last_hour) / vwap_last_hour), 20), 20, 0.10)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:6d0c5ff9c07441938e7eafdb8912146d -->
<!-- alpha-meta:{"uuid":"6d0c5ff9c07441938e7eafdb8912146d","simulatedOn":"October 3, 2026 at 11:48:06","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 581599

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.002 | -0.002 | 0.2 | 33 | -0.006 | 1.00x1.00 | 774x775 | 1852 | 763 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(ts_mean_exp(ts_norm(volume, 50), 20, 0.10)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:1fecd07c2e1b43cc8b7f3e5ae89105a0 -->
<!-- alpha-meta:{"uuid":"1fecd07c2e1b43cc8b7f3e5ae89105a0","simulatedOn":"October 3, 2026 at 11:46:24","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 581549

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.01 | -0.006 | 0.277 | 20.8 | -0.019 | 1.00x1.00 | 761x787 | 372 | 157 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp(ts_norm(skew_return_first_hour, 60), 20, 0.10), 0.02, False))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:d23d3bf58ccf450db52e9b7fd14052dd -->
<!-- alpha-meta:{"uuid":"d23d3bf58ccf450db52e9b7fd14052dd","simulatedOn":"October 3, 2026 at 11:44:49","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 581509

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.002 | 0.001 | 0.302 | 9 | 0.003 | 1.00x1.00 | 774x774 | 714 | 313 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(cs_rank(ts_mean_exp(ts_norm(skew_return_last_hour, 60), 20, 0.10)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:37b4a1d3d7a740ed9bcbda885a46e304 -->
<!-- alpha-meta:{"uuid":"37b4a1d3d7a740ed9bcbda885a46e304","simulatedOn":"October 3, 2026 at 11:39:32","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 581371

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.018 | 0.018 | 0.7 | 17.6 | 0.021 | 1.00x1.00 | 783x762 | 537 | 250 |

<details><summary>Code</summary>

```python
amihud = ts_mean(ret1 * ret1, 5) / (at_zero2nan(ts_mean(close * volume, 5)) + 1e-6)
a = cs_zscore(at_signlog(amihud))
b = cs_zscore(ts_corr_binary(ret1, ret1_vix, 5))
c = cs_zscore(ts_corr_binary(ret1, ret1_gld, 5))
combined = at_zero2nan(at_nan2zero(a) - at_nan2zero(b) - at_nan2zero(c))
alpha = cs_scale(cs_indneut(combined, industry))
```

</details>

---

<!-- alpha-tracker:uuid:192ad5ddcb2143b89d745295dd209765 -->
<!-- alpha-meta:{"uuid":"192ad5ddcb2143b89d745295dd209765","simulatedOn":"October 3, 2026 at 11:38:15","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 581342

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.019 | 0.01 | 0.463 | 8 | 0.028 | 1.00x1.00 | 773x773 | 729 | 321 |

<details><summary>Code</summary>

```python
idio = ret1 - ret1_spx
mom = ts_sum(idio, 63) - ts_sum(idio, 21)
vol = ts_std(idio, 63)
micro = cs_zscore(ts_mean(return_last_hour - return_first_hour, 10))
signal = mom * at_nan2zero(micro) / (at_zero2nan(vol) + 1e-6)
alpha = cs_scale(cs_indneut(cs_rank(signal), industry))
```

</details>

---

<!-- alpha-tracker:uuid:9b797f16024a452c8ac4ce9593c91b48 -->
<!-- alpha-meta:{"uuid":"9b797f16024a452c8ac4ce9593c91b48","simulatedOn":"October 3, 2026 at 11:04:55","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 580473

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.014 | -0.02 | 0.296 | 60.4 | -0.026 | 0.86x0.86 | 524x507 | 531 | 182 |

<details><summary>Code</summary>

```python
overnight = open / at_zero2nan(ts_delay(close, 1)) - 1
intraday = close / at_zero2nan(open) - 1
spread = ts_mean(overnight - intraday, 21)
fund = ts_fill(return_on_equity) - ts_fill(roa_based_on_bottom_eps)
composite = at_nan2zero(cs_zscore(at_signlog(spread))) * at_nan2zero(cs_zscore(fund))
alpha = cs_scale(cs_indneut(at_zero2nan(composite), industry))
```

</details>

---

<!-- alpha-tracker:uuid:aeb41f6ef9b64222a4e7bf8675416979 -->
<!-- alpha-meta:{"uuid":"aeb41f6ef9b64222a4e7bf8675416979","simulatedOn":"October 3, 2026 at 11:04:02","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 580429

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.019 | 0.01 | 0.465 | 7.9 | 0.028 | 1.00x1.00 | 774x763 | 727 | 318 |

<details><summary>Code</summary>

```python
alpha = cs_rank((ts_sum(ret1 - ret1_spx, 63) - ts_sum(ret1 - ret1_spx, 21)) * cs_zscore(ts_mean(return_last_hour - return_first_hour, 10)) / at_zero2nan(ts_std(ret1 - ret1_spx, 63) + 1e-6))
```

</details>

---

<!-- alpha-tracker:uuid:d25fa9da75544447a09507ccfda98056 -->
<!-- alpha-meta:{"uuid":"d25fa9da75544447a09507ccfda98056","simulatedOn":"October 3, 2026 at 10:58:40","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 580243

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.007 | -0.009 | 0.241 | 27.9 | -0.015 | 1.00x1.00 | 774x773 | 1405 | 602 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_zscore(cs_rank(ts_mean(return_last_hour - return_first_hour, 20))) + cs_zscore(cs_rank((ts_sum(ret1 - ret1_spx, 126) - ts_sum(ret1 - ret1_spx, 21)) / at_zero2nan(ts_std(ret1, 63)))))
```

</details>

---

<!-- alpha-tracker:uuid:336a28bea47a468881384f5d04554724 -->
<!-- alpha-meta:{"uuid":"336a28bea47a468881384f5d04554724","simulatedOn":"October 3, 2026 at 10:57:26","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 580210

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.005 | 0.005 | 0.028 | 27.5 | 0.027 | 0.97x0.97 | 216x208 | 172 | 153 |

<details><summary>Code</summary>

```python
alpha = cs_rank(retained_earnings_to_total_liabilities_and_equity)
```

</details>

---

<!-- alpha-tracker:uuid:1a4405db9ac3443faca0bc9008f710e2 -->
<!-- alpha-meta:{"uuid":"1a4405db9ac3443faca0bc9008f710e2","simulatedOn":"October 3, 2026 at 10:56:29","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 580156

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.002 | 0.003 | 0.142 | 47.1 | 0.006 | 1.00x1.00 | 774x772 | 2105 | 943 |

<details><summary>Code</summary>

```python
alpha = cs_rank((ts_sum(ret1 - ret1_spx, 126) - ts_sum(ret1 - ret1_spx, 21)) / at_zero2nan(ts_std(ret1, 63)))
```

</details>

---

<!-- alpha-tracker:uuid:0aa0f29a288346d888c485d58fb4de3b -->
<!-- alpha-meta:{"uuid":"0aa0f29a288346d888c485d58fb4de3b","simulatedOn":"October 3, 2026 at 10:54:32","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 580098

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.012 | -0.013 | 0.28 | 32.6 | -0.023 | 1.00x1.00 | 774x775 | 1084 | 446 |

<details><summary>Code</summary>

```python
alpha = cs_rank(ts_mean(return_last_hour - return_first_hour, 20))
```

</details>

---

<!-- alpha-tracker:uuid:0bfb611ce0014a49ad3bfc60914f4c0e -->
<!-- alpha-meta:{"uuid":"0bfb611ce0014a49ad3bfc60914f4c0e","simulatedOn":"October 3, 2026 at 10:46:58","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 579934

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 | 0 | 0.413 | 30 | 0 | 0.97x0.97 | 771x778 | 214 | 87 |

<details><summary>Code</summary>

```python
regime = at_signlog(ts_mean(ret1_vix, 15))
alpha = cs_rank(mktcap) * regime
```

</details>

---

<!-- alpha-tracker:uuid:8ba4d43bbc1c4effbf9a1b19f7484fda -->
<!-- alpha-meta:{"uuid":"8ba4d43bbc1c4effbf9a1b19f7484fda","simulatedOn":"October 3, 2026 at 10:46:36","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 579924

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.017 | 0.028 | 0.613 | 23.8 | 0.021 | 1.00x1.00 | 772x777 | 242 | 107 |

<details><summary>Code</summary>

```python
regime = at_signlog(ts_mean(ret1_vix, 3))
alpha = cs_rank(mktcap) * regime
```

</details>

---

<!-- alpha-tracker:uuid:4ae03f35b6c0438b8ccb02fb1535ea18 -->
<!-- alpha-meta:{"uuid":"4ae03f35b6c0438b8ccb02fb1535ea18","simulatedOn":"October 3, 2026 at 10:45:56","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 579906

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.018 | 0.029 | 0.427 | 41.6 | 0.028 | 0.98x0.98 | 769x781 | 212 | 92 |

<details><summary>Code</summary>

```python
regime = at_signlog(ts_mean(ret1_vix, 10))
alpha = cs_rank(mktcap) * regime
```

</details>

---

<!-- alpha-tracker:uuid:12c65d361c21430dbdf90f036c726646 -->
<!-- alpha-meta:{"uuid":"12c65d361c21430dbdf90f036c726646","simulatedOn":"October 3, 2026 at 10:45:08","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 579881

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.02 | 0.033 | 0.523 | 20 | 0.027 | 0.99x0.99 | 772x778 | 241 | 104 |

<details><summary>Code</summary>

```python
regime = at_signlog(ts_mean(ret1_vix, 5))
alpha = cs_rank(mktcap) * regime
```

</details>

---

<!-- alpha-tracker:uuid:c7fcd8d6119a4f189f4c8418add80dae -->
<!-- alpha-meta:{"uuid":"c7fcd8d6119a4f189f4c8418add80dae","simulatedOn":"October 3, 2026 at 10:42:20","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 579805

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.009 | 0.011 | 0.247 | 25.5 | 0.017 | 0.62x0.62 | 435x491 | 8 | 115 |

<details><summary>Code</summary>

```python
pe_f = ts_fill(high_price_to_earnings_ratio)
bench = cs_harmonic_mean(pe_f)
rel = pe_f / at_zero2nan(bench)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(-rel)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:5f737eaf38bc44f2abf2cbf317534ef3 -->
<!-- alpha-meta:{"uuid":"5f737eaf38bc44f2abf2cbf317534ef3","simulatedOn":"October 3, 2026 at 10:39:52","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 579750

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.006 | -0.011 | 0.103 | 72.3 | -0.018 | 1.00x1.00 | 774x775 | 942 | 385 |

<details><summary>Code</summary>

```python
comp = ts_harmonic_mean(1 + ret1, 252) - 1
alpha = cs_scale(cs_indneut(cs_rank(comp), industry))
```

</details>

---

<!-- alpha-tracker:uuid:aea67af8d57a4fb881ac4373f1ecdddb -->
<!-- alpha-meta:{"uuid":"aea67af8d57a4fb881ac4373f1ecdddb","simulatedOn":"October 3, 2026 at 10:37:49","settings":{"delay":null,"lookback":"300","mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 579692

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.018 | 0.013 | 0.036 | 16.4 | 0.096 | 0.91x0.91 | 481x569 | 219 | 132 |

<details><summary>Code</summary>

```python
lookback = 300
qy = ts_fill(return_on_equity) / at_zero2nan(ts_fill(high_price_to_earnings_ratio))
alpha = cs_poslimit(cs_zscore(cs_winsor(qy, 0.02, False)), 0.05)
```

</details>

---

<!-- alpha-tracker:uuid:f3c54c3fa3cf473c9a089ade7b25093d -->
<!-- alpha-meta:{"uuid":"f3c54c3fa3cf473c9a089ade7b25093d","simulatedOn":"October 3, 2026 at 10:33:29","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 579570

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.025 | -0.016 | 0.032 | 26.6 | -0.138 | 1.00x1.00 | 435x443 | 421 | 319 |

<details><summary>Code</summary>

```python
alpha = cs_rank(ts_mean_exp(return_on_equity, 252, -1) - ts_mean(return_on_equity, 252))
```

</details>

---

<!-- alpha-tracker:uuid:661e58089af74f178a793b16ec0c3934 -->
<!-- alpha-meta:{"uuid":"661e58089af74f178a793b16ec0c3934","simulatedOn":"October 3, 2026 at 10:33:11","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 579554

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.023 | -0.058 | 0.47 | 110.2 | -0.034 | 1.00x1.00 | 343x347 | 337 | 139 |

<details><summary>Code</summary>

```python
alpha = cs_remove_middle(cs_rank(ret20), 0.55)
```

</details>

---

<!-- alpha-tracker:uuid:83c55b812d1a4cf4b321312e44665f3f -->
<!-- alpha-meta:{"uuid":"83c55b812d1a4cf4b321312e44665f3f","simulatedOn":"October 3, 2026 at 10:32:16","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 579517

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.028 | -0.02 | 0.035 | 29.5 | -0.148 | 1.00x1.00 | 434x439 | 451 | 308 |

<details><summary>Code</summary>

```python
alpha = cs_rank(ts_mean_exp(return_on_equity, 252, 0.1) - ts_mean(return_on_equity, 252))
```

</details>

---

<!-- alpha-tracker:uuid:89e0bddf523b41a3b845401137a30482 -->
<!-- alpha-meta:{"uuid":"89e0bddf523b41a3b845401137a30482","simulatedOn":"October 3, 2026 at 10:31:30","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 579487

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.006 | -0.012 | 0.103 | 72.3 | -0.018 | 1.00x1.00 | 769x780 | 939 | 385 |

<details><summary>Code</summary>

```python
alpha = cs_rank(ts_harmonic_mean(1 + ret1, 252) - 1)
```

</details>

---

<!-- alpha-tracker:uuid:7111f6ef0a974ac9b0e7635d751442dc -->
<!-- alpha-meta:{"uuid":"7111f6ef0a974ac9b0e7635d751442dc","simulatedOn":"October 3, 2026 at 10:30:58","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 579474

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.004 | 0.003 | 0.113 | 23.4 | 0.013 | 1.00x1.00 | 772x775 | 1312 | 568 |

<details><summary>Code</summary>

```python
alpha = -cs_rank(ts_skew(ret1, 63))
```

</details>

---

<!-- alpha-tracker:uuid:f3ed8a1e469b4b459476207cc49ca6b7 -->
<!-- alpha-meta:{"uuid":"f3ed8a1e469b4b459476207cc49ca6b7","simulatedOn":"October 3, 2026 at 10:30:13","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 579450

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.016 | 0.008 | 0.16 | 7.9 | 0.04 | 1.00x1.00 | 775x772 | 1406 | 478 |

<details><summary>Code</summary>

```python
alpha = -cs_rank(ts_corr_binary(return_first_hour, return_last_hour, 60))
```

</details>

---

<!-- alpha-tracker:uuid:16a76e8953604d5188a7610ebd31eb25 -->
<!-- alpha-meta:{"uuid":"16a76e8953604d5188a7610ebd31eb25","simulatedOn":"October 4, 2026 at 05:20:32","settings":{"delay":null,"lookback":"300","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 579437

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.004 | 0.004 | 0.051 | 21.7 | 0.019 | 0.90x0.90 | 390x369 | 314 | 204 |

<details><summary>Code</summary>

```python
lookback = 300
ratio = ts_fill(sales_to_total_assets_ratio)
raw = ts_norm(ratio, 252)
smoothed = ts_mean_exp(raw, 20, 0.1)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(smoothed)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:13b6d4e0a0d347f793ef0de642c8c031 -->
<!-- alpha-meta:{"uuid":"13b6d4e0a0d347f793ef0de642c8c031","simulatedOn":"October 3, 2026 at 10:29:34","settings":{"delay":null,"lookback":"300","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 579432

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.01 | -0.014 | 1.261 | 55.3 | -0.008 | 0.48x0.48 | 51x80 | 50 | 22 |

<details><summary>Code</summary>

```python
lookback = 300
liab_chg = ts_diff(ts_fill(total_liabilities), 252)
lag_assets = ts_delay(ts_fill(total_assets), 252)
expansion = liab_chg / at_zero2nan(lag_assets)
alpha = cs_scale(cs_indneut(cs_rank(-expansion), industry))
```

</details>

---

<!-- alpha-tracker:uuid:a9ee1196510c4e35b33b7d6586e6e48b -->
<!-- alpha-meta:{"uuid":"a9ee1196510c4e35b33b7d6586e6e48b","simulatedOn":"October 3, 2026 at 10:27:31","settings":{"delay":null,"lookback":"100","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 579397

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.023 | -0.019 | 0.318 | 39.7 | -0.041 | 1.00x1.00 | 774x775 | 1255 | 529 |

<details><summary>Code</summary>

```python
lookback = 100
rng = (high - low) / at_zero2nan(close)
ratio = ts_mean(rng, 60) / at_zero2nan(ts_mean(rng, 10))
alpha = cs_scale(cs_indneut(cs_rank(ratio), industry))
```

</details>

---

<!-- alpha-tracker:uuid:3aff6cc097f1496e874e4f944992d378 -->
<!-- alpha-meta:{"uuid":"3aff6cc097f1496e874e4f944992d378","simulatedOn":"October 3, 2026 at 10:23:59","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 579341

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.007 | -0.007 | 1.993 | 24.7 | -0.005 | 0.58x0.58 | 117x119 | 19 | 7 |

<details><summary>Code</summary>

```python
alpha = -cs_rank(ts_diff(total_liabilities, 21) / at_zero2nan(ts_delay(total_assets, 21)))
```

</details>

---

<!-- alpha-tracker:uuid:751e0158cd3b4c22a482adcd396b10ac -->
<!-- alpha-meta:{"uuid":"751e0158cd3b4c22a482adcd396b10ac","simulatedOn":"October 4, 2026 at 05:20:23","settings":{"delay":null,"lookback":"300","mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 579293

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.004 | 0.004 | 0.051 | 21.7 | 0.019 | 0.90x0.90 | 390x369 | 314 | 204 |

<details><summary>Code</summary>

```python
lookback = 300
ratio = ts_fill(sales_to_total_assets_ratio)
raw = ts_norm(ratio, 252)
smoothed = ts_mean_exp(raw, 20, 0.1)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(smoothed)), industry))
```

</details>

---

<!-- alpha-tracker:uuid:3f0e3c04789f46e5860ae664dec38dbc -->
<!-- alpha-meta:{"uuid":"3f0e3c04789f46e5860ae664dec38dbc","simulatedOn":"October 3, 2026 at 10:20:59","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 579290

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.034 | 0.075 | 0.444 | 50.1 | 0.052 | 0.99x0.99 | 772x774 | 726 | 292 |

<details><summary>Code</summary>

```python
alpha = cs_zscore(-ret10) * cs_rank(ts_std(ret1, 21))
```

</details>

---

<!-- alpha-tracker:uuid:ec6c583f261f4b32af89d7a7f466ef05 -->
<!-- alpha-meta:{"uuid":"ec6c583f261f4b32af89d7a7f466ef05","simulatedOn":"October 3, 2026 at 10:17:40","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 579227

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.041 | 0.089 | 0.635 | 48.4 | 0.052 | 0.99x0.99 | 774x772 | 528 | 223 |

<details><summary>Code</summary>

```python
alpha = cs_zscore(-ret5) * cs_rank(ts_std(ret1, 10))
```

</details>

---

<!-- alpha-tracker:uuid:d4b799c00a1f474a9bde2e6a0905c43a -->
<!-- alpha-meta:{"uuid":"d4b799c00a1f474a9bde2e6a0905c43a","simulatedOn":"October 3, 2026 at 10:16:16","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 579196

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.042 | 0.091 | 0.633 | 48.3 | 0.053 | 0.99x0.99 | 773x774 | 521 | 222 |

<details><summary>Code</summary>

```python
alpha = cs_zscore(-ret5) * cs_rank(ts_std(ret1, 126))
```

</details>

---

<!-- alpha-tracker:uuid:e92cd98c9e27488f93b0a008543eccb1 -->
<!-- alpha-meta:{"uuid":"e92cd98c9e27488f93b0a008543eccb1","simulatedOn":"October 3, 2026 at 10:15:36","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 579177

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.023 | -0.018 | 0.318 | 39.5 | -0.041 | 1.00x1.00 | 772x776 | 1252 | 529 |

<details><summary>Code</summary>

```python
alpha = cs_rank(ts_mean((high - low) / at_zero2nan(close), 60) / at_zero2nan(ts_mean((high - low) / at_zero2nan(close), 10)))
```

</details>

---

<!-- alpha-tracker:uuid:04dc0390ebba47a7988a15bb2823734a -->
<!-- alpha-meta:{"uuid":"04dc0390ebba47a7988a15bb2823734a","simulatedOn":"October 3, 2026 at 10:14:15","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 579136

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.034 | -0.032 | 0.284 | 54.8 | -0.063 | 1.00x1.00 | 770x780 | 1181 | 459 |

<details><summary>Code</summary>

```python
alpha = cs_rank(cs_zscore(ts_rank(ret20, 252)) + cs_zscore(ts_mean(volume, 20) / at_zero2nan(ts_mean(volume, 252))))
```

</details>

---

<!-- alpha-tracker:uuid:f234ebc18b904051b8bd2f1c6a88ba43 -->
<!-- alpha-meta:{"uuid":"f234ebc18b904051b8bd2f1c6a88ba43","simulatedOn":"October 3, 2026 at 10:13:47","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 579124

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.003 | -0.006 | 0.043 | 69.6 | -0.016 | 1.00x1.00 | 772x772 | 721 | 410 |

<details><summary>Code</summary>

```python
alpha = -cs_rank(ts_std(ts_std(ret1, 21), 126))
```

</details>

---

<!-- alpha-tracker:uuid:62cc7ba855414264985f2945957c19a7 -->
<!-- alpha-meta:{"uuid":"62cc7ba855414264985f2945957c19a7","simulatedOn":"October 3, 2026 at 10:03:56","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 578906

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.019 | 0.022 | 0.268 | 18.6 | 0.036 | 1.00x1.00 | 776x770 | 1089 | 459 |

<details><summary>Code</summary>

```python
alpha = cs_rank(ts_mean(open / at_zero2nan(ts_delay(close, 1)) - 1, 21) - ts_mean(close / at_zero2nan(open) - 1, 21))
```

</details>

---

<!-- alpha-tracker:uuid:cc541f4a1e994004abad8564a02f03a2 -->
<!-- alpha-meta:{"uuid":"cc541f4a1e994004abad8564a02f03a2","simulatedOn":"October 3, 2026 at 10:03:32","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 578901

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.019 | 0.022 | 0.268 | 18.6 | 0.036 | 1.00x1.00 | 776x770 | 1089 | 459 |

<details><summary>Code</summary>

```python
alpha = cs_rank(ts_mean(open / at_zero2nan(ts_delay(close, 1)) - 1, 21) - ts_mean(close / at_zero2nan(open) - 1, 21))
```

</details>

---

<!-- alpha-tracker:uuid:8b1aebc7fa234a87b2bfbe584d795186 -->
<!-- alpha-meta:{"uuid":"8b1aebc7fa234a87b2bfbe584d795186","simulatedOn":"October 3, 2026 at 09:49:47","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 578377

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.044 | 0.058 | 0.041 | 41.8 | 0.218 | 0.86x0.86 | 121x125 | 130 | 84 |

<details><summary>Code</summary>

```python
alpha = cs_indneut(cs_zscore(cs_rank(return_on_equity)) + cs_zscore(cs_rank(cash_flow_to_total_liabilities)) - cs_zscore(cs_rank(net_debt_to_shareholders_equity)), industry)
```

</details>

---

<!-- alpha-tracker:uuid:7ff1edc7cfb945629203e59e103b16e1 -->
<!-- alpha-meta:{"uuid":"7ff1edc7cfb945629203e59e103b16e1","simulatedOn":"October 3, 2026 at 09:44:17","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 578306

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.085 | 0.063 | 1.247 | 13.1 | 0.076 | 1.00x1.00 | 772x774 | 382 | 163 |

<details><summary>Code</summary>

```python
alpha = alpha = cs_indneut(cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))), industry)
```

</details>

---

<!-- alpha-tracker:uuid:f489e5fdb4ac4384b788eb96d21635b4 -->
<!-- alpha-meta:{"uuid":"f489e5fdb4ac4384b788eb96d21635b4","simulatedOn":"October 3, 2026 at 09:34:29","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 578290

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.09 | 0.061 | 1.273 | 8.2 | 0.079 | 1.00x1.00 | 771x775 | 353 | 151 |

<details><summary>Code</summary>

```python
alpha = alpha = cs_indneut(cs_rank(volume / at_zero2nan(ts_mean(volume, 20))) - cs_rank(np.abs(ret1) / at_zero2nan(ts_std(ret1, 20))), industry)
```

</details>

---

<!-- alpha-tracker:uuid:74b21d48a80246d0b3fd2eb6a9760ff6 -->
<!-- alpha-meta:{"uuid":"74b21d48a80246d0b3fd2eb6a9760ff6","simulatedOn":"October 3, 2026 at 09:32:49","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 578259

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.042 | 0.064 | 0.601 | 33.5 | 0.054 | 1.00x1.00 | 777x772 | 606 | 268 |

<details><summary>Code</summary>

```python
alpha = cs_rank(-ts_mean((close - open) / at_zero2nan(open), 5))
```

</details>

---

<!-- alpha-tracker:uuid:be23dc68e3634dcfaa08418362eb79bd -->
<!-- alpha-meta:{"uuid":"be23dc68e3634dcfaa08418362eb79bd","simulatedOn":"October 3, 2026 at 00:53:46","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 568239

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.01 | 0.018 | 0.068 | 43.9 | 0.04 | 0.99x0.99 | 835x701 | 1794 | 725 |

<details><summary>Code</summary>

```python
alpha = -(ts_diff(open_price_first_hour, 3) + 2 * ts_harmonic_mean(close_price_first_hour, 5))
```

</details>

---

<!-- alpha-tracker:uuid:689e800bbd944a22aebe78f4252b56c3 -->
<!-- alpha-meta:{"uuid":"689e800bbd944a22aebe78f4252b56c3","simulatedOn":"October 3, 2026 at 00:50:51","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 568218

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.103 | 0.119 | 0.072 | 20 | 0.386 | 0.97x0.97 | 738x801 | 1574 | 532 |

<details><summary>Code</summary>

```python
alpha = -(ts_diff(open_price_first_hour, 3) + 2 * ts_harmonic_mean(close_price_first_hour, 5))
```

</details>

---

<!-- alpha-tracker:uuid:cd7a6a53ee5c4284adf8b7b119b2714d -->
<!-- alpha-meta:{"uuid":"cd7a6a53ee5c4284adf8b7b119b2714d","simulatedOn":"October 3, 2026 at 00:47:18","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 568127

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.103 | -0.119 | 0.072 | 194.2 | -0.386 | 0.97x0.97 | 801x738 | 1574 | 532 |

<details><summary>Code</summary>

```python
alpha = ts_diff(open_price_first_hour, 3) + 2*ts_harmonic_mean(close_price_first_hour, 5)
```

</details>

---

<!-- alpha-tracker:uuid:60c0307b7995429db61d5836f524795b -->
<!-- alpha-meta:{"uuid":"60c0307b7995429db61d5836f524795b","simulatedOn":"October 3, 2026 at 00:46:50","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 568106

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.102 | -0.118 | 0.07 | 192.1 | -0.386 | 0.97x0.97 | 802x737 | 1483 | 505 |

<details><summary>Code</summary>

```python
alpha = ts_diff(close_price_last_hour, 3) + 2*ts_harmonic_mean(close_price_first_hour, 5)
```

</details>

---

<!-- alpha-tracker:uuid:3bfa8456beed4620ad8e532f8b5947dd -->
<!-- alpha-meta:{"uuid":"3bfa8456beed4620ad8e532f8b5947dd","simulatedOn":"October 3, 2026 at 00:45:34","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 568063

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.001 | -0.001 | 1.87 | 21.3 | -0.001 | 0.91x0.91 | 767x766 | 203 | 75 |

<details><summary>Code</summary>

```python
alpha = ts_diff(close, 5)
```

</details>

---

<!-- alpha-tracker:uuid:578a8366914d43aeab4cdae6a174c625 -->
<!-- alpha-meta:{"uuid":"578a8366914d43aeab4cdae6a174c625","simulatedOn":"October 3, 2026 at 00:44:43","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 568037

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.003 | 0.003 | 1.869 | 24.4 | 0.002 | 0.91x0.91 | 768x766 | 202 | 74 |

<details><summary>Code</summary>

```python
alpha = ts_diff(close_price_last_hour, 5)
```

</details>

---

<!-- alpha-tracker:uuid:1c5a00969f9a4083a9f4a2829bc9934e -->
<!-- alpha-meta:{"uuid":"1c5a00969f9a4083a9f4a2829bc9934e","simulatedOn":"October 2, 2026 at 21:08:23","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 560719

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.071 | 0.04 | 0.328 | 11.8 | 0.125 | 1.00x1.00 | 484x461 | 266 | 108 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry))))) + at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),12),12)),industry))))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry)))) + -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),12))),industry)))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:397dca86939545079a97ee19183fd1c7 -->
<!-- alpha-meta:{"uuid":"397dca86939545079a97ee19183fd1c7","simulatedOn":"October 2, 2026 at 20:52:52","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 560703

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.103 | 0.057 | 0.331 | 8.7 | 0.18 | 1.00x1.00 | 509x484 | 308 | 127 |

<details><summary>Code</summary>

```python
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm((ts_norm(ts_norm(ts_mean(ts_norm(ts_norm(ts_fill(total_debt),15),100),35),100),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12)),industry))))) + at_nan2zero(cs_zscore((cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm((ts_fill(cash_flow_to_total_liabilities)-ts_fill(cash_and_investments_to_current_assets_pct)),12),12)),industry))))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm((ts_norm(ts_mean(ts_mean_exp(ts_sum((ts_fill(cash_ratio)+ts_fill(income_tax_expenses)),200),20,0.10),35),100)-ts_fill(cash_and_investments_to_current_assets_pct)),12),3),0.03,False))),industry)))) + -at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(at_signlog(ts_norm((ts_norm((ts_norm(ts_fill(earnings_yield),35)+ts_fill(current_assets_to_total_assets_ratio)),18)-ts_fill(total_debt)),12))),industry)))), industry))
```

</details>

---

<!-- alpha-tracker:uuid:d0386df99eec449ea22e2f12a0d6b730 -->
<!-- alpha-meta:{"uuid":"d0386df99eec449ea22e2f12a0d6b730","simulatedOn":"October 2, 2026 at 20:36:26","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 560207

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.094 | 0.049 | 1.424 | 8.3 | 0.078 | 1.00x1.00 | 774x775 | 283 | 120 |

<details><summary>Code</summary>

```python
alpha = skew_return_last_hour
```

</details>

---

<!-- alpha-tracker:uuid:85b00017ca404964b8ec30f70d9a620f -->
<!-- alpha-meta:{"uuid":"85b00017ca404964b8ec30f70d9a620f","simulatedOn":"October 2, 2026 at 20:33:41","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":null,"region":"us","universe":null}} -->
## Alpha 560120

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.089 | 0.046 | 1.417 | 8.6 | 0.074 | 1.00x1.00 | 774x775 | 284 | 121 |

<details><summary>Code</summary>

```python
alpha = skew_return_last_hour
```

</details>

---

<!-- alpha-tracker:uuid:6c9395006ca6400d8598f5ca4a837eeb -->
<!-- alpha-meta:{"uuid":"6c9395006ca6400d8598f5ca4a837eeb","simulatedOn":"October 8, 2026 at 12:04:54","settings":{"region":"us","universe":null,"neutralization":"subindustry","mode":"fast","lookback":null,"delay":null}} -->
## Alpha 747172

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.053 | 0.062 | 0.27 | 24.8 | 0.103 | 1.00x1.00 | 736x736 | 1242 | 505 |

<details><summary>Code</summary>

```python
r = close / at_zero2nan(ts_delay(close, 1)) - 1.0
basket_ret = r - cs_indneut(r, subindustry)
rel_ret = cs_indneut(r, subindustry)
comove = ts_corr_binary(r, basket_ret, 60)
spread_z = ts_zscore(ts_sum(rel_ret, 10), 120)
signal = -spread_z * (cs_rank(comove) - 1.0)
alpha = cs_scale(cs_indneut(ts_mean_exp(cs_rank(signal), 5, 0.40), subindustry))
```

</details>

---

<!-- alpha-tracker:uuid:b0dc42e6fe7048d9bc4619149f8c872b -->
<!-- alpha-meta:{"uuid":"b0dc42e6fe7048d9bc4619149f8c872b","simulatedOn":"October 8, 2026 at 11:54:25","settings":{"region":"us","universe":null,"neutralization":"industry","mode":"fast","lookback":null,"delay":null}} -->
## Alpha 746958

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.021 | 0.021 | 0.045 | 28.2 | 0.099 | 1.00x1.00 | 772x775 | 781 | 493 |

<details><summary>Code</summary>

```python
r = close / at_zero2nan(ts_delay(close, 1)) - 1.0
ind_ret = r - cs_indneut(r, industry)
beta_ind = ts_corr_binary(r, ind_ret, 60) * ts_std(r, 60) / at_zero2nan(ts_std(ind_ret, 60))
gap = beta_ind * ts_sum(ind_ret, 5) - ts_sum(r, 5)
gap_z = gap / at_zero2nan(ts_std(r, 60))
alpha = cs_scale(cs_indneut(ts_mean_exp(at_nan2zero(cs_zscore(cs_winsor(gap_z, 0.02, False))), 5, 0.40), industry))
```

</details>

---

<!-- alpha-tracker:uuid:e62dbbb6af87495ab7d3a4392a0aeff9 -->
<!-- alpha-meta:{"uuid":"e62dbbb6af87495ab7d3a4392a0aeff9","simulatedOn":"October 8, 2026 at 11:38:30","settings":{"region":"us","universe":null,"neutralization":"subindustry","mode":"fast","lookback":null,"delay":null}} -->
## Alpha 746560

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.055 | 0.037 | 0.63 | 8.3 | 0.069 | 1.00x1.00 | 772x764 | 778 | 328 |

<details><summary>Code</summary>

```python
own_ret5 = ts_sum(ret1, 5)
peer_mean_5d = own_ret5 - cs_indneut(own_ret5, subindustry)
lead_lag_gap = ts_delay(peer_mean_5d, 1) - own_ret5
lead_lag_smooth = ts_mean_exp(ts_norm(lead_lag_gap, 63), 10, 0.20)
alpha = cs_scale(cs_indneut(cs_rank(lead_lag_smooth), industry))
```

</details>

---

<!-- alpha-tracker:uuid:7d5a69d121a94b378edeacc279b38e4c -->
<!-- alpha-meta:{"uuid":"7d5a69d121a94b378edeacc279b38e4c","simulatedOn":"October 8, 2026 at 13:06:56","settings":{"delay":null,"lookback":null,"mode":"fast","neutralization":"subindustry","region":"us","universe":null}} -->
## Alpha 748550

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -0.016 | -0.014 | 0.508 | 41.3 | -0.022 | 1.00x1.00 | 738x738 | 875 | 369 |

<details><summary>Code</summary>

```python
gap = open / at_zero2nan(ts_delay(close, 1)) - 1.0
intraday = close / at_zero2nan(open) - 1.0
rel_gap = cs_indneut(gap, subindustry)
rel_intra = cs_indneut(intraday, subindustry)
signal = -ts_mean(rel_gap, 3) + 0.5 * ts_mean(rel_intra, 3)
signal_z = signal / at_zero2nan(ts_std(close / at_zero2nan(ts_delay(close, 1)) - 1.0, 60))
alpha = cs_scale(cs_indneut(ts_mean_exp(at_nan2zero(cs_zscore(cs_winsor(signal_z, 0.02, False))), 5, 0.40), subindustry))
```

</details>

---

<!-- alpha-tracker:uuid:c83640b81cb443e6818903f172b77ed0 -->
<!-- alpha-meta:{"uuid":"c83640b81cb443e6818903f172b77ed0","simulatedOn":"October 8, 2026 at 13:26:37","settings":{"delay":null,"lookback":"60","mode":"fast","neutralization":"subindustry","region":"us","universe":null}} -->
## Alpha 748739

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.092 | 0.095 | 0.868 | 17.9 | 0.099 | 1.00x1.00 | 733x733 | 499 | 209 |

<details><summary>Code</summary>

```python
lookback = 60
depth_imbalance = ((close - low) - (high - close)) / at_zero2nan(high - low)
spread_pct = (high - low) / at_zero2nan(close)
spread_resiliency = ts_diff(spread_pct, 5) / at_zero2nan(number_of_trades_last_hour + 1e-2)
resiliency_signal = depth_imbalance - spread_resiliency
raw = cs_scale(cs_indneut(cs_zscore(ts_mean_exp(resiliency_signal, 5, 0.30)), subindustry))
alpha = -raw
# resiliency_signal_rev = spread_resiliency - depth_imbalance
# alpha_rev2 = cs_scale(cs_indneut(cs_zscore(ts_mean_exp(resiliency_signal_rev, 5, 0.30)), subindustry))
```

</details>

---

