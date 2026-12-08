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