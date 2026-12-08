pe_f = ts_fill(high_price_to_earnings_ratio)
bench = cs_harmonic_mean(pe_f)
rel = pe_f / at_zero2nan(bench)
alpha = cs_scale(cs_indneut(at_nan2zero(cs_zscore(-rel)), industry))