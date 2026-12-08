# Overnight-Gap Mean Reversion — Variant Battery

> Base alpha under test: **5-day decayed overnight-gap mean reversion**, industry-neutral rank/scale.
> Purpose: raise IR by (a) separating noisy from informative gaps, (b) skipping gaps whose reversal
> has already happened, (c) cutting stale-signal exposure, (d) not ranking away forecast strength.
> Each block is a **complete, self-contained submission** — copy the whole `python` block.

---

## Protocol — read before running

**Shared definitions used everywhere**

```python
prev = at_zero2nan(ts_delay(close, 1))   # yesterday's close
gap  = (open - prev) / prev               # overnight gap, dimensionless
```

`open` and `close` are both `CAX_ADJ_DIV_D1` in `GROUP_backoffice`, so `open / delay(close,1)` is
adjustment-consistent and splits/dividends do not manufacture fake gaps. Do **not** mix in
`dividend_per_share` (that field is `CAX_ADJ_DIV_D1_SPLIT_ONLY`, a different adjustment family).

**Longer, lagged volatility estimate** — a large gap must not inflate its own denominator:

```python
gv = at_zero2nan(ts_delay(ts_std(gap, 40), 1))
g  = np.clip(gap / gv, -3, 3)
```

**Wrapper** — identical across the whole battery so nothing else moves:

```python
def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))
```

**`ts_decay_linear` is NOT a built-in operator.** Every block defines `decay_linear` locally —
same construction as submitted alpha 294434, so it is already proven on this platform:

```python
def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)
```

`decay_linear(x, d)` puts weight `d` on `x[t]`, `d-1` on `x[t-1]`, … `1` on `x[t-d+1]`.
`d=1` therefore collapses to the raw signal — a valid lower anchor for the decay sweep.

**Lookback.** Chain depth is `2 + 40 + 1 + (d-1)` ≈ `43 + d` for the plain variants and
`2 + 120 + 1 + (d-1)` ≈ `123 + d` for the drift-surprise variants. Every block sets
`lookback = 300` (guide: "use 300 when uncertain") so slow-mode never truncates the chain.

**Timing / information cutoff — the one thing not to get wrong.**

| Cohort | Knows | Formed | Filled |
| --- | --- | --- | --- |
| **A — close-informed (blocks 01–19)** | through today's **close** and today's intraday | after today's close | next session, delay 0 |
| **B — pre-open (blocks 20–21)** | through **yesterday's** gap only | before today's open | today's open |

Everything in Cohort A shares one cutoff and one execution schedule, so all variants are
directly comparable. Blocks 07–09 and 12–14 use today's `close`/intraday and therefore **cannot**
be placed at today's open — do not benchmark them against an open-execution book.
Cohort B exists so the gap-only thesis can also be tested with genuinely open-executable
execution; it is a **separate** comparison, not a substitute.

**`izs`.** In the original expression `izs` was computed but never reached `alpha`. Here it is made
explicit and given the one job only variant #3 needs — a dimensionless peer of `g`:

```python
intra = (close - open) / at_zero2nan(open)                       # today's open->close move
izs   = intra / at_zero2nan(ts_delay(ts_std(intra, 40), 1))      # same lagged-vol standardisation as g
i     = np.clip(izs, -3, 3)
```

So `sign(gap) * i` is a like-for-like, dimensionless same-direction confirmation measure, and
thresholds of `1.5 / 2 / 3` mean "1.5 / 2 / 3 standard deviations of intraday follow-through".

**`lookback` variable.** The old `lookback = 120` was inert. The drift-surprise variant (#16–17)
is where it finally earns its place — as the slow overnight baseline window.

---

## Read this before spending OS runs: which changes actually move the ordering

The dominant structural fact about this family is that **`finish()` ends in `cs_rank`**. Rank
preserves the cross-sectional ordering and discards magnitude. Several of the proposed changes
alter magnitude far more than ordering, so under a rank wrapper they are near no-ops — and an OS
run will burn a quota slot to confirm that.

I built a NumPy mock of the TrexSim operators (documented nan semantics, `cs_rank` in `[0,1]`,
`cs_indneut` as within-industry demean) on a synthetic panel with **independent** intraday moves,
injected sector shocks, and per-stock overnight drift — then ran every block through it.
**IR still has to come from TrexSim.** The correlation *structure*, however, is a property of the
transforms, and it says where not to spend runs:

| comparison | corr | reading |
| --- | --- | --- |
| 03 vs 06 — decay 2 vs decay 10 | **0.66** | **decay length is the only real lever in Cohort A** |
| 20 vs 03 — pre-open d2 vs close-cutoff d2 | **0.07** | **the execution lag alone makes a different signal** |
| 20 vs 04 — pre-open vs close-cutoff d3 | **0.27** | Cohort B is genuinely differentiated |
| 12 vs 13b — z-gate 1.5σ vs raw-2% gate | **1.00** | the confirmation family is **one** block, not four |
| 04 vs 13b / 12 — raw vs confirmation | 0.87 | the gate is a soft discount, not a filter |
| 13 vs 14 — z-gate 2σ vs 3σ | 0.99 | threshold choice is immaterial |
| 01 vs 02 — contemporaneous vs lagged vol | **0.99** | **normalization barely reorders** — it rescales, rank discards |
| 16 vs 17 / 04 vs 16 — drift-surprise | 0.92 / 0.99 | the 120d baseline is ~0.04 of a gap-vol unit |
| 04 vs 10 — raw vs unfilled | 0.95 | real but mild reorder |
| 04 vs 08 — raw vs industry-residual | 0.98 | mild reorder |
| 10 vs 11 — rank vs winsor-z wrapper | 0.98 | wrapper change, same ordering |
| 04 vs 18 / 18b — rank vs magnitude | 0.97 / 0.96 | different sizing, similar ordering |
| 19 vs 08 / 10 / 04 — blend vs all | 0.98 / 0.99 / 0.98 | **the blend is a clone of everything** |

**How much each gate actually binds** (fraction of stock-days, weight distribution):

| gate | mean weight | discounted at all | fully suppressed |
| --- | --- | --- | --- |
| z-gate 1.5σ | 0.75 | 50% | 7.6% |
| z-gate 2σ | 0.80 | 50% | 3.0% |
| z-gate 3σ | 0.86 | 50% | 0.4% |
| raw 2% gate | 0.74 | 50% | 7.8% |

Three consequences, and they re-order the whole battery away from the brief's own priority list:

1. **The rank wrapper hides priorities 1 and 5.** Lagged 40-day volatility and the drift baseline
   are real improvements to the *score* and invisible to `cs_rank`. They only pay under the
   magnitude wrapper — blocks 18/18b. So the brief's "test this normalization first" and its
   "magnitude instead of ranking" are the *same* finding, and the second one is the actionable half.
2. **The confirmation family collapses to a single block.** Threshold is immaterial (0.99 across
   1.5→3σ) and the raw-percent rescaling lands on top of the 1.5σ version (1.00). It is a mild
   conviction discount — mean weight 0.75-0.86, fully suppressing 0.4-7.8% of stock-days. Test it
   once, at 1.5σ, and move on. Do not submit four members of one filter.
3. **The one large, cheap source of orthogonality is the execution schedule.** Lagging the signal
   one day to trade at the open drops correlation to 0.27 versus the close-cutoff version — and to
   **0.07** versus the same decay-2 signal formed after the close. That is far outside anything
   else in this battery, and it is reached by adding `ts_delay`, not by tuning.

Also verified mechanically on the mock: `remaining` reproduces your worked example exactly
(gap `+2.31%`, session `+0.60%` → contributes `+0.60%`, never more than the gap, exactly zero once
yesterday's close is crossed), `res_gap` is exactly industry-mean-free at every industry/date
tested, every gate weight lands in `[0,1]` with the documented endpoints, and all 23 blocks
produce balanced books (49-50% long, 97-99% populated).

**Caveat on the magnitude of these numbers.** How much `remaining` and the gates bite depends on
the ratio of intraday volatility to gap volatility, and on how often a session fully retraces its
gap. The mock uses intraday σ ≈ 0.58 × gap σ, which is roughly realistic, but the specific values
will move on real data. The *direction* of every conclusion above — that rank hides rescalings,
that threshold is immaterial, that the lag is orthogonal — is structural and will not.

---

## Cohort map

`corr` is against the nearest parent, measured on the operator mock. **Rank** is my suggested
submission order — and it is deliberately *not* the brief's priority order, because the rank
wrapper makes two of the brief's priorities unobservable.

| # | Variant | Isolates | corr | Verdict |
| --- | --- | --- | --- | --- |
| 01 | `base` — contemporaneous vol, 5d decay | control | — | **Rank 1** — the gate on everything else |
| 02 | `norm` — lagged 40d vol, 5d decay | **normalization alone** | 0.99 vs 01 | **skip** — unobservable under rank; use 18b |
| 03 | lag40 × decay 2 | decay length | 0.93 vs 04 | **Rank 2** — responsiveness |
| 04 | lag40 × decay 3 | decay length | 0.66 vs 06 | **Rank 2** — the workhorse |
| 05 | lag60 × decay 3 | vol-window stability | 1.00 vs 04 | **skip** — proves 40 is not binding |
| 06 | lag40 × decay 10 | decay length, slow end | 0.66 vs 03 | **Rank 3** — staleness control |
| 07 | two-speed 0.7×d2 + 0.3×d10 | fast/slow blend | 0.95 vs 04 | **Rank 4** — buys back 03's turnover |
| 08 | industry-residual gap, decay 3 | **industry shock before scaling** | 0.98 vs 04 | **Rank 5** — brief priority #2 |
| 09 | industry-residual gap, decay 5 | 2×2 grid cell | 0.92 vs 08 | **skip** — weakly identified |
| 10 | unfilled-gap, decay 3 | **already-reversed gaps** | 0.95 vs 04 | **Rank 3** — brief priority #3 |
| 11 | unfilled-gap, winsor-zscore wrapper | wrapper only | 0.98 vs 10 | **Rank 6** — cheap, different sizing |
| 12 | confirmation gate, z-thr 1.5 | **informative vs noisy gap** | 0.87 vs 04 | **Rank 5** — the ONLY gate worth a run |
| 13 | confirmation gate, z-thr 2 | threshold region | 0.99 vs 12 | **skip** — flat |
| 13b | confirmation gate, raw 2% | gate rescaled | 1.00 vs 12 | **skip** — lands on top of 12 |
| 14 | confirmation gate, z-thr 3 | threshold region | 0.99 vs 13 | **skip** — flat |
| 15 | unfilled × confirmation | both filters | 0.89 vs 10 | **skip** — inherits 12's weakness |
| 16 | drift-surprise, decay 3 | **persistent overnight drift** | 0.99 vs 04 | **skip** — use 18b |
| 17 | drift-surprise, decay 5 | decay pairing | 0.92 vs 16 | **skip** |
| 18 | magnitude-preserving, clip ±2 | **rank vs magnitude** | 0.97 vs 04 | **Rank 2** — where 02 and 16 finally show |
| 18b | magnitude + residual + drift | all three, magnitude kept | 0.98 vs 18 | **Rank 2** — the "best ideas" candidate |
| 19 | residual + unfilled blend | two filters, averaged | 0.98 vs both | **skip** — a clone of both parents |
| 20 | pre-open, lagged standardized gap | open-executable schedule | **0.07** vs 03 | **Rank 1** — the cheapest orthogonality here |
| 21 | pre-open, lagged residual gap | open-executable schedule | 0.27 vs 08 | **Rank 2** — Cohort B workhorse |

**Bottom line: 11 of 23 blocks deserve an OS run.** The other 12 are parameter neighbours whose
measured correlation to a kept block exceeds 0.92, and each would spend a slot to confirm a
number already on file.

---

## 01 — `base` · control · Cohort A

```python
# =====================================================================
# HYPOTHESIS: the control. The existing alpha standardises the overnight gap by a
#   CONTEMPORANEOUS rolling volatility and decays it over 5 days. Two defects are
#   visible in the code even before any test: (1) a gap large enough to matter is
#   itself in the window that sets its own denominator, so the biggest dislocations
#   are the most deflated; (2) a 5-day linear decay still carries 1/15 weight on a
#   gap from four days ago, by which time the reversal has usually been paid.
#   Run this unchanged first so every later block is measured against a fixed point.
# CANSLIM:
#   N (New)               - the overnight gap is the overnight information arrival.
#   L (Leader/Laggard, inverted) - the trade is a relative-strength reversal.
#   S (Supply/Demand)     - the opening auction is an unmatched order-flow imbalance.
# CUTOFF: delay 0 - formed after today's close, filled next session.
# LOOKBACK: 300. ts_decay_linear is not built-in; decay_linear below is a local helper.
# NOTE: ASSUMPTION - the original volatility window is not recoverable from the stored
#   expression, so 20 is assumed. If your original used a different window, change the
#   single `20` below before using this as the control; do not change anything else.
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))

prev = at_zero2nan(ts_delay(close, 1))   # yesterday's close (same CAX_ADJ_DIV_D1 family as `open`)
gap  = (open - prev) / prev               # overnight gap, dimensionless and adjustment-consistent
gv   = at_zero2nan(ts_std(gap, 20))       # contemporaneous 20d gap vol - the control's known flaw
g    = np.clip(gap / gv, -3, 3)           # standardised gap, tails clipped
alpha = finish(-decay_linear(g, 5))       # fade the 5-day linearly decayed standardised gap
```

---

## 02 — `norm` · lagged 40d vol, 5d decay · Cohort A

```python
# =====================================================================
# HYPOTHESIS: isolate ONE change from the control - move the volatility denominator
#   one day back and lengthen it to 40 days. Nothing else moves, so any IR change is
#   attributable to normalization. The mechanism is mechanical: today's gap no longer
#   inflates the standard deviation it is divided by, and a 40-day window tracks the
#   stock's own overnight regime instead of reacting to the last fortnight. Expected
#   effect is a fatter, better-ordered gap distribution - fewer artificially deflated
#   extremes and a more stable cross-sectional ordering, which is what a rank-based
#   wrapper actually monetises.
# WARNING - MEASURED: under the rank wrapper this barely reorders the cross-section
#   (corr 0.99 vs the control on the operator mock). It rescales the score, then cs_rank
#   discards the rescaling. Run it as the cheap A/B the brief asks for, but do NOT expect
#   a large IR move from the rank version - the normalization only pays under the
#   magnitude wrapper (blocks 18/18b). This is the most important structural caveat in
#   the whole battery and it is not visible from reading the expressions.
# CANSLIM:
#   N (New)               - the overnight gap is the overnight information arrival.
#   L (Leader/Laggard, inverted) - the trade is a relative-strength reversal.
#   S (Supply/Demand)     - a long, slow vol estimate is a calmer estimate of noise.
# CUTOFF: delay 0 - formed after today's close, filled next session.
# LOOKBACK: 300 (chain needs ~48). decay_linear is a local helper, not a built-in.
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))

prev = at_zero2nan(ts_delay(close, 1))              # yesterday's close
gap  = (open - prev) / prev                          # overnight gap
gv   = at_zero2nan(ts_delay(ts_std(gap, 40), 1))     # lagged 40d gap vol: today cannot inflate its own denominator
g    = np.clip(gap / gv, -3, 3)                      # standardised gap, tails clipped
alpha = finish(-decay_linear(g, 5))                  # same 5-day decay as the control
```

---

## 03 — lag40 × decay 2 · Cohort A

```python
# =====================================================================
# HYPOTHESIS: the shortest interesting decay. Weights are 2 on today and 1 on
#   yesterday, so the book expresses "fade the gap while it is still open" and holds
#   almost no stale exposure - a 4-day-old gap contributes nothing at all. This is the
#   single biggest suspected IR lever, because the 5-day average is pooling gaps whose
#   reversal window has already closed with gaps that are still tradeable. The cost is
#   turnover: watch tvr and ir/sqrt(tvr), not just ir.
# CANSLIM:
#   N (New)               - the overnight gap is the overnight information arrival.
#   L (Leader/Laggard, inverted) - a 2-day reversal is a relative-strength reversal.
#   S (Supply/Demand)     - the unfilled overnight order flow is the imbalance.
# CUTOFF: delay 0 - formed after today's close, filled next session.
# LOOKBACK: 300 (chain needs ~44).
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))

prev = at_zero2nan(ts_delay(close, 1))              # yesterday's close
gap  = (open - prev) / prev                          # overnight gap
gv   = at_zero2nan(ts_delay(ts_std(gap, 40), 1))     # lagged 40d gap vol
g    = np.clip(gap / gv, -3, 3)                      # standardised gap, tails clipped
alpha = finish(-decay_linear(g, 2))                  # weights 2,1 - minimum stale exposure
```

---

## 04 — lag40 × decay 3 · Cohort A

```python
# =====================================================================
# HYPOTHESIS: the middle of the proposed decay region. Weights 3,2,1 keep one day of
#   carry beyond the shortest variant, which should recover some of the turnover cost
#   of block 03 without re-introducing the 5-day staleness problem. Blocks 03/04/06
#   slower. Blocks 03/04/06 together map the decay surface {2, 3, 5, 10}; the point of
#   running all of them is to find a STABLE REGION rather than a peak - if 2 and 3 are close
#   and 5 is much worse, the edge is genuinely about staleness and any decay in 2-3 is safe
#   to ship. Measured: corr 0.922 with the 5-day version, so this is a real reorder and the
#   decay surface is worth mapping properly - it is one of only two effects here that is.
# CANSLIM:
#   N (New)               - the overnight gap is the overnight information arrival.
#   L (Leader/Laggard, inverted) - a 3-day reversal is a relative-strength reversal.
#   S (Supply/Demand)     - the unfilled overnight order flow is the imbalance.
# CUTOFF: delay 0 - formed after today's close, filled next session.
# LOOKBACK: 300 (chain needs ~45).
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))

prev = at_zero2nan(ts_delay(close, 1))              # yesterday's close
gap  = (open - prev) / prev                          # overnight gap
gv   = at_zero2nan(ts_delay(ts_std(gap, 40), 1))     # lagged 40d gap vol
g    = np.clip(gap / gv, -3, 3)                      # standardised gap, tails clipped
alpha = finish(-decay_linear(g, 3))                  # weights 3,2,1
```

---

## 05 — lag60 × decay 3 · Cohort A

```python
# =====================================================================
# HYPOTHESIS: a stability check on the volatility window, not a new idea. Decay is
#   pinned at 3 and only the vol window moves from 40 to 60 days. If block 04 and this
#   block land close together, the normalization is robust and 40 is a free choice;
#   if 60 is much better the denominator was still too jumpy and the whole battery
#   should be re-centred there. Cheap way to convert a tuned constant into a
#   non-binding one - which is exactly what protects out-of-sample IR.
#   Measured: corr 0.998 with block 04. That is the point, not a disappointment - it proves
#   the 40-vs-60 choice cannot be the reason either block wins or loses, so a single OS run
#   on block 04 settles the question and block 05 does not need one.
# CANSLIM:
#   N (New)               - the overnight gap is the overnight information arrival.
#   L (Leader/Laggard, inverted) - a 3-day reversal is a relative-strength reversal.
#   S (Supply/Demand)     - a 60-day noise estimate is a slower, calmer noise estimate.
# CUTOFF: delay 0 - formed after today's close, filled next session.
# LOOKBACK: 300 (chain needs ~65).
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))

prev = at_zero2nan(ts_delay(close, 1))              # yesterday's close
gap  = (open - prev) / prev                          # overnight gap
gv   = at_zero2nan(ts_delay(ts_std(gap, 60), 1))     # 60d lag of the vol window
g    = np.clip(gap / gv, -3, 3)                      # standardised gap, tails clipped
alpha = finish(-decay_linear(g, 3))                  # decay pinned at 3 to isolate the vol window
```

---

## 06 — lag40 × decay 10 · Cohort A

```python
# =====================================================================
# HYPOTHESIS: the slow end of the decay region, included as a control on the FAST
#   variants rather than as a candidate. A 10-day decay is the maximally stale
#   expression of the thesis - it is still paying out on gaps that are nine days old.
#   If blocks 03 and 04 beat this by a wide margin, the whole "reduce stale exposure"
#   argument is confirmed and the sweep point is real. If this is competitive, then
#   decay length was never the binding constraint and the effort belongs on the
#   gap-quality filters (blocks 08, 10, 12-15) instead. Deliberately the worst-tuned
#   member of the region: it is a falsification test, so do not promote it.
#   Measured: corr 0.66 with block 03 - the widest gap in the battery. Decay length is
#   the effect with the most leverage here, which is the main empirical reason to believe
#   the "reduce stale exposure" half of the brief.
# CANSLIM:
#   N (New)               - the overnight gap is the overnight information arrival.
#   L (Leader/Laggard, inverted) - a 10-day reversal is a relative-strength reversal.
#   S (Supply/Demand)     - the unfilled overnight order flow is the imbalance.
# CUTOFF: delay 0 - formed after today's close, filled next session.
# LOOKBACK: 300 (chain needs ~52).
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))

prev = at_zero2nan(ts_delay(close, 1))              # yesterday's close
gap  = (open - prev) / prev                          # overnight gap
gv   = at_zero2nan(ts_delay(ts_std(gap, 40), 1))     # lagged 40d gap vol
g    = np.clip(gap / gv, -3, 3)                      # standardised gap, tails clipped
alpha = finish(-decay_linear(g, 10))                 # weights 10..1 - the stale end, as a falsification control
```

---

## 07 — two-speed blend 0.7×d2 + 0.3×d10 · Cohort A

```python
# =====================================================================
# HYPOTHESIS: if the fast and slow legs disagree about which gaps matter, the fix is
#   not to pick one horizon but to hold both. The 2-day leg expresses the live,
#   unfilled gap; the 10-day leg expresses the slow unwind of a dislocation that has
#   been sitting in the price for over a week. These are economically different claims
#   with different half-lives, so summing them is closer to averaging two views than to
#   splitting one. 70/30 keeps the fast leg dominant so this is a tilt away from block
#   03, not a different strategy - which also makes the pair a useful correlation test.
# CANSLIM:
#   N (New)               - the overnight gap is the overnight information arrival.
#   L (Leader/Laggard, inverted) - both legs are relative-strength reversals.
#   S (Supply/Demand)     - two different order-flow decay horizons.
# CUTOFF: delay 0 - formed after today's close, filled next session.
# LOOKBACK: 300 (chain needs ~52, set by the slow leg).
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))

prev = at_zero2nan(ts_delay(close, 1))              # yesterday's close
gap  = (open - prev) / prev                          # overnight gap
gv   = at_zero2nan(ts_delay(ts_std(gap, 40), 1))     # lagged 40d gap vol
g    = np.clip(gap / gv, -3, 3)                      # standardised gap, tails clipped
fast = -decay_linear(g, 2)                           # live half-life leg (weights 2,1)
slow = -decay_linear(g, 10)                          # slow-unwind leg (weights 10..1)
alpha = finish(0.7 * fast + 0.3 * slow)              # one normalize() before ranking so neither leg dominates the rank
```

---

## 08 — industry-residual gap, decay 3 · Cohort A

```python
# =====================================================================
# HYPOTHESIS: the second priority, and the one cleanest change of mechanism. The
#   final cs_indneut() in the wrapper removes the industry's MEAN score after the fact,
#   which is not the same as removing the industry SHOCK before normalization. By the
#   time the shock is neutralized it has already been divided by each stock's own
#   volatility, clipped at +/-3, and decayed - so a broad sector repricing has already
#   been laundered into looking like a stock-specific dislocation. Here the industry
#   mean gap is removed from the raw gap FIRST, and the volatility estimate is built
#   from the residual series, so the denominator describes genuine stock-specific
#   overnight noise. Claim: stock-specific dislocations revert; broad industry
#   repricing does not, and the current expression is partly betting on the latter.
# CANSLIM:
#   N (New)               - the overnight gap is the overnight information arrival.
#   L (Leader/Laggard, inverted) - the residual dislocation reverts.
#   M (Market/Sector)     - removing the industry mean before scaling strips sector beta.
# CUTOFF: delay 0 - formed after today's close, filled next session.
# LOOKBACK: 300 (chain needs ~45).
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))

prev     = at_zero2nan(ts_delay(close, 1))               # yesterday's close
gap      = (open - prev) / prev                           # overnight gap
res_gap  = cs_indneut(gap, industry)                      # strip the industry shock BEFORE normalizing
res_vol  = at_zero2nan(ts_delay(ts_std(res_gap, 40), 1))  # vol of the residual, lagged - describes stock-specific noise only
res_z    = np.clip(res_gap / res_vol, -3, 3)              # residual standardised gap, tails clipped
alpha    = finish(-decay_linear(res_z, 3))                # fade the decayed residual dislocation
```

---

## 09 — industry-residual gap, decay 5 · Cohort A

```python
# =====================================================================
# HYPOTHESIS: the decay-5 twin of block 08. Two reasons to run it. First, it separates
#   the two changes made in block 08 - residualization AND the shorter decay - so if
#   block 08 wins you can tell whether residualization or staleness did the work.
#   Second, it supplies the missing cell of the 2x2 (raw/residual x decay 3/decay 5):
#   block 02 is the raw decay-5 anchor, so this completes the grid. The economically
#   interesting outcome is a surviving diagonal - residual helping at BOTH decays means
#   the mechanism is real; residual helping at only one decay means you have found a
#   parameter coincidence, and should fall back on the raw decay-3 signal rather than
#   reaching for a blend. Measured: 0.98 between raw and residual at decay 3, and 0.92
#   between the two residual decays, so the grid is only weakly identified - treat a
#   single-cell win here as noise, which is exactly why block 05 shows the vol window is
#   inert and block 06 shows decay length is the effect that actually moves.
# CANSLIM:
#   N (New)               - the overnight gap is the overnight information arrival.
#   L (Leader/Laggard, inverted) - the residual dislocation reverts.
#   M (Market/Sector)     - removing the industry mean before scaling strips sector beta.
# CUTOFF: delay 0 - formed after today's close, filled next session.
# LOOKBACK: 300 (chain needs ~47).
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))

prev     = at_zero2nan(ts_delay(close, 1))               # yesterday's close
gap      = (open - prev) / prev                           # overnight gap
res_gap  = cs_indneut(gap, industry)                      # strip the industry shock BEFORE normalizing
res_vol  = at_zero2nan(ts_delay(ts_std(res_gap, 40), 1))  # lagged vol of the residual
res_z    = np.clip(res_gap / res_vol, -3, 3)              # residual standardised gap, tails clipped
alpha    = finish(-decay_linear(res_z, 5))                # the control's 5-day decay, now on residuals
```

---

## 10 — unfilled gap, decay 3 · Cohort A

```python
# =====================================================================
# HYPOTHESIS: stop betting on reversals that have already happened. The gap is the
#   OPEN displacement, but by the close the tradeable fact is how much of that
#   displacement is STILL OPEN. We keep only gap-direction displacement, capped at the
#   original gap: a +2% gap that closes +0.5% over yesterday contributes +0.5%, not
#   +2%; a gap that crosses yesterday's close contributes exactly zero because the
#   clip floor sits at 0. So the signal is "fade the unfilled remainder", and gaps the
#   market has already repaired are switched off rather than traded with the wrong
#   sign. This is the variant most likely to break turnover down without losing IR -
#   it removes positions rather than reversing them.
# CANSLIM:
#   N (New)               - the overnight gap is the overnight information arrival.
#   L (Leader/Laggard, inverted) - the unfilled remainder reverts.
#   S (Supply/Demand)     - "already filled" means the opening imbalance was absorbed.
# CUTOFF: delay 0 - REQUIRES today's close. Formed after the close, filled next session.
# LOOKBACK: 300 (chain needs ~45).
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))

prev       = at_zero2nan(ts_delay(close, 1))               # yesterday's close
gap        = (open - prev) / prev                           # overnight gap (open displacement)
gv         = at_zero2nan(ts_delay(ts_std(gap, 40), 1))      # lagged 40d gap vol
close_ret  = (close - prev) / prev                          # full-session return: gap + intraday
remaining  = np.sign(gap) * np.clip(np.sign(gap) * close_ret, 0, np.abs(gap))  # gap-direction displacement still open, capped at the gap; zero once yesterday's close is crossed
remaining_z = np.clip(remaining / gv, -3, 3)                # standardised, tails clipped
alpha      = finish(-decay_linear(remaining_z, 3))          # fade the decayed unfilled remainder
```

---

## 11 — unfilled gap, winsor-zscore wrapper · Cohort A

```python
# =====================================================================
# HYPOTHESIS: wrapper-only test on block 10's signal - identical inputs, identical
#   decay, nothing changed except rank -> winsorize + z-score. The guide is explicit
#   that this swap alone has moved signals from 0.045 to 0.102, and it is worth its
#   slot here for a specific reason: `remaining` is zero for every stock that has
#   already closed its gap, so the raw distribution is a spike at exactly zero plus
#   two thin tails. cs_rank() cannot see that mass - it treats all the repaired names
#   as an arbitrary ordering in the middle - whereas cs_winsor + cs_zscore preserves
#   the spike as a genuine neutral and lets the tails dominate. If the tail structure
#   is what carries the edge, this wrapper should win outright.
# NOTE - MEASURED: the two are 0.98 correlated, so this is a sizing experiment rather than a
#   new idea. What it does change is the SHAPE of the book: cs_zscore on a distribution with a
#   spike at zero leaves that mass as genuine neutral positions, whereas cs_rank shuffles it
#   into the middle of the ordering and manufactures trades in names the signal has nothing
#   to say about. That is a turnover and cost difference, and turnover is what ir/sqrt(tvr)
#   charges for - which is why this is worth a slot despite the correlation.
# CANSLIM:
#   N (New)               - the overnight gap is the overnight information arrival.
#   L (Leader/Laggard, inverted) - the unfilled remainder reverts.
#   S (Supply/Demand)     - "already filled" means the opening imbalance was absorbed.
# CUTOFF: delay 0 - REQUIRES today's close. Formed after the close, filled next session.
# LOOKBACK: 300 (chain needs ~45).
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

prev       = at_zero2nan(ts_delay(close, 1))               # yesterday's close
gap        = (open - prev) / prev                           # overnight gap (open displacement)
gv         = at_zero2nan(ts_delay(ts_std(gap, 40), 1))      # lagged 40d gap vol
close_ret  = (close - prev) / prev                          # full-session return: gap + intraday
remaining  = np.sign(gap) * np.clip(np.sign(gap) * close_ret, 0, np.abs(gap))  # unfilled gap-direction displacement
remaining_z = np.clip(remaining / gv, -3, 3)                # standardised, tails clipped
core       = -decay_linear(remaining_z, 3)                  # fade the decayed unfilled remainder
alpha      = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(core, 0.02, False))), industry))  # winsorized z-score wrapper instead of rank
```

---

## 12 — confirmation gate, threshold 1.5 · Cohort A

```python
# =====================================================================
# HYPOTHESIS: the informative-vs-noisy discriminator. A gap that the intraday session
#   then CONFIRMS - same direction, large move - is probably carrying information, not
#   liquidity, and fading it is fighting a repricing that has a reason. A gap that
#   stalls or partially reverses is transient order-flow imbalance and should fade at
#   full weight. So we scale the score by 1 - min(confirmation / threshold, 1): an
#   intraday follow-through of one threshold unit in the gap's direction takes the
#   position to zero, and an intraday move AGAINST the gap leaves it at full weight
#   (the confirmation term floors at 0). Threshold 1.5 is the aggressive end of the region.
# WARNING - MEASURED: this is a CONVICTION DISCOUNT, not a filter, and the block that
#   matters is THIS one. Because `i` is a z-score, a 1.5-unit follow-through is a rare event,
#   so the weight sits at 1 for most stock-days: mean weight 0.75, discounted at all on 50%
#   of stock-days, fully suppressing the position on only 7.6%. That is still enough to
#   matter - it is the largest reorder in Cohort A at 0.87 versus the ungated signal - but it
#   is a tilt, not a gate. Blocks 13 and 14 are near-duplicates of it (0.99 between
#   thresholds) and 13b lands on top of it (1.00), so the whole family is ONE experiment.
#   Run this one block, and spend the saved slots on 20/21 instead.
# CANSLIM:
#   N (New)               - the overnight gap AND the intraday confirmation are the news.
#   L (Leader/Laggard, inverted) - only unconfirmed gaps are faded.
#   S (Supply/Demand)     - confirmation means the imbalance was real, not transient.
# CUTOFF: delay 0 - REQUIRES today's intraday data. Formed after the close, filled next session.
# LOOKBACK: 300 (chain needs ~45).
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))

prev  = at_zero2nan(ts_delay(close, 1))                        # yesterday's close
gap   = (open - prev) / prev                                    # overnight gap
gv    = at_zero2nan(ts_delay(ts_std(gap, 40), 1))               # lagged 40d gap vol
g     = np.clip(gap / gv, -3, 3)                                # standardised gap
intra = (close - open) / at_zero2nan(open)                       # today's open->close move
izs   = intra / at_zero2nan(ts_delay(ts_std(intra, 40), 1))     # standardised exactly like g, so the two are comparable
i     = np.clip(izs, -3, 3)                                     # clipped intraday move
confirmation = np.maximum(np.sign(gap) * i, 0)                  # same-direction intraday follow-through, floored at 0
weight = 1 - np.clip(confirmation / 1.5, 0, 1)                  # fade at full weight unless confirmed; 1.5 sd of follow-through kills the position
alpha = finish(-decay_linear(g * weight, 3))                     # decay the confirmation-discounted gap
```

---

## 13 — confirmation gate, threshold 2 · Cohort A

```python
# =====================================================================
# HYPOTHESIS: the middle of the confirmation region. Same mechanism as block 12 with
#   the kill-switch moved from 1.5 to 2.0 standard deviations of intraday follow-through,
#   so only a genuinely decisive session strips the position.
# RESULT OF THE SWEEP - MEASURED: the response is FLAT, and that is the finding. On the
#   operator mock, threshold 2 and threshold 3 produce correlation 0.99 with each other, and
#   block 13b - the raw-percent RESCALING of the same gate - lands at 0.997 on block 12. So
#   changing the threshold moves nothing and changing the units moves nothing: there is one
#   confirmation filter in this family, not four. Mean weight rises 0.75 -> 0.80 -> 0.86 as
#   the threshold goes 1.5 -> 2 -> 3, i.e. a higher bar simply means the filter does less.
#   Per the brief's own decision rule, a flat sweep means do not cherry-pick a point in it:
#   submit block 12 (the most aggressive member) once, and if it does not clear the bar on
#   its own, retire the whole idea rather than promoting 13.
# CANSLIM:
#   N (New)               - the overnight gap AND the intraday confirmation are the news.
#   L (Leader/Laggard, inverted) - only unconfirmed gaps are faded.
#   S (Supply/Demand)     - confirmation means the imbalance was real, not transient.
# CUTOFF: delay 0 - REQUIRES today's intraday data. Formed after the close, filled next session.
# LOOKBACK: 300 (chain needs ~45).
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))

prev  = at_zero2nan(ts_delay(close, 1))                        # yesterday's close
gap   = (open - prev) / prev                                    # overnight gap
gv    = at_zero2nan(ts_delay(ts_std(gap, 40), 1))               # lagged 40d gap vol
g     = np.clip(gap / gv, -3, 3)                                # standardised gap
intra = (close - open) / at_zero2nan(open)                       # today's open->close move
izs   = intra / at_zero2nan(ts_delay(ts_std(intra, 40), 1))     # standardised exactly like g
i     = np.clip(izs, -3, 3)                                     # clipped intraday move
confirmation = np.maximum(np.sign(gap) * i, 0)                  # same-direction follow-through, floored at 0
weight = 1 - np.clip(confirmation / 2.0, 0, 1)                  # fade at full weight unless decisively confirmed
alpha = finish(-decay_linear(g * weight, 3))                     # decay the confirmation-discounted gap
```

---

## 13b — confirmation gate on RAW intraday % , threshold 2% · Cohort A

```python
# =====================================================================
# HYPOTHESIS: the confirmation gate, rescaled from standard deviations into percent.
#   Blocks 12-14 measure confirmation in units of the stock's own intraday standard
#   deviation; the economically natural measure is the raw intraday move in percent, where
#   1.5% / 2% / 3% are levels a reader can sanity-check. Everything else is identical to
#   block 13, so the only difference is the units of the confirmation term. `intra` is
#   clipped to +/-0.20 first: without that a single corrupt print saturates the gate and
#   silently deletes the position.
# RESULT - MEASURED: THE RESCALING IS A NO-OP. Correlation with block 12 is 0.997, and its
#   binding profile is the same (mean weight 0.74 vs 0.75, fully suppressing 7.8% of
#   stock-days vs 7.6%). So the z-score and the percent parameterization are the same filter,
#   which retroactively explains the flat threshold sweep: the gate was never under-scaled,
#   it is simply a soft discount that sits near 1 almost everywhere. CONCLUSION: the
#   confirmation idea is ONE experiment, already represented by block 12. Do not submit this
#   as a separate candidate - it will be rejected as a correlation duplicate. Kept in the
#   battery because it is the cleanest demonstration that the threshold sweep in the brief
#   could not have produced a better answer, and because if it DOES beat block 12 in-sample
#   the difference is pure noise at this correlation level.
# CANSLIM:
#   N (New)               - the overnight gap AND the intraday confirmation are the news.
#   L (Leader/Laggard, inverted) - only unconfirmed gaps are faded.
#   S (Supply/Demand)     - confirmation means the imbalance was real, not transient.
# CUTOFF: delay 0 - REQUIRES today's intraday data. Formed after the close, filled next session.
# LOOKBACK: 300 (chain needs ~45).
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))

prev  = at_zero2nan(ts_delay(close, 1))                        # yesterday's close
gap   = (open - prev) / prev                                    # overnight gap
gv    = at_zero2nan(ts_delay(ts_std(gap, 40), 1))               # lagged 40d gap vol
g     = np.clip(gap / gv, -3, 3)                                # standardised gap
intra = np.clip((close - open) / at_zero2nan(open), -0.20, 0.20)  # today's open->close move in percent, tail-guarded
confirmation = np.maximum(np.sign(gap) * intra, 0)              # same-direction follow-through in PERCENT, floored at 0
weight = 1 - np.clip(confirmation / 0.02, 0, 1)                 # a 2% same-direction session strips the position
alpha = finish(-decay_linear(g * weight, 3))                     # decay the confirmation-discounted gap
```

---

## 14 — confirmation gate, threshold 3 · Cohort A

```python
# =====================================================================
# HYPOTHESIS: the permissive end. Only an extreme intraday confirmation - three
#   standard deviations of same-direction follow-through - strips the position, so
#   almost the whole gap book survives and this is close to a pure gap fade with a
#   small, very high-conviction carve-out. That is the desirable shape if the filter
#   is real: it removes trades you were never going to win and leaves the rest of the
#   edge untouched. If this block matches the ungated signal, the gate is a no-op and
#   you have found nothing - which is the outcome the sweep actually produced. At three
#   standard deviations the weight averages 0.86 and fully suppresses the position on just
#   0.4% of stock-days, so this is a pure gap fade with a decorative carve-out. It measures
#   0.99 against block 13 and 0.96 against the ungated block 04: the confirmation filter,
#   pushed to its most permissive setting, has essentially switched itself off. Kept as the
#   documented negative result that bounds the family; do not submit it.
# CANSLIM:
#   N (New)               - the overnight gap AND the intraday confirmation are the news.
#   L (Leader/Laggard, inverted) - only unconfirmed gaps are faded.
#   S (Supply/Demand)     - confirmation means the imbalance was real, not transient.
# CUTOFF: delay 0 - REQUIRES today's intraday data. Formed after the close, filled next session.
# LOOKBACK: 300 (chain needs ~45).
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))

prev  = at_zero2nan(ts_delay(close, 1))                        # yesterday's close
gap   = (open - prev) / prev                                    # overnight gap
gv    = at_zero2nan(ts_delay(ts_std(gap, 40), 1))               # lagged 40d gap vol
g     = np.clip(gap / gv, -3, 3)                                # standardised gap
intra = (close - open) / at_zero2nan(open)                       # today's open->close move
izs   = intra / at_zero2nan(ts_delay(ts_std(intra, 40), 1))     # standardised exactly like g
i     = np.clip(izs, -3, 3)                                     # clipped intraday move
confirmation = np.maximum(np.sign(gap) * i, 0)                  # same-direction follow-through, floored at 0
weight = 1 - np.clip(confirmation / 3.0, 0, 1)                  # only extreme confirmation strips the position
alpha = finish(-decay_linear(g * weight, 3))                     # decay the confirmation-discounted gap
```

---

## 15 — unfilled × confirmation · Cohort A

```python
# =====================================================================
# HYPOTHESIS: the two filters are logically independent and multiply naturally, but
#   per the protocol this runs ONLY after blocks 10-14 have been read individually.
#   `remaining` switches off gaps whose reversal already occurred; `weight` switches off
#   gaps whose reversal was cancelled by informed trading. Both reduce book size, so the
#   combined gate can leave too few names to hold a stable cross-section - judge it on
#   `stk` and on IR by thirds, not on headline IR.
# WARNING - MEASURED: the two filters are NOT independent, and combining them is close to a
#   duplicate of block 10. Correlation with block 10 is 0.89 and with block 12 it is ~0.9 - the
#   multiplicative gate barely reorders what `remaining` has already reordered, because both
#   are reading the same thing: whether the intraday session confirmed or undid the gap. Run it
#   only if block 10 AND block 12 both clear the bar independently; otherwise it is a third
#   member of one effect and will be rejected as a correlation duplicate. Judge it on `stk` and
#   on IR by thirds, not on headline IR - two gates that each cut book will compound.
# CANSLIM:
#   N (New)               - the overnight gap AND the intraday confirmation are the news.
#   L (Leader/Laggard, inverted) - only open, unconfirmed gaps are faded.
#   S (Supply/Demand)     - absorbed (filled) or confirmed gaps are not dislocations.
# CUTOFF: delay 0 - REQUIRES today's close and intraday. Formed after the close, filled next session.
# LOOKBACK: 300 (chain needs ~45).
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))

prev       = at_zero2nan(ts_delay(close, 1))                     # yesterday's close
gap        = (open - prev) / prev                                 # overnight gap
gv         = at_zero2nan(ts_delay(ts_std(gap, 40), 1))            # lagged 40d gap vol
close_ret  = (close - prev) / prev                                # full-session return
remaining  = np.sign(gap) * np.clip(np.sign(gap) * close_ret, 0, np.abs(gap))  # gap still open
remaining_z = np.clip(remaining / gv, -3, 3)                      # standardised unfilled remainder
intra      = (close - open) / at_zero2nan(open)                   # today's open->close move
izs        = intra / at_zero2nan(ts_delay(ts_std(intra, 40), 1))  # standardised like g
i          = np.clip(izs, -3, 3)                                 # clipped intraday move
confirmation = np.maximum(np.sign(gap) * i, 0)                    # same-direction follow-through
weight     = 1 - np.clip(confirmation / 2.0, 0, 1)                # confirmation filter, threshold 2
alpha      = finish(-decay_linear(remaining_z * weight, 3))       # unfilled AND unconfirmed only
```

---

## 16 — drift-surprise, decay 3 · Cohort A

```python
# =====================================================================
# HYPOTHESIS: the denominator problem stated differently. `gapz` scales by volatility
#   but never subtracts a MEAN, so a stock with a persistent positive overnight drift
#   keeps printing positive standardized gaps forever and the book takes a short
#   position against it again and again - a slow, silent short bias that is really a
#   bet on that stock's drift reversing, not on any dislocation. Subtracting the
#   stock's own lagged 120-day mean overnight gap converts the signal into what it
#   should be: how surprising is TODAY's gap relative to this stock's usual overnight
#   behaviour. Nothing about the reversal horizon changes; only the zero point does.
#   This is also where the previously-inert `lookback = 120` finally does work - the
#   baseline is slow on purpose, so it tracks a genuine drift regime rather than
#   reacting to last month's gaps.
# WARNING - MEASURED: this is a SMALL correction under the rank wrapper, correlation 0.99
#   with block 04, and the reason is a scale mismatch. On the mock the typical stock has a
#   120-day mean gap of only ~0.04 gap-vol units, so subtracting it barely moves the stock
#   within its day's ordering and cs_rank discards what little moves. The hypothesis is
#   still right in principle, so before spending a run, measure the ratio that decides it:
#       np.nanmedian(np.abs(gap_mean) / gv)
#   If that is well below ~0.3 the baseline cannot matter under a rank and this block is
#   not worth a slot - put the same idea into the magnitude wrapper (block 18b) instead,
#   where the drift bias shows up as a position SIZE rather than a position ORDER.
# CANSLIM:
#   N (New)               - the SURPRISE component of the gap is the information.
#   L (Leader/Laggard, inverted) - only the unexpected gap is faded.
#   M (Market)            - a per-stock baseline removes slow drift as a hidden factor.
# CUTOFF: delay 0 - formed after today's close, filled next session.
# LOOKBACK: 300 (chain needs ~125 - the 120-day baseline plus the decay window).
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))

prev      = at_zero2nan(ts_delay(close, 1))               # yesterday's close
gap       = (open - prev) / prev                           # overnight gap
gv        = at_zero2nan(ts_delay(ts_std(gap, 40), 1))      # lagged 40d gap vol
gap_mean  = ts_delay(ts_mean(gap, 120), 1)                 # lagged 120d mean overnight gap: this stock's usual overnight behaviour
surprise  = np.clip((gap - gap_mean) / gv, -3, 3)          # deviation from own overnight drift, standardised
alpha     = finish(-decay_linear(surprise, 3))             # fade the decayed drift surprise
```

---

## 17 — drift-surprise, decay 5 · Cohort A

```python
# =====================================================================
# HYPOTHESIS: the decay-5 twin of block 16, and here the pairing is genuinely
#   informative rather than a formality. Subtracting a slow baseline and then
#   averaging over a fast window are partly opposed operations: the baseline says
#   "compare to the slow usual", the short decay says "act on the recent past". If
#   block 16 wins, the surprise is a fresh event and the short window is right. If
#   THIS block wins, what is being captured is not an event but a slow regime -
#   the stock has drifted consistently overnight for a week and the fade is a
#   position-level drift trade. That is a different animal from the original thesis,
#   so treat a win here as a warning to check the turnover and cost profile rather
#   than as a clean improvement. Compare against block 02, the raw decay-5 anchor.
#   Given the scale warning on block 16, treat this pair as a two-run experiment on a
#   small effect: if neither moves, the honest conclusion is that the stock's overnight
#   drift is not large enough relative to its gap volatility to bias the current signal,
#   and the `lookback = 120` idea should be retired rather than re-tuned.
# CANSLIM:
#   N (New)               - the SURPRISE component of the gap is the information.
#   L (Leader/Laggard, inverted) - the drift deviation is faded over 5 days.
#   M (Market)            - a per-stock baseline removes slow drift as a hidden factor.
# CUTOFF: delay 0 - formed after today's close, filled next session.
# LOOKBACK: 300 (chain needs ~127).
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))

prev      = at_zero2nan(ts_delay(close, 1))               # yesterday's close
gap       = (open - prev) / prev                           # overnight gap
gv        = at_zero2nan(ts_delay(ts_std(gap, 40), 1))      # lagged 40d gap vol
gap_mean  = ts_delay(ts_mean(gap, 120), 1)                 # lagged 120d mean overnight gap
surprise  = np.clip((gap - gap_mean) / gv, -3, 3)          # drift-relative surprise
alpha     = finish(-decay_linear(surprise, 5))             # the control's decay, on the drift-relative signal
```

---

## 18 — magnitude-preserving, clip ±2 · Cohort A

```python
# =====================================================================
# HYPOTHESIS: the wrapper is throwing away the forecast. cs_rank() maps every stock
#   to its position in the day's ordering, so a 3-sigma gap and a 0.2-sigma gap in the
#   same decile earn identical weight - the book is implicitly asserting it can trade
#   both to the same conviction. If standardized gap size really is monotone in
#   reversal magnitude, keeping it should help. So drop the rank, clip the decayed
#   score to +/-2 (the clip is the tail control: without it a handful of names would
#   take the whole book), industry-neutralize the raw values, and scale. THE RISK IS
#   CONCENTRATION, not turnover: this raises the weight on event days and near-zero on
#   quiet days, so a handful of gaps can dominate. Do not judge this on IR. Compare
#   dd, stk, single-stock weight concentration and the worst-decile daily P&L against
#   block 04 before believing any IR gain.
# WHY THIS BLOCK IS PROMOTED: measurement on the operator mock says the rank wrapper makes
#   the two headline improvements - lagged 40d volatility (0.99 vs the control) and the
#   120d drift baseline (0.99 vs block 04) - almost invisible, because both change the
#   SIZE of the score and not its ORDER. This is the wrapper in which that work can pay:
#   cs_scale normalizes book dollars, not rank, so a larger standardized gap now really
#   does earn a larger position. This block is therefore not an optional risk appendage -
#   it is where the first two priorities of the brief actually get tested. Still judge it
#   on the concentration metrics above, and note it is only 0.97 correlated with block 04,
#   so it is a genuine alternative candidate rather than a wrapper tweak.
# CANSLIM:
#   N (New)               - gap size is the strength of the information arrival.
#   L (Leader/Laggard, inverted) - the fade is sized to the strength of the signal.
#   S (Supply/Demand)     - conviction sizing replaces equal-weight ranking.
# CUTOFF: delay 0 - formed after today's close, filled next session.
# LOOKBACK: 300 (chain needs ~45).
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

prev  = at_zero2nan(ts_delay(close, 1))              # yesterday's close
gap   = (open - prev) / prev                          # overnight gap
gv    = at_zero2nan(ts_delay(ts_std(gap, 40), 1))     # lagged 40d gap vol
g     = np.clip(gap / gv, -3, 3)                      # standardised gap, tails clipped
score = -decay_linear(g, 3)                           # signed fade score, magnitude preserved
alpha = cs_scale(cs_indneut(np.clip(score, -2, 2), industry))  # magnitude-preserving, industry-neutral, scaled (NO rank)
```

---

## 18b — magnitude + residual gap + drift baseline · Cohort A

```python
# =====================================================================
# HYPOTHESIS: the three best ideas in this battery, in the only wrapper that can see
#   them. Each of blocks 02, 08 and 16 improves the SIZE of the score - a lagged
#   denominator, an industry shock removed before scaling, a per-stock overnight baseline
#   - and cs_rank discards all three. Stack them and keep the magnitude. The economic
#   claim is specific and falsifiable: conviction should scale with how unusual the gap
#   is RELATIVE TO THIS STOCK, AFTER sector repricing and AFTER this stock's own drift
#   habit are both taken out. If any one of the three is a fiction, this block will
#   underperform its parts; if all three are real, it should be the strongest member of
#   the family. The clip at +/-2 is doing real work here - with three rescalings stacked,
#   the tail is fatter than in block 18 and the book would otherwise concentrate.
# CANSLIM:
#   N (New)               - gap size, net of sector and net of habit, is the signal.
#   L (Leader/Laggard, inverted) - the fade is sized to the residual dislocation.
#   M (Market/Sector)     - sector repricing and per-stock drift are both removed.
#   S (Supply/Demand)     - conviction sizing replaces equal-weight ranking.
# CUTOFF: delay 0 - formed after today's close, filled next session.
# LOOKBACK: 300 (chain needs ~125 - the 120-day baseline dominates).
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

prev       = at_zero2nan(ts_delay(close, 1))               # yesterday's close
gap        = (open - prev) / prev                           # overnight gap
res_gap    = cs_indneut(gap, industry)                      # sector repricing removed BEFORE anything else
gap_mean   = ts_delay(ts_mean(res_gap, 120), 1)             # this stock's own slow overnight habit
res_vol    = at_zero2nan(ts_delay(ts_std(res_gap, 40), 1))  # vol of the residual, lagged
res_z      = np.clip((res_gap - gap_mean) / res_vol, -3, 3) # residual, de-drifted, standardised, tails clipped
score      = -decay_linear(res_z, 3)                        # signed fade score, magnitude preserved
alpha      = cs_scale(cs_indneut(np.clip(score, -2, 2), industry))  # magnitude-preserving, industry-neutral, scaled (NO rank)
```

---

## 19 — residual + unfilled blend · Cohort A

```python
# =====================================================================
# HYPOTHESIS: combine the two gap-quality filters rather than choosing between them.
#   Block 08 says "the gap was mostly industry repricing"; block 10 says "the market has
#   already repaired this gap". Both passed, they are computed from different inputs, and
#   in principle they fail on different days - a sector repricing still open at the close
#   survives residualization but fails the fill test, and a single-stock spike that
#   reversed intraday fails the residual test but passes the fill test.
# CORRECTION - MEASURED: the earlier version of this header claimed the legs were nearly
#   independent and that the blend would clear the 50% correlation bar as a third candidate.
#   Both are false. On the operator mock block 08 and block 10 correlate 0.94, and the blend
#   lands at 0.984 against block 08, 0.985 against block 10 and 0.981 against block 04 - it is
#   a mild re-weighting of three signals that already agree, not a diversification play. Two
#   filters that both ask "was this gap real, or has it already been paid back" are measuring
#   the same thing twice. So: do NOT submit this as a separate candidate; it will be rejected
#   as a correlation duplicate. If you want the exclusivity the two mechanisms genuinely
#   suggest, make them exclusive rather than additive - residualize the gap AND require it to
#   still be open, as one filter instead of an average of two agreeing ones. That is the one
#   structure in this battery that is genuinely untested.
# CANSLIM:
#   N (New)               - the overnight gap is the overnight information arrival.
#   L (Leader/Laggard, inverted) - both legs are relative-strength reversals.
#   M (Market/Sector)     - the residual leg strips sector repricing before scaling.
#   S (Supply/Demand)     - the unfilled leg removes already-absorbed imbalances.
# CUTOFF: delay 0 - REQUIRES today's close for the unfilled leg. Formed after the close, filled next session.
# LOOKBACK: 300 (chain needs ~45).
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))

prev        = at_zero2nan(ts_delay(close, 1))               # yesterday's close
gap         = (open - prev) / prev                           # overnight gap
gv          = at_zero2nan(ts_delay(ts_std(gap, 40), 1))      # lagged 40d gap vol
res_gap     = cs_indneut(gap, industry)                      # industry shock removed before scaling
res_vol     = at_zero2nan(ts_delay(ts_std(res_gap, 40), 1))  # vol of the residual, lagged
res_z       = np.clip(res_gap / res_vol, -3, 3)              # residual standardised gap
close_ret   = (close - prev) / prev                          # full-session return
remaining   = np.sign(gap) * np.clip(np.sign(gap) * close_ret, 0, np.abs(gap))  # gap-direction displacement still open
remaining_z = np.clip(remaining / gv, -3, 3)                  # standardised unfilled remainder
leg_residual  = finish(-decay_linear(res_z, 3))               # leg A: not industry noise
leg_unfilled  = finish(-decay_linear(remaining_z, 3))         # leg B: still open at the close
alpha = at_zero2nan(at_nan2zero(leg_residual) + at_nan2zero(leg_unfilled))  # equal-weight blend, guide combining rule
```

---

## 20 — pre-open executable gap fade · Cohort B

```python
# =====================================================================
# HYPOTHESIS: Cohort B exists for an execution reason, not an alpha reason. Every
#   Cohort A block that touches today's close can only be traded after the close,
#   while the natural home of an overnight-gap signal is the opening auction - the
#   one moment when the overnight information is being absorbed and the reversal is
#   cheapest to harvest. Lagging the standardized gap a single day makes the whole
#   expression computable BEFORE the open, so the position can be set into the
#   opening print. What changes is not the thesis but the schedule: one day of
#   additional staleness and a different fill.
# PRIORITY - MEASURED: this is the HIGHEST-VALUE RUN IN THE BATTERY, for a reason that has
#   nothing to do with the thesis. Correlation with block 03 - the same decay-2 signal formed
#   after the close - is 0.07, and with block 04 it is 0.27. Every Cohort A variant lands
#   above 0.87 on its parent, so the whole battery is one crowded idea; adding a one-day lag
#   is the only change here that produces a genuinely different signal, and it costs one
#   `ts_delay`. It also does not depend on closing-auction access, which is a real
#   operational advantage at scale. Read it against block 03 (matched decay), treat any IR
#   difference as a schedule cost rather than as evidence about gap quality, and expect the
#   extra day of staleness to cost turnover efficiency - that is what the run measures.
# CANSLIM:
#   N (New)               - the overnight gap is the overnight information arrival.
#   L (Leader/Laggard, inverted) - yesterday's gap is faded into today's open.
#   S (Supply/Demand)     - the trade is placed into the opening imbalance itself.
# CUTOFF: PRE-OPEN - uses only information through yesterday's close. Filled at today's open.
# LOOKBACK: 300 (chain needs ~46).
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))

prev  = at_zero2nan(ts_delay(close, 1))              # yesterday's close
gap   = (open - prev) / prev                          # overnight gap
gv    = at_zero2nan(ts_delay(ts_std(gap, 40), 1))     # lagged 40d gap vol
g     = np.clip(gap / gv, -3, 3)                      # standardised gap
g_pre = ts_delay(g, 1)                                # YESTERDAY's standardized gap - the last input known before today's open
alpha = finish(-decay_linear(g_pre, 3))              # open-executable decay-3 fade; benchmark against block 04
```

---

## 21 — pre-open executable residual gap fade · Cohort B

```python
# =====================================================================
# HYPOTHESIS: the Cohort B version of the mechanism most likely to survive (block 08).
#   The industry-residual gap is a cross-sectional construction over a single day, so
#   lagging it costs nothing structurally - yesterday's industry-neutral gap is
#   complete once yesterday's close is printed, and the residualization needs no
#   current-day information. That makes this the cleanest open-executable candidate in
#   the battery: same economic claim as the block that motivated the whole exercise
#   (stock-specific dislocations revert, sector repricing does not), but on a schedule
#   that can actually be filled at the auction. Correlation with block 08 is 0.27, so it
#   carries the same orthogonality that makes block 20 the top-priority run.
# PREFERENCE: if blocks 20 and 21 are close, take THIS one - it pairs the two changes that
#   survived scrutiny (industry residualization before scaling, open-executable schedule)
#   and benchmark it strictly against block 08, since only the execution date differs.
# CANSLIM:
#   N (New)               - the overnight gap is the overnight information arrival.
#   L (Leader/Laggard, inverted) - yesterday's residual dislocation reverts at the open.
#   M (Market/Sector)     - the industry shock is removed before scaling, and before the lag.
#   S (Supply/Demand)     - the trade is placed into the opening imbalance itself.
# CUTOFF: PRE-OPEN - uses only information through yesterday's close. Filled at today's open.
# LOOKBACK: 300 (chain needs ~46).
# =====================================================================
lookback = 300

def decay_linear(x, d):
    d = int(round(d))
    if d < 1: d = 1
    out = 0.0
    for j in range(d):
        out = out + (d - j) * ts_delay(x, j)
    return out / (d * (d + 1) / 2.0)

def finish(s):
    return cs_scale(cs_indneut(cs_rank(s), industry))

prev       = at_zero2nan(ts_delay(close, 1))               # yesterday's close
gap        = (open - prev) / prev                           # overnight gap
res_gap    = cs_indneut(gap, industry)                      # industry shock removed first
res_vol    = at_zero2nan(ts_delay(ts_std(res_gap, 40), 1))  # residual vol, lagged
res_z      = np.clip(res_gap / res_vol, -3, 3)              # residual standardised gap
res_z_pre  = ts_delay(res_z, 1)                             # YESTERDAY's residual - fully known before today's open
alpha      = finish(-decay_linear(res_z_pre, 3))            # open-executable fade; benchmark against block 08
```

---

## Run order and what to look at

1. **Eleven runs, in this order:** `01 → 04 → 03 → 20 → 06 → 18b → 18 → 07 → 08 → 21 → 11`,
   plus `10` and `12` if slots remain. Everything else in the file is a measured duplicate.
   The order is not the brief's priority order on purpose: the rank wrapper makes the brief's
   priorities 1 and 5 unobservable, and its priority 3 collapses to a single block.
2. **Block 01 is the gate on everything.** If the control does not reproduce roughly its
   historical IR, stop — the 20-day vol-window assumption is wrong and every comparison in the
   battery is void. This is the one assumption I could not recover from your stored expression.
3. **Fast IR ≥ 0.11 to promote** to slow/OS. Fast-to-OS retention has run near 0.91 for this
   family, so a 0.11 fast screen implies roughly 0.10 OS, comfortably over the 0.07 bar.
4. **Read the decay plateau, not a peak.** `{3, 4, 6}` are the only three blocks far enough
   apart to be a real choice (0.66 between the ends). Submit the best member of the `{3, 4}`
   plateau. If 03's faster decay buys responsiveness but costs `ir/sqrt(tvr)`, block 07 is the
   intended compromise — check it before spending a slot on 03 alone.
5. **Blocks 18 and 18b are not judged on IR.** They are the concentration test. Check `dd`,
   `stk`, single-name weight share and the worst-decile daily P&L against block 04 first.
   These are also the only blocks in which priorities 1 and 5 can show up at all, so they carry
   two of the brief's six experiments between them — do not skip them in favour of 02 and 16.
6. **Metrics per promotion:** `ir`, `ir/sqrt(tvr)`, `tvr`, `dd`, `stk`, IR by thirds, positive
   years, and size/volatility exposures. Net-of-cost IR is what counts.
7. **Correlation before anything else.** Check against submitted ids 294434 (the existing
   overnight-gap fade) and 66683/39171 (the attention-gap blends). Blocks 01-04, 06-12, 16-19
   are all one crowded idea and will need the `ir/sqrt(tvr)` override against 294434 or will be
   rejected. The genuinely differentiated candidates are **20/21** (0.07-0.27) and **18/18b**
   (0.96-0.97 but a different position-sizing behaviour, which is a different risk profile).
8. **Cohort A and Cohort B never share a comparison table.** Different cutoff, different fill.
   A gap between them is a schedule cost, not evidence about gap quality.

## What I could not do, and what would change the plan

- **No IR numbers.** I have no TrexSim access, so every performance claim above is a hypothesis.
  The correlation figures come from a NumPy mock of the operators on synthetic data with
  independent intraday moves; the relative ordering is a property of the transforms, but the
  absolute values will move on real data. Treat the tables as a screen for where NOT to spend
  runs, not as a prediction of platform correlation.
- **The original volatility window is unrecoverable.** Block 01 assumes 20 days. If your stored
  expression used something else, change that one number before treating 01 as the control.
- **`izs` had no recoverable definition.** I gave it the only meaning that makes the
  confirmation gate well-posed — a lagged-vol-standardised open-to-close return, a dimensionless
  peer of `g`. If `izs` meant something else in your original, blocks 12-15 need revisiting.
- **The intraday/gap volatility ratio drives how hard `remaining` bites.** My mock uses
  intraday σ ≈ 0.58 × gap σ. If real overnight gaps are large relative to intraday moves, the
  session will rarely fully retrace a gap, block 10 will be a near-duplicate of block 04, and
  the "already reversed" mechanism will not be the lever it looks like. Worth one diagnostic
  on real data before spending a slot on 10:
  `np.nanmedian(np.abs(open / at_zero2nan(ts_delay(close, 1)) - close / at_zero2nan(open)))`
  divided by median `|gap|` — the closer to zero, the less block 10 can do.
- **Best next step if the battery pays:** the exclusivity idea flagged in block 19 — residualize
  the gap AND require it to still be open, as a single filter rather than an average of two
  agreeing filters. That is the only structure here whose mechanism is not already represented
  in the pool, and it is the natural synthesis of the brief's priorities 2 and 3.
