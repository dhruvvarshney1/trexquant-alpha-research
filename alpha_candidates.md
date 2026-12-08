# Trexquant Alpha Forge — Candidate Batch

Generated: 2026-10-09 12:14  
Backend: templates-fallback

**Important:** These are hypotheses, not simulated results. IR > 0.07, correlation, turnover, and qualification must be verified in TrexSim.

## Candidate 1: Skip-Three Peer Reversal
**Family:** peer-stat-arb  
**Status:** needs-fix  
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

**Validation:** duplicate of a previously generated formula (local variable names ignored)

**Research comment:** Explain the economic mechanism, what each component measures, and why the long/short direction follows from the thesis. Add slow-mode metrics and correlation results after testing.

## Candidate 2: Volatility-Scaled Peer Dislocation
**Family:** peer-stat-arb  
**Status:** needs-fix  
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

**Validation:** duplicate of a previously generated formula (local variable names ignored)

**Research comment:** Explain the economic mechanism, what each component measures, and why the long/short direction follows from the thesis. Add slow-mode metrics and correlation results after testing.

## Candidate 3: Peer Shock Reversion with Volume State
**Family:** peer-stat-arb  
**Status:** needs-fix  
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

**Validation:** duplicate of a previously generated formula (local variable names ignored)

**Research comment:** Explain the economic mechanism, what each component measures, and why the long/short direction follows from the thesis. Add slow-mode metrics and correlation results after testing.
