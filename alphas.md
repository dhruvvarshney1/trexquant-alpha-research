# Trexsim Alpha Database

A locally maintained database of Trexsim alpha experiments.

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

<!-- alpha-tracker:uuid:814bf284ff9141999aaed611fe97b899 -->
<!-- alpha-meta:{"uuid":"814bf284ff9141999aaed611fe97b899","simulatedOn":"October 6, 2026 at 13:20:54","settings":{"region":"us","universe":null,"neutralization":"industry","mode":"fast","lookback":"60","delay":null}} -->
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

<!-- alpha-tracker:uuid:33c4f4ae2e7e41ed989cb208e38ff8d2 -->
<!-- alpha-meta:{"uuid":"33c4f4ae2e7e41ed989cb208e38ff8d2","simulatedOn":"October 6, 2026 at 15:36:29","settings":{"region":"us","universe":null,"neutralization":"industry","mode":"fast","lookback":null,"delay":null}} -->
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

<!-- alpha-tracker:uuid:0d04406e8ee14a6fac2762269fcc7a6c -->
<!-- alpha-meta:{"uuid":"0d04406e8ee14a6fac2762269fcc7a6c","simulatedOn":"October 6, 2026 at 16:46:18","settings":{"region":"us","universe":null,"neutralization":"industry","mode":"fast","lookback":null,"delay":null}} -->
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

<!-- alpha-tracker:uuid:0afa6874a9364ac0b493787588d1d986 -->
<!-- alpha-meta:{"uuid":"0afa6874a9364ac0b493787588d1d986","simulatedOn":"October 6, 2026 at 16:35:48","settings":{"region":"us","universe":null,"neutralization":"industry","mode":"fast","lookback":null,"delay":null}} -->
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
<!-- alpha-meta:{"uuid":"207f388cc7c44d16b29fc97e635f575e","simulatedOn":"October 6, 2026 at 16:35:08","settings":{"region":"us","universe":null,"neutralization":"industry","mode":"fast","lookback":null,"delay":null}} -->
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

<!-- alpha-tracker:uuid:a3e09218e6b84974b10ef70838f68ef9 -->
<!-- alpha-meta:{"uuid":"a3e09218e6b84974b10ef70838f68ef9","simulatedOn":"October 6, 2026 at 16:36:24","settings":{"region":"us","universe":null,"neutralization":"industry","mode":"fast","lookback":null,"delay":null}} -->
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

<!-- alpha-tracker:uuid:12f6ddf0d5334cab8dc7b6aef84bf90e -->
<!-- alpha-meta:{"uuid":"12f6ddf0d5334cab8dc7b6aef84bf90e","simulatedOn":"October 7, 2026 at 10:55:37","settings":{"delay":null,"lookback":null,"mode":"slow","neutralization":"industry","region":"us","universe":null}} -->
## Alpha 718418

| IR | Ret | TVR | DD | IR/TVR | Book | Stocks | Liq | LiqN |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.042 | 0.037 | 0.056 | 13.3 | 0.177 | 1.00x1.00 | 818x731 | 863 | 495 |

<details><summary>Code</summary>

```python
# 1. Slow Fundamental Anchor 1: Earnings Yield
ey_signal = ts_norm(ts_fill(earnings_yield), 252)


# 2. Slow Fundamental Anchor 2: Working Capital Solvency
cash_ratio = ts_norm(ts_fill(cash_and_investments_to_current_assets_pct), 252)


# 3. Volatility-Dampened Intraday Microstructure Overlay
trade_asym = (volume_first_hour / at_zero2nan(number_of_trades_first_hour)) / \
             at_zero2nan(volume_last_hour / at_zero2nan(number_of_trades_last_hour))
vol_filter = ts_std(close / at_zero2nan(open) - 1, 20)
dampened_micro = ts_mean_exp(ts_norm(trade_asym, 20), 10, 0.20) / at_zero2nan(vol_filter)


# 4. Multi-Factor Stacked Composite
s_ey = at_nan2zero(cs_rank(ey_signal))
s_cash = at_nan2zero(cs_rank(cash_ratio))
s_micro = at_nan2zero(cs_rank(-dampened_micro))


combined = at_zero2nan(s_ey + 0.50 * s_cash + 0.35 * s_micro)
alpha = cs_scale(cs_indneut(combined, industry))
```

</details>

---

