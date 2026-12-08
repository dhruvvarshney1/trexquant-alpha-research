capex = ts_fill(capital_expenditures_property_additions)
capex_intensity = capex / at_zero2nan(ts_fill(total_assets))
alpha = cs_scale(cs_indneut(cs_rank(-ts_norm(capex_intensity, 100)), industry))