# Block 1: industry-neutral 1-day reversal (cs_rank for outlier robustness)
reversal = cs_indneut(cs_rank(-ret1), industry)


# Block 2: earnings-proximity clock, spikes in final days before report
# trading_days_until_next_earnings_announcement >= 0 (0..127), so max(.,0) is a no-op
days_to_earnings = trading_days_until_next_earnings_announcement
clock = 1.0 / (1.0 + days_to_earnings)


# Combine: reversal weighted by clock, re-neutralized after weighting
alpha = cs_indneut(reversal * clock, industry)