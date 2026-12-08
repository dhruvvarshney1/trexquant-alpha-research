# Trexquant Alpha Forge — Candidate Batch

Generated: 2026-10-10 11:13  
Backend: templates

**Important:** These are hypotheses, not simulated results. IR > 0.07, correlation, turnover, and qualification must be verified in TrexSim.

## Candidate 1: Peer Spread and Cash-Flow Confirmation
**Family:** fundamental  
**Status:** generated; not simulated  
**Fields:** ret1, subindustry, cash_from_operations, mktcap

**Thesis:** Prefer peer-relative price laggards with stronger cash generation relative to market value.

**Novelty:** Fundamental confirmation selects which side of a relative-price spread to own.

```python
peer_move = cs_indneut(ts_sum(ret1, 10), subindustry)
peer_reversal = -ts_zscore(peer_move, 60)
cash_yield = ts_fill(cash_from_operations) / at_zero2nan(mktcap)
relative_cash_yield = cs_zscore(cs_indneut(cash_yield, subindustry))
signal = peer_reversal + 0.5 * relative_cash_yield
alpha = cs_scale(cs_indneut(cs_rank(cs_winsor(signal, 0.02, False)), subindustry))
```

**Failure mode:** Accounting data can be stale and cash flow can be lumpy.

**Validation:** Passed static syntax/allowlist checks; this is not simulation validation.

**Research comment:** Explain the economic mechanism, what each component measures, and why the long/short direction follows from the thesis. Add slow-mode metrics and correlation results after testing.

## Candidate 2: Cross-Horizon Peer Dislocation
**Family:** momentum-reversal  
**Status:** generated; not simulated  
**Fields:** ret1, subindustry

**Thesis:** Fade a sharp short-term peer-relative move when it is inconsistent with the broader medium-term peer trend.

**Novelty:** Defines dislocation as a horizon disagreement rather than just an extreme return.

```python
fast_peer = cs_indneut(ts_sum(ret1, 3), subindustry)
slow_peer = cs_indneut(ts_sum(ret1, 20), subindustry)
divergence = fast_peer - 0.25 * slow_peer
signal = -ts_zscore(divergence, 45)
alpha = cs_scale(cs_indneut(cs_rank(cs_winsor(signal, 0.02, False)), subindustry))
```

**Failure mode:** Short-term acceleration can be the beginning of a genuine trend transition.

**Validation:** Passed static syntax/allowlist checks; this is not simulation validation.

**Research comment:** Explain the economic mechanism, what each component measures, and why the long/short direction follows from the thesis. Add slow-mode metrics and correlation results after testing.

## Candidate 3: Market-Residual Shock Reversion
**Family:** residual  
**Status:** generated; not simulated  
**Fields:** ret1, ret1_spx, industry

**Thesis:** Fade multi-day stock moves after subtracting a simple market-return component, then compare within industry peers.

**Novelty:** Uses a rolling market sensitivity estimate rather than subtracting the benchmark one-for-one.

```python
market_variance = ts_std(ret1_spx, 60) ** 2
market_sensitivity = ts_corr_binary(ret1, ret1_spx, 60) * ts_std(ret1, 60) / at_zero2nan(ts_std(ret1_spx, 60))
residual_return = ret1 - market_sensitivity * ret1_spx
residual_shock = cs_indneut(ts_sum(residual_return, 5), industry)
signal = -ts_zscore(residual_shock, 60)
alpha = cs_scale(cs_indneut(cs_rank(cs_winsor(signal, 0.02, False)), industry))
```

**Failure mode:** The simplified sensitivity estimate is not a full rolling regression and can be noisy.

**Validation:** Passed static syntax/allowlist checks; this is not simulation validation.

**Research comment:** Explain the economic mechanism, what each component measures, and why the long/short direction follows from the thesis. Add slow-mode metrics and correlation results after testing.

## Candidate 4: VIX-State-Conditioned Peer Reversal
**Family:** volatility  
**Status:** generated; not simulated  
**Fields:** ret1, subindustry, ret1_vix

**Thesis:** Scale the peer-reversion signal according to whether the VIX has recently moved unusually, testing whether dislocations behave differently in stress.

**Novelty:** Conditions the same peer-spread mechanism on an observable market stress proxy.

```python
peer_shock = cs_indneut(ts_sum(ret1, 5), subindustry)
peer_reversal = -ts_zscore(peer_shock, 60)
vix_shock = ts_zscore(ts_sum(ret1_vix, 3), 60)
stress_weight = 1.0 / (1.0 + at_signlog(1.0 + at_zero2nan(abs(vix_shock))))
signal = peer_reversal * stress_weight
alpha = cs_scale(cs_indneut(cs_rank(cs_winsor(signal, 0.02, False)), subindustry))
```

**Failure mode:** VIX moves can coincide with fundamental repricing rather than temporary pressure.

**Validation:** Passed static syntax/allowlist checks; this is not simulation validation.

**Research comment:** Explain the economic mechanism, what each component measures, and why the long/short direction follows from the thesis. Add slow-mode metrics and correlation results after testing.

## Candidate 5: Volatility-Scaled Peer Dislocation
**Family:** peer-stat-arb  
**Status:** generated; not simulated  
**Fields:** ret1, subindustry

**Thesis:** Measure peer-relative cumulative returns in units of recent idiosyncratic return volatility and fade the largest deviations.

**Novelty:** The denominator reflects variability of peer-relative daily returns, not absolute stock volatility.

```python
daily_peer_return = cs_indneut(ret1, subindustry)
peer_cumulative = cs_indneut(ts_sum(ret1, 10), subindustry)
peer_volatility = ts_std(daily_peer_return, 30)
scaled_spread = peer_cumulative / at_zero2nan(peer_volatility)
signal = -ts_zscore(scaled_spread, 60)
alpha = cs_scale(cs_indneut(cs_rank(cs_winsor(signal, 0.02, False)), subindustry))
```

**Failure mode:** A single peer-relative daily-volatility estimate may be unstable during regime changes.

**Validation:** Passed static syntax/allowlist checks; this is not simulation validation.

**Research comment:** Explain the economic mechanism, what each component measures, and why the long/short direction follows from the thesis. Add slow-mode metrics and correlation results after testing.

## Candidate 6: Peer Shock Reversion with Volume State
**Family:** peer-stat-arb  
**Status:** generated; not simulated  
**Fields:** ret1, subindustry, volume

**Thesis:** Fade an unusually large five-day move relative to subindustry peers, with abnormal volume modulating conviction.

**Novelty:** Time-series normalization of the peer spread combined with relative volume state.

```python
peer_move = cs_indneut(ts_sum(ret1, 5), subindustry)
peer_shock = ts_zscore(peer_move, 60)
volume_ratio = volume / at_zero2nan(ts_mean(volume, 20))
liquidity_weight = 0.5 + cs_rank(volume_ratio)
signal = -peer_shock * liquidity_weight
alpha = cs_scale(cs_indneut(cs_rank(cs_winsor(signal, 0.02, False)), subindustry))
```

**Failure mode:** Volume can mark informed trading rather than temporary price pressure.

**Validation:** Passed static syntax/allowlist checks; this is not simulation validation.

**Research comment:** Explain the economic mechanism, what each component measures, and why the long/short direction follows from the thesis. Add slow-mode metrics and correlation results after testing.

## Candidate 7: Volume-Shock Reversal Asymmetry
**Family:** liquidity  
**Status:** generated; not simulated  
**Fields:** ret1, subindustry, volume

**Thesis:** A peer-relative decline paired with abnormal volume may signal temporary selling pressure, while a rally on abnormal volume is treated more cautiously.

**Novelty:** Separates negative and positive peer shocks instead of using a symmetric volume multiplier.

```python
peer_move = cs_indneut(ts_sum(ret1, 4), subindustry)
volume_ratio = volume / at_zero2nan(ts_mean(volume, 20))
volume_shock = ts_zscore(volume_ratio, 60)
negative_shock = np.where(peer_move < 0, -peer_move, 0.0)
positive_shock = np.where(peer_move > 0, -0.35 * peer_move, 0.0)
signal = (negative_shock + positive_shock) * (1.0 + cs_rank(volume_shock))
alpha = cs_scale(cs_indneut(cs_rank(cs_winsor(signal, 0.02, False)), subindustry))
```

**Failure mode:** Volume spikes can reflect permanent information; asymmetry may vary by market regime.

**Validation:** Passed static syntax/allowlist checks; this is not simulation validation.

**Research comment:** Explain the economic mechanism, what each component measures, and why the long/short direction follows from the thesis. Add slow-mode metrics and correlation results after testing.

## Candidate 8: Skip-Three Peer Reversal
**Family:** peer-stat-arb  
**Status:** generated; not simulated  
**Fields:** ret1, subindustry

**Thesis:** Fade peer-relative price pressure while excluding the latest three sessions, which may contain fresh information.

**Novelty:** Explicit skip-period design rather than contemporaneous short-window reversal.

```python
lagged_return = ts_sum(ts_delay(ret1, 3), 7)
peer_lagged = cs_indneut(lagged_return, subindustry)
peer_z = ts_zscore(peer_lagged, 60)
signal = -peer_z
alpha = cs_scale(cs_indneut(cs_rank(cs_winsor(signal, 0.02, False)), subindustry))
```

**Failure mode:** The skipped move may still be persistent information rather than temporary pressure.

**Validation:** Passed static syntax/allowlist checks; this is not simulation validation.

**Research comment:** Explain the economic mechanism, what each component measures, and why the long/short direction follows from the thesis. Add slow-mode metrics and correlation results after testing.

## Candidate 9: Intraday-Confirmed Peer Fade
**Family:** intraday  
**Status:** generated; not simulated  
**Fields:** ret1, subindustry, close_price_last_hour, vwap_last_hour

**Thesis:** Fade peer-relative multi-day weakness when the last-hour close is also below its VWAP, suggesting selling pressure persisted into the close.

**Novelty:** Combines cross-day peer divergence with an independent late-session execution signal.

```python
peer_shock = cs_indneut(ts_sum(ret1, 5), subindustry)
peer_reversal = -ts_zscore(peer_shock, 60)
close_vwap_gap = (close_price_last_hour - vwap_last_hour) / at_zero2nan(vwap_last_hour)
execution_fade = -cs_zscore(close_vwap_gap)
signal = peer_reversal * (0.5 + cs_rank(execution_fade))
alpha = cs_scale(cs_indneut(cs_rank(cs_winsor(signal, 0.02, False)), subindustry))
```

**Failure mode:** Late-day pressure may continue rather than revert, especially around news.

**Validation:** Passed static syntax/allowlist checks; this is not simulation validation.

**Research comment:** Explain the economic mechanism, what each component measures, and why the long/short direction follows from the thesis. Add slow-mode metrics and correlation results after testing.

## Candidate 10: Earnings-Window Peer Dislocation
**Family:** event  
**Status:** generated; not simulated  
**Fields:** ret1, subindustry, trading_days_until_next_earnings_announcement

**Thesis:** Reduce exposure to peer-reversion signals close to earnings, when price moves may incorporate new information.

**Novelty:** Uses event proximity as a risk filter instead of treating all peer dislocations equally.

```python
peer_shock = cs_indneut(ts_sum(ret1, 5), subindustry)
peer_reversal = -ts_zscore(peer_shock, 60)
days_to_event = trading_days_until_next_earnings_announcement
event_filter = np.where((days_to_event >= 1) & (days_to_event <= 3), 0.25, 1.0)
signal = peer_reversal * event_filter
alpha = cs_scale(cs_indneut(cs_rank(cs_winsor(signal, 0.02, False)), subindustry))
```

**Failure mode:** The countdown may not capture unanticipated announcements or all event risks.

**Validation:** Passed static syntax/allowlist checks; this is not simulation validation.

**Research comment:** Explain the economic mechanism, what each component measures, and why the long/short direction follows from the thesis. Add slow-mode metrics and correlation results after testing.
