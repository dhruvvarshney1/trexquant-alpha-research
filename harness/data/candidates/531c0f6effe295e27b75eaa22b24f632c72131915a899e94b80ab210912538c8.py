ta = ts_fill(total_assets)
asset_growth = (ta - ts_delay(ta, 250)) / at_zero2nan(ts_delay(ta, 250))
alpha = cs_scale(cs_indneut(cs_rank(-ts_norm(asset_growth, 100)), industry))