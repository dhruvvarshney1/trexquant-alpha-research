# --- clean inputs (0 = missing in the intraday group) ---
cl  = at_zero2nan(close_price_last_hour)
vw  = at_zero2nan(vwap_last_hour)
sd  = at_zero2nan(std_close_last_hour)


# --- last-hour dislocation, scaled by own dispersion (dimensionless) ---
dev = (cl - vw) / sd


# --- remove stock-level bias, then smooth to control turnover ---
sig = -ts_norm(dev, 20)
sig = ts_mean_exp(sig, 5, 0.10)


# --- standard wrapper, then mask names with no valid data ---
valid = np.isfinite(cl) & np.isfinite(vw) & np.isfinite(sd)
out   = cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(sig, 0.02, False))), industry))
alpha = np.where(valid, out, np.nan)