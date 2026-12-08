peer_move = cs_indneut(ts_sum(ret1, 5), subindustry)
peer_reversal = -ts_zscore(peer_move, 45)
cash_yield = ts_fill(cash_from_operations) / at_zero2nan(mktcap)
value_signal = cs_zscore(cs_indneut(cash_yield, subindustry))
volume_ratio = volume / at_zero2nan(ts_mean(volume, 20))
liquidity_signal = cs_rank(volume_ratio)
combined = peer_reversal * (0.5 + liquidity_signal) + 0.50 * value_signal
alpha = cs_scale(cs_indneut(cs_rank(cs_winsor(combined, 0.02, False)), subindustry))