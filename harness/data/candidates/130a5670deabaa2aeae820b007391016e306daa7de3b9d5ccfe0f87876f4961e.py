idiosyncratic_balance = at_nan2zero(cs_zscore(cs_scale(cs_indneut((-1.0)*at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_norm(ts_norm(ts_fill(total_debt),21),8),0.02,False))),industry)))) + at_nan2zero(cs_zscore(cs_scale(cs_indneut(at_nan2zero(cs_zscore(cs_winsor(ts_mean_exp((ts_mean_exp((return_first_hour*ts_mean_exp((return_first_hour*return_last_hour),3,0.50)),15,0.13)*(return_first_hour*return_last_hour)),15,0.13),0.02,False))),industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_norm(ts_fill(total_debt),42),42)),industry)))) - at_nan2zero(cs_zscore(cs_scale(cs_indneut((-1.0)*cs_rank(volume/at_zero2nan(ts_fill(mktcap))),industry)))),industry))))


earnings_cashflow = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank((at_signlog((at_signlog(std_dev_return_first_hour)/at_zero2nan(ts_fill(inventory_to_total_assets_ratio))))-ts_fill(cash_generation_to_cash_requirements_ratio))),industry))))


earnings_factor = at_nan2zero(cs_zscore(cs_scale(cs_indneut(cs_rank(ts_norm(ts_fill(earnings_yield),126)),industry))))


alpha = cs_scale(cs_indneut(idiosyncratic_balance + earnings_cashflow + earnings_factor, industry))