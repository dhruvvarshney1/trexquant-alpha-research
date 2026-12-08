# Trexquant Prompt

## Contents

- [Built-in Operators](#built-in-operators)
- [Data Description](#data-description)
- [Strategy and Generation Guide](#strategy-and-generation-guide)
- [Tutorial Guide](#tutorial-guide)
  - [Alpha Generation Competition](#alpha-generation-competition)
  - [Cheat Sheet](#cheat-sheet)
  - [Introduction to Trexsim](#introduction-to-trexsim)
  - [Alpha Research Process](#alpha-research-process)
  - [Equity Alphas - A Brief Overview](#equity-alphas---a-brief-overview)
  - [Operators](#operators)
  - [Case Study: The High Volume Return Premium](#case-study-the-high-volume-return-premium)
  - [Alpha Metrics](#alpha-metrics)
  - [Simulation Modes - Fast and Slow](#simulation-modes---fast-and-slow)
  - [Common Errors in Alpha Development](#common-errors-in-alpha-development)

## Built-in Operators

| Operator | Description |
| --- | --- |
| `at_nan2zero(A)` | Replace nonfinite values to zeros |
| `at_signlog(A)` | Sign-preserving log1p transformation |
| `at_signsqrt(A)` | Sign-preserving sqrt transformation |
| `at_zero2nan(A)` | Replace zeros to nans |
| `cs_booksize(input, booksize)` | Normalize positions of input portfolio such that the sum of all positive and negative positions sum to the same number everyday |
| `cs_factorneut(input,[factor1,factor2],int_factors=[int_factor1,int_factor2])` | Neutralize the input variable to style factors (e.g. size, value, momentum) |
| `cs_harmonic_mean(A)` | Compute harmonic mean across all stocks every day |
| `cs_indneut(input, grouping)` | Returns a neutralized version of input data variable to grouping data variable. |
| `cs_poslimit(input, pos_limit)` | This operator places an upper bound on the limit of the portfolio that can be allocated to any single stock |
| `cs_rank(A)` | Assign rank to stock values every day |
| `cs_remove_middle(A, filter_percentile)` | Keep only the extreme cross-sectional values by removing the middle values |
| `cs_scale(A)` | Scale the data between 1 and 2 |
| `cs_shrink_balance(input)` | Compute and compare the sum of all long positions to the sum of all short positions in a portfolio everyday. Shrink the size of the larger book such that it equals the smaller book size so that the portfolio is balanced. |
| `cs_winsor(A, filter_percentile, remove_extreme)` | Winsorizes or removes extreme values |
| `cs_zscore(A)` | Normalize the data by centering and standardizing |
| `ts_corr_binary(A, B, days)` | Computes stock level correlation between two data variables |
| `ts_delay(A, days)` | Sets value today to the value `days` ago. |
| `ts_diff(A, n)` | Computes the `n`-th discrete difference along the time dimension |
| `ts_fill(A)` | Forward fill the data |
| `ts_harmonic_mean(A, days)` | Harmonic mean of the data in the last `days` |
| `ts_max(A, days)` | Maximum in the past `days` |
| `ts_mean(A, days)` | Mean in the past `days` |
| `ts_mean_exp(A, days, exp_factor)` | Exponentially weighted average in the past `days` with `exp_factor` |
| `ts_median(A, days)` | Nanmedian of values in the past `days` |
| `ts_min(A, days)` | Nanmin of values in the past `days` |
| `ts_norm(A, days)` | Center data with the average value in the past `days` |
| `ts_rank(A, days)` | Assign rank to today's value within past `days` |
| `ts_skew(A, days)` | Compute the skewness of the finite values in the last `days` |
| `ts_std(A, days)` | Compute the standard deviation of the finite values in the last `days` |
| `ts_std_normalized(A, days)` | Standardize today's values |
| `ts_sum(A, days)` | Cumulative sum in the past `days` |
| `ts_zscore(A, days)` | Normalize today's values by centering and standard |

## Data Description

| Variable | Dataset | Description | Dimension | Type | Category | Adjustment | Coverage | Additional metadata |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| cashdvd | GROUP_backoffice | This variable represents the amount of cash dividend distributed to shareholders. If no dividend is declared, the default value is 0. | 2D | single | Technical | — | No | 1619<br>342<br>0<br>0<br>53<br>cash dividend |
| close | GROUP_backoffice | This variable represents the adjusted closing price of stocks, which accounts for corporate actions such as stock splits and dividends, providing a more accurate reflection of the stock's value over time. | 2D | single | Technical | CAX_ADJ_DIV_D1 | Yes | 3251<br>1.029467<br>—<br>0<br>1092.34<br>adjusted close price |
| high | GROUP_backoffice | This variable represents the adjusted high price of stocks, reflecting the highest price reached during a trading session after accounting for factors such as stock splits and dividends. | 2D | single | Technical | CAX_ADJ_DIV_D1 | Yes | 3251<br>1.029703<br>—<br>0<br>1119.54<br>adjusted high price |
| industry | GROUP_backoffice | This variable provides an integer representation of industries, encompassing approximately 70 distinct industries. Each integer corresponds to a specific industry category, facilitating industry-based analysis and comparisons. | 2D | int | Technical | — | No | 3237<br>1476.5<br>0<br>0<br>84<br>industry classification |
| low | GROUP_backoffice | This variable represents the adjusted low price of stocks, accounting for factors such as stock splits and dividends. It reflects the lowest price at which a stock traded during a specific period, adjusted to provide a more accurate historical comparison. | 2D | single | Technical | CAX_ADJ_DIV_D1 | Yes | 3251<br>1.029582<br>—<br>0<br>1082.72<br>adjusted low price |
| mktcap | GROUP_backoffice | This variable represents the market capitalization of stocks, calculated by multiplying the stock's current price by the total number of outstanding shares. Market capitalization is a key indicator of a company's size and market value. | 2D | single | Technical | — | No | 3237<br>1.027306<br>—<br>0<br>774691.5<br>market capitalization |
| open | GROUP_backoffice | This variable represents the adjusted opening price of stocks, reflecting the price at which a stock begins trading at the start of a trading session, adjusted for factors such as stock splits and dividends. | 2D | single | Technical | CAX_ADJ_DIV_D1 | Yes | 3251<br>1.025144<br>—<br>0<br>1088<br>adjusted open price |
| sector | GROUP_backoffice | This variable provides the integer representation of sectors as classified, encompassing approximately 13 distinct sectors. Each integer corresponds to a specific sector, facilitating categorization and analysis of financial data based on sector performance. | 2D | int | Technical | — | No | 3237<br>1720<br>0<br>0<br>14<br>sector classification |
| shsfloat | GROUP_backoffice | This variable represents the number of floating shares available for trading, expressed in millions. Floating shares are those that are publicly owned and can be traded on the open market, excluding restricted shares held by insiders or company executives. | 2D | single | Technical | CAX_ADJ_MUL_D1 | No | 3011<br>15.635359<br>—<br>0<br>27805<br>floating shares |
| shsout | GROUP_backoffice | This variable represents the total number of outstanding shares of a company, expressed in millions. Outstanding shares are the shares currently held by all shareholders, including institutional investors and company insiders, and are used to calculate key financial metrics such as Earnings Per Share (EPS). | 2D | single | Technical | CAX_ADJ_MUL_D1 | No | 3237<br>58.958333<br>—<br>0<br>29206.4<br>outstanding shares |
| subindustry | GROUP_backoffice | This variable provides an integer representation of subindustries, categorizing companies into approximately 500 distinct subindustry classifications. This classification aids in sector analysis and comparison within the financial markets. | 2D | int | Technical | — | No | 3237<br>1500.5<br>0<br>0<br>534<br>subindustry classification |
| volume | GROUP_backoffice | This variable represents the total composite trading volume, which includes all trading activity during the session, encompassing both open and close auction volumes. The term 'composite' refers to the aggregation of all trading volumes, providing a comprehensive measure of market activity. | 2D | single | Technical | CAX_ADJ_MUL_D1 | Yes | 3251<br>1.002035<br>—<br>0<br>3770000000<br>total composite trading volume |
| ret1 | GROUP_backoffice_derived | This variable represents the 1-day return of a stock, calculated as the percentage change from the previous day's closing price to today's closing price. It is computed using the formula: (close_today - close_yesterday) / close_yesterday. | 2D | single | Technical | — | Yes | 3250<br>1.028544<br>—<br>-0.93<br>74.55<br>1-day return |
| ret10 | GROUP_backoffice_derived | This variable represents the 10-day return, calculated as the percentage change in the stock's closing price over the last 10 days. It is computed using the formula: (close_today - close_10_days_ago) / close_10_days_ago. | 2D | single | Technical | — | Yes | 3250<br>1.008568<br>—<br>-0.97<br>75.8<br>10-day return |
| ret20 | GROUP_backoffice_derived | This variable represents the 20-day return, calculated as the percentage change in the stock's closing price over the last 20 days. It is computed using the formula: (close_today - close_20d_ago) / close_20d_ago, where 'close_today' is the closing price on the current day and 'close_20d_ago' is the closing price 20 days prior. | 2D | single | Technical | — | Yes | 3250<br>1.006413<br>—<br>-0.97<br>77.35<br>20-day return |
| ret5 | GROUP_backoffice_derived | This variable represents the 5-day return of a stock, calculated as the percentage change between today's closing price and the closing price from 5 days ago. The formula used is (close_today - close_5d_ago) / close_5d_ago. | 2D | single | Technical | — | Yes | 3250<br>1.002484<br>—<br>-1.59<br>74.54<br>5-day return |
| accumulated_other_comprehensive_income | GROUP_edgar8kfs | This variable represents the Accumulated Other Comprehensive Income (AOCI) as reported in a company's Form 8-K filings with the SEC. AOCI includes unrealized gains and losses on certain investments and foreign currency translation adjustments that are not included in net income. | 2D | single | Fundamental | — | Yes | 1122<br>78.972973<br>—<br>-18000000<br>44025<br>Accumulated Other Comprehensive Income (AOCI) |
| amortization_of_intangible_assets | GROUP_edgar8kfs | This variable represents the amortization expense related to intangible assets as reported in a company's Form 8-K filings with the SEC. Amortization of intangible assets reflects the gradual write-off of the cost of intangible assets over their useful life. | 2D | single | Fundamental | — | Yes | 361<br>97<br>—<br>-206<br>27245<br>Amortization of Intangible Assets |
| current_portion_of_long_term_debt | GROUP_edgar8kfs | This variable represents the current portion of long-term debt as reported in a company's Form 8-K filings with the SEC. It indicates the amount of long-term debt that is due within the next year. | 2D | single | Fundamental | — | Yes | 384<br>149.846154<br>—<br>0<br>15600000<br>Current Portion of Long-term Debt |
| deferred_tax_assets_long_term | GROUP_edgar8kfs | This variable represents the long-term Deferred Tax Assets as reported in a company's Form 8-K filings with the SEC. Deferred Tax Assets arise when a company has overpaid taxes or has tax losses that can be used to reduce future tax liabilities. | 2D | single | Fundamental | — | Yes | 145<br>125.529412<br>—<br>0<br>34500000<br>long-term deferred tax assets |
| depreciation_amortization | GROUP_edgar8kfs | This variable represents the total Depreciation and Amortization expenses as reported in the Income Statement of a company's Form 8-K filings with the SEC. These expenses reflect the systematic allocation of the cost of tangible and intangible assets over their useful lives. | 2D | single | Fundamental | — | Yes | 552<br>76.526316<br>—<br>-11968<br>11300000<br>Depreciation and Amortization |
| effect_of_exchange_rate_changes_on_cash | GROUP_edgar8kfs | This variable measures the impact of exchange rate fluctuations on cash and cash equivalents as reported in a company's Form 8-K filings with the SEC. It reflects how changes in foreign currency exchange rates affect the value of cash holdings, quantifying the effect in terms of cash increase or decrease caused by these fluctuations. The value is reported in millions, providing a clear understanding of the financial impact on the company's liquidity. | 2D | single | Fundamental | — | Yes | 567<br>79.506629<br>—<br>-1345<br>600<br>Effect of Exchange Rate Changes on Cash |
| gross_profit | GROUP_edgar8kfs | This variable represents the Gross Profit as reported in a company's Form 8-K filings with the SEC. Gross Profit is calculated as total revenue minus the cost of goods sold (COGS), reflecting the profitability of a company's core business activities before accounting for operating expenses, taxes, and interest. | 2D | single | Fundamental | — | Yes | 966<br>70.536585<br>—<br>-527.9<br>60000000<br>Gross Profit |
| long_term_debt | GROUP_edgar8kfs | This variable represents the Long Term Debt as reported in a company's Form 8-K filings with the SEC. Long Term Debt includes all debt obligations that are due beyond one year from the reporting date. | 2D | single | Fundamental | — | Yes | 1140<br>89.933333<br>—<br>-7981<br>213000000<br>Long Term Debt |
| net_sales | GROUP_edgar8kfs | This variable represents the Net Sales as reported in a company's Form 8-K filings with the SEC. Net Sales is the total revenue from goods sold or services provided, minus returns, allowances, and discounts. | 2D | single | Fundamental | — | Yes | 559<br>69.380952<br>—<br>-71.61<br>7950000000<br>Net Sales |
| short_term_investments | GROUP_edgar8kfs | This variable represents the value of short-term investments as reported in a company's Form 8-K filings with the SEC. Short-term investments are financial assets that are expected to be converted into cash or sold within one year or within the operating cycle, whichever is longer. | 2D | single | Fundamental | — | Yes | 304<br>126.173913<br>—<br>0<br>8750000<br>Short-term Investments |
| stock_based_compensation | GROUP_edgar8kfs | This variable represents the total amount of stock-based compensation reported in a company's Form 8-K filings with the SEC. Stock-based compensation includes equity awards such as stock options and restricted stock units granted to employees and executives as part of their remuneration. | 2D | single | Fundamental | — | Yes | 990<br>77.075758<br>—<br>-93.6<br>6890000<br>Stock Based Compensation |
| total_deposits | GROUP_edgar8kfs | This variable represents the total deposits reported by a company in its Form 8-K filings with the SEC. Total deposits include all customer deposits held by the institution, reflecting its liquidity position and funding sources. | 2D | single | Fundamental | — | Yes | 204<br>69.5<br>—<br>0<br>3760000<br>Total Deposits |
| total_operating_expenses | GROUP_edgar8kfs | This variable represents the total operating expenses as reported in a company's Form 8-K filings with the SEC. Operating expenses include all costs associated with running the business, excluding costs of goods sold (COGS). | 2D | single | Fundamental | — | Yes | 298<br>86.30303<br>—<br>-6114<br>690893<br>Total Operating Expenses |
| accounts_notes_receivable | GROUP_edgar8kfs | This variable represents the total value of Accounts and Notes Receivable as reported in a company's Form 8-K filings with the SEC. It includes amounts owed to the company by customers and other parties for goods or services provided. | 2D | single | Fundamental | — | Yes | 298<br>110.218182<br>—<br>-4886<br>268000000<br>Accounts and Notes Receivable |
| accounts_payable | GROUP_edgar8kfs | This variable represents the total amount of Accounts Payable as reported in a company's Form 8-K filings with the SEC. Accounts Payable refers to the liabilities a company owes to its suppliers for goods and services received but not yet paid for. | 2D | single | Fundamental | — | Yes | 1598<br>70.544377<br>—<br>-132<br>179000000<br>Accounts Payable |
| accounts_receivable_excluding_notes | GROUP_edgar8kfs | This variable represents the total Accounts Receivable for a company as reported in its Form 8-K filings, excluding any amounts classified as Notes Receivable. It provides insight into the company's receivables that are expected to be collected in the short term, without the influence of longer-term notes. | 2D | single | Fundamental | — | Yes | 718<br>76.960526<br>—<br>-54<br>8730000<br>Accounts Receivable excluding Notes Receivable |
| accumulated_depreciation | GROUP_edgar8kfs | This variable represents the accumulated depreciation as reported in a company's Form 8-K filings with the SEC. Accumulated depreciation reflects the total depreciation expense that has been allocated to an asset over its useful life, reducing its book value on the balance sheet. | 2D | single | Fundamental | — | Yes | 113<br>105.333333<br>—<br>-75375<br>152705<br>Accumulated Depreciation |
| additional_paid_in_capital | GROUP_edgar8kfs | This variable represents the Additional Paid-in Capital (APIC) as reported in a company's Form 8-K filings with the SEC. APIC is the amount received from shareholders in excess of the par value of the stock, reflecting the additional funds contributed by investors. | 2D | single | Fundamental | — | Yes | 1129<br>72.252941<br>—<br>-10429<br>677000000<br>Additional Paid-in Capital (APIC) |
| treasury_stock_amount | GROUP_edgar8kfs | This variable represents the amount of Treasury Stock reported in a company's Form 8-K filings with the SEC. Treasury Stock refers to shares that were once a part of the outstanding shares but were later repurchased by the company and are held in the company's treasury. | 2D | single | Fundamental | — | Yes | 315<br>146.964912<br>—<br>-2180000<br>747<br>Treasury Stock |
| balance_sheet_cash_near_cash_items | GROUP_edgar8kfs | This variable represents the total amount of cash and near cash items reported in a company's balance sheet as disclosed in their Form 8-K filings with the SEC. Near cash items typically include assets that are easily convertible to cash, such as short-term investments and marketable securities. This definition aligns with industry standards, which classify near cash items as liquid assets that can be quickly converted to cash, excluding restricted cash. | 2D | single | Fundamental | — | Yes | 2448<br>69.731707<br>—<br>-780<br>103000000<br>Cash and Near Cash Items |
| collaterals_cash_market_short_term_investments | GROUP_edgar8kfs | This variable represents the value of collaterals held in cash and cash equivalents, including marketable securities and short-term investments, as reported in a company's Form 8-K filings with the SEC. | 2D | single | Fundamental | — | Yes | 421<br>185.3<br>—<br>-0.2<br>500000<br>collaterals for cash |
| common_stocks | GROUP_edgar8kfs | This variable represents the total value of common stocks as reported in a company's Form 8-K filings with the SEC. Common stocks represent ownership in a company and entitle shareholders to vote on corporate matters and receive dividends. | 2D | single | Fundamental | — | Yes | 515<br>224.461538<br>—<br>-363<br>318452<br>Common Stocks |
| current_assets_report | GROUP_edgar8kfs | This variable represents the total current assets reported by a company in its Form 8-K filings with the SEC. Current assets include cash, accounts receivable, inventory, and other assets expected to be converted into cash or used within one year. | 2D | single | Fundamental | — | Yes | 1768<br>69.714286<br>—<br>-524<br>63500000<br>Current Assets |
| current_liabilities | GROUP_edgar8kfs | This variable represents the Current Liabilities as reported in a company's Form 8-K filings with the SEC. Current Liabilities include obligations that are due to be settled within one year, such as accounts payable, short-term debt, and other similar liabilities. | 2D | single | Fundamental | — | Yes | 1778<br>70.219512<br>—<br>-514.5<br>74600000<br>Current Liabilities |
| deferred_tax_liabilities | GROUP_edgar8kfs | This variable represents the Deferred Tax Liabilities as reported in a company's Form 8-K filings with the SEC. Deferred Tax Liabilities arise when a company has a tax expense that is recognized on the income statement but not yet paid, indicating future tax obligations. | 2D | single | Fundamental | — | Yes | 951<br>92.615385<br>—<br>-565<br>14600000<br>Deferred Tax Liabilities |
| goodwill | GROUP_edgar8kfs | This variable represents the amount of Goodwill reported in a company's balance sheet as disclosed in their Form 8-K filings with the SEC. Goodwill is an intangible asset that arises when a company acquires another business for a premium over its fair value, reflecting factors such as brand reputation, customer relationships, and intellectual property. | 2D | single | Fundamental | — | Yes | 1592<br>130.437229<br>—<br>-9654<br>2570000<br>Goodwill |
| inventories | GROUP_edgar8kfs | This variable represents the total inventories reported in a company's Form 8-K filings with the SEC. It includes all goods available for sale and raw materials held by the company at the reporting date. | 2D | single | Fundamental | — | Yes | 1202<br>71<br>—<br>-164<br>9970000<br>Inventories |
| long_term_borrowings | GROUP_edgar8kfs | This variable represents the total amount of long-term borrowings reported in a company's Form 8-K filings with the SEC. Long-term borrowings are financial obligations that are due beyond one year, typically used to finance long-term investments or operations. | 2D | single | Fundamental | — | Yes | 1220<br>90.827778<br>—<br>-7981<br>213000000<br>Long Term Borrowings |
| marketable_securities_and_other_short_term_investments | GROUP_edgar8kfs | This variable represents the total value of marketable securities and other short-term investments as reported in a company's Form 8-K filings with the SEC. These assets are typically liquid and can be easily converted into cash within a year. | 2D | single | Fundamental | — | Yes | 166<br>130.75<br>—<br>0<br>79002<br>marketable securities and other short-term investments |
| other_current_assets | GROUP_edgar8kfs | This variable represents the value of Other Current Assets as reported in a company's Form 8-K filings with the SEC. This category includes assets that are expected to be converted into cash or used up within one year, excluding specific line items such as cash, accounts receivable, and inventory. | 2D | single | Fundamental | — | Yes | 1488<br>71<br>—<br>-772<br>22100000<br>Other Current Assets |
| other_long_term_liabilities | GROUP_edgar8kfs | This variable represents the total amount of Other Long Term Liabilities reported in a company's Form 8-K filings with the SEC. This category includes liabilities that are not classified under standard long-term liabilities, providing insight into additional financial obligations that may impact the company's long-term financial health. | 2D | single | Fundamental | — | Yes | 659<br>77.236842<br>—<br>-4.34<br>30900000<br>Other Long Term Liabilities |
| other_short_term_liabilities | GROUP_edgar8kfs | This variable represents the total amount of other short-term liabilities reported in a company's Form 8-K filings with the SEC. These liabilities are obligations that are due within one year and are not classified under standard categories such as accounts payable or accrued expenses. | 2D | single | Fundamental | — | Yes | 1305<br>71.986842<br>—<br>-317<br>41200000<br>Other Short Term Liabilities |
| pure_retained_earnings | GROUP_edgar8kfs | This variable represents the Pure Retained Earnings as reported in a company's Form 8-K filings with the SEC. Pure Retained Earnings refer to the cumulative amount of net income that has been retained in the company rather than distributed as dividends, excluding any adjustments or reclassifications. This figure reflects the company's ability to reinvest profits back into the business, which can be crucial for growth and financial stability. | 2D | single | Fundamental | — | Yes | 984<br>75.334704<br>—<br>-131000000<br>28600000<br>Pure Retained Earnings |
| retained_earnings_and_other_equity | GROUP_edgar8kfs | This variable represents the total amount of retained earnings and other equity components as reported in a company's Form 8-K filings with the SEC. Retained earnings reflect the cumulative profits that have been reinvested in the business rather than distributed as dividends, while other equity may include additional paid-in capital and other comprehensive income. | 2D | single | Fundamental | — | Yes | 955<br>76<br>—<br>-131000000<br>28600000<br>Retained Earnings and Other Equity |
| short_term_borrowings | GROUP_edgar8kfs | This variable represents the total amount of short-term borrowings reported in a company's Form 8-K filings with the SEC. Short-term borrowings typically include loans and financial obligations that are due within one year. | 2D | single | Fundamental | — | Yes | 276<br>117.2<br>—<br>-826<br>194304<br>Short Term Borrowings |
| total_assets | GROUP_edgar8kfs | This variable represents the Total Assets as reported in a company's Form 8-K filings with the SEC. Total Assets encompass all resources owned by the company that have economic value. | 2D | single | Fundamental | — | Yes | 2336<br>69.666667<br>—<br>-3537<br>1290000000<br>Total Assets |
| total_equity_partnership_capital | GROUP_edgar8kfs | This variable represents the Total Equity or Partnership Capital as reported in a company's Form 8-K filings with the SEC. It encompasses the total value of equity held by shareholders or partners, reflecting the net assets of the company after liabilities are deducted. | 2D | single | Fundamental | — | Yes | 471<br>74.821429<br>—<br>-2360<br>2750000<br>Total Equity/Partnership Capital |
| total_liabilities | GROUP_edgar8kfs | This variable represents the total liabilities as reported in a company's Form 8-K filings with the SEC. Total liabilities encompass all financial obligations a company owes to outside parties, including loans, accounts payable, and other debts. | 2D | single | Fundamental | — | Yes | 1683<br>69.8<br>—<br>-5662.3<br>639000000<br>Total Liabilities |
| total_other_property_and_equipment | GROUP_edgar8kfs | This variable represents the total value of Other Property and Equipment as reported in a company's Form 8-K filings with the SEC. This includes assets that are not classified as current assets or fixed assets, such as machinery, furniture, and leasehold improvements. | 2D | single | Fundamental | — | Yes | 1763<br>70.841463<br>—<br>-733<br>400000000<br>Total Other Property and Equipment |
| accounts_payable_and_accruals | GROUP_edgar8kfs | This variable represents the total amount of Accounts Payable and Accruals as reported in a company's Form 8-K filings with the SEC. It reflects the liabilities a company owes to suppliers and other creditors for goods and services received but not yet paid for, as well as accrued expenses that have been recognized but not yet settled. | 2D | single | Fundamental | — | Yes | 503<br>76.272727<br>—<br>-3300000<br>396882<br>Accounts Payable and Accruals |
| capital_expenditures_property_additions | GROUP_edgar8kfs | This variable represents the capital expenditures related to property additions as reported in a company's Form 8-K filings with the SEC. It includes investments made by the company to acquire or improve physical assets, which are essential for long-term operational capacity and growth. | 2D | single | Fundamental | — | Yes | 398<br>76.585965<br>—<br>-1230000<br>2612<br>Capital Expenditures for Property Additions |
| cash_from_financing_activities | GROUP_edgar8kfs | This variable represents the cash flow generated from financing activities as reported in a company's Form 8-K filings with the SEC. It includes cash inflows and outflows related to transactions involving equity and debt financing. | 2D | single | Fundamental | — | Yes | 1137<br>78.583333<br>—<br>-16100000<br>358000000<br>Cash from Financing Activities |
| cash_from_investing_activities | GROUP_edgar8kfs | This variable represents the cash flow generated or used in investing activities as reported in a company's Form 8-K filings with the SEC. It includes cash transactions related to the acquisition and disposal of long-term assets, investments in securities, and other investment-related cash flows. | 2D | single | Fundamental | — | Yes | 1154<br>76.510606<br>—<br>-405000000<br>580818<br>Cash from Investing Activities |
| cash_from_operations | GROUP_edgar8kfs | This variable represents the Cash From Operations as reported in a company's Form 8-K filings with the SEC. It indicates the cash generated from the company's core business operations, excluding cash flows from investing and financing activities. | 2D | single | Fundamental | — | Yes | 1277<br>75.04<br>—<br>-29800000<br>70800000<br>Cash From Operations |
| change_in_inventories | GROUP_edgar8kfs | This variable represents the change in inventories as reported in a company's Form 8-K filings with the SEC. It indicates the difference in inventory levels over a specified period, reflecting the company's operational adjustments and inventory management strategies. | 2D | single | Fundamental | — | Yes | 399<br>82.083333<br>—<br>-1790000<br>239335<br>Change in Inventories |
| deferred_income_taxes | GROUP_edgar8kfs | This variable represents the amount of Deferred Income Taxes as reported in a company's Form 8-K filings with the SEC. Deferred Income Taxes arise from temporary differences between the accounting and tax treatment of income and expenses, leading to future tax liabilities or assets. | 2D | single | Fundamental | — | Yes | 722<br>87.909091<br>—<br>-335770<br>2340000<br>Deferred Income Taxes |
| depreciation_amortization | GROUP_edgar8kfs | This variable represents the total amount of Depreciation and Amortization expenses reported in a company's Form 8-K filings with the SEC. Depreciation refers to the allocation of the cost of tangible assets over their useful lives, while amortization pertains to the gradual write-off of intangible assets. | 2D | single | Fundamental | — | Yes | 928<br>76.842105<br>—<br>-147<br>9690000<br>Depreciation and Amortization |
| dividends_paid | GROUP_edgar8kfs | This variable represents the total amount of dividends paid by the company as reported in its Form 8-K filings with the SEC. | 2D | single | Fundamental | — | Yes | 313<br>82.661905<br>—<br>-3410000<br>486<br>Dividends Paid |
| net_change_in_cash | GROUP_edgar8kfs | This variable represents the net changes in cash as reported in a company's Form 8-K filings with the SEC. It reflects the total increase or decrease in cash and cash equivalents during the reporting period. | 2D | single | Fundamental | — | Yes | 1225<br>75.985294<br>—<br>-25100000<br>24000000<br>Net Change in Cash |
| cash_flow_net_income | GROUP_edgar8kfs | This variable represents the Cash Flow from Net Income as reported in a company's Form 8-K filings with the SEC. It reflects the net income adjusted for non-cash items and changes in working capital, providing insight into the actual cash generated by the company's operations. | 2D | single | Fundamental | — | Yes | 1280<br>76.25<br>—<br>-68600000<br>26900000<br>Cash Flow Net Income |
| intangible_and_other_assets | GROUP_edgar8kfs | This variable represents the value of Intangible and Other Assets as reported in a company's Balance Sheet filed with the SEC. This category includes non-physical assets such as goodwill, patents, trademarks, and other intangible resources that contribute to the company's value. | 2D | single | Fundamental | — | Yes | 1003<br>77.625<br>—<br>-349<br>361350.03<br>Intangible and Other Assets |
| interest_income | GROUP_edgar8kfs | This variable represents the Interest Income reported in a company's Form 8-K filings with the SEC. It includes income earned from interest on loans, investments, and other financial assets. | 2D | single | Fundamental | — | Yes | 939<br>94.366667<br>—<br>-169000<br>32100000<br>Interest Income |
| adjusted_net_income_as_reported | GROUP_edgar8kfs | This variable represents the Adjusted Net Income as reported in a company's Form 8-K filings with the SEC. Adjusted Net Income typically excludes certain one-time expenses or income to provide a clearer picture of ongoing profitability, reflecting net income from continuing operations before the effects of one-time gains and losses as disclosed by the company. The method of adjustment may vary by company and can be specific to particular countries and industries. | 2D | single | Fundamental | — | Yes | 387<br>164.75<br>—<br>-61679<br>1390000000<br>Adjusted Net Income |
| average_number_of_shares_for_eps | GROUP_edgar8kfs | This variable represents the average number of shares outstanding used in the calculation of Earnings Per Share (EPS) as reported in a company's Form 8-K filings with the SEC. | 2D | single | Fundamental | CAX_ADJ_MUL_D1 | Yes | 1676<br>83.434783<br>—<br>-34<br>1020000000<br>Average Number of Shares for EPS |
| cost_of_goods_sold_to_fixed_expenses_and_production_and_general | GROUP_edgar8kfs | This variable represents the Cost of Goods Sold (COGS) as reported in a company's Form 8-K filings with the SEC. It reflects the direct costs attributable to the production of the goods sold by the company, including fixed expenses and general production costs. | 2D | single | Fundamental | — | Yes | 1310<br>70.787303<br>—<br>-48491<br>3180000000<br>Cost of Goods Sold (COGS) |
| diluted_eps | GROUP_edgar8kfs | This variable represents the Diluted Earnings Per Share (EPS) as reported in a company's Form 8-K filings with the SEC. Diluted EPS accounts for the potential dilution of shares that could occur if convertible securities were exercised or options were granted, providing a more conservative view of earnings per share. | 2D | single | Fundamental | CAX_ADJ_DIV_D1 | Yes | 2541<br>76.710526<br>—<br>-93.91<br>270000000<br>Diluted EPS |
| dividend_per_share | GROUP_edgar8kfs | This variable represents the Dividend Per Share (DPS) as reported in a company’s Form 8-K filings with the SEC. It indicates the amount of cash dividend distributed to each outstanding share of common stock. | 2D | single | Fundamental | CAX_ADJ_DIV_D1_SPLIT_ONLY | Yes | 453<br>329.333333<br>—<br>-40521<br>875634<br>Dividend Per Share (DPS) |
| basic_eps | GROUP_edgar8kfs | This variable represents the Basic Earnings Per Share (EPS) as reported in a company's Form 8-K filings with the SEC. It is calculated by dividing net income by the weighted average number of shares outstanding. | 2D | single | Fundamental | CAX_ADJ_DIV_D1 | Yes | 2459<br>76.289474<br>—<br>-93.91<br>54400000<br>EPS |
| general_and_admin_expense | GROUP_edgar8kfs | This variable represents the General and Administrative Expenses as reported in a company's Form 8-K filings with the SEC. These expenses include costs related to the overall administration of the business, such as salaries, office supplies, and utilities. | 2D | single | Fundamental | — | Yes | 1873<br>71<br>—<br>-5348<br>2300000000<br>General and Administrative Expense |
| income_tax_expenses | GROUP_edgar8kfs | This variable represents the Income Tax Expenses (or Credits) as reported in a company's Form 8-K filings with the SEC. It includes both expenses incurred and any tax credits received during the reporting period, specifically focusing on income taxes resulting from federal, local, or foreign income, including deferred income taxes. | 2D | single | Fundamental | — | Yes | 2376<br>73.28<br>—<br>-2970000<br>5110000<br>Income Tax Expenses (Credits) |
| interest_expense | GROUP_edgar8kfs | This variable represents the Interest Expense as reported in a company's Form 8-K filings with the SEC. It reflects the cost incurred by the company for borrowed funds during the reporting period. | 2D | single | Fundamental | — | Yes | 1433<br>83.129032<br>—<br>-609857<br>13800000<br>Interest Expense |
| net_interest_expense | GROUP_edgar8kfs | This variable represents the Net Interest Expense as reported in a company's Form 8-K filings with the SEC. It reflects the total interest expense incurred by the company minus any interest income earned during the reporting period. | 2D | single | Fundamental | — | Yes | 518<br>96.847368<br>—<br>-29235<br>125000000<br>Net Interest Expense |
| operating_income | GROUP_edgar8kfs | This variable represents the Operating Income or Loss as reported in a company's Form 8-K filings with the SEC. It reflects the profit or loss generated from the company's core business operations, excluding any income derived from non-operating activities such as investments or sales of assets. | 2D | single | Fundamental | — | Yes | 2068<br>71.414634<br>—<br>-254000000<br>1740000000<br>Operating Income or Loss |
| operating_profits_discontinued_operations | GROUP_edgar8kfs | This variable represents the operating (trading) profits generated from discontinued operations as reported in a company's Form 8-K filings with the SEC. It reflects the financial performance of segments of the business that are no longer active. | 2D | single | Fundamental | — | Yes | 176<br>376.285714<br>—<br>-19156<br>1730000<br>Operating profits from discontinued operations |
| personnel_expenses | GROUP_edgar8kfs | This variable represents the total personnel expenses reported in a company's Form 8-K filings with the SEC. It includes all costs associated with employee compensation, benefits, and related expenses. | 2D | single | Fundamental | — | Yes | 302<br>69.571429<br>—<br>-6650000<br>64400000<br>Personnel Expenses |
| research_and_development_expense | GROUP_edgar8kfs | This variable represents the Research and Development (R&D) Expense as reported in a company's Form 8-K filings with the SEC. It reflects the costs incurred in the development of new products or services and improvements to existing offerings. | 2D | single | Fundamental | — | Yes | 776<br>72.900974<br>—<br>-999<br>732000000<br>R&D Expense |
| diluted_weighted_average_shares | GROUP_edgar8kfs | This variable represents the Diluted Weighted Average Shares outstanding, which accounts for all potential shares that could be created through the conversion of convertible securities, stock options, and other dilutive instruments, as reported in a company's Form 8-K filings with the SEC. | 2D | single | Fundamental | CAX_ADJ_MUL_D1 | Yes | 1749<br>81.027778<br>—<br>-34<br>1020000000<br>Diluted Weighted Average Shares |
| total_operating_expenses | GROUP_edgar8kfs | This variable represents the Total Operating Expenses as reported in a company's Form 8-K filings with the SEC. It includes all costs associated with the normal operations of the business, excluding non-operating expenses. | 2D | single | Fundamental | — | Yes | 870<br>74.921053<br>—<br>-2217<br>46100000<br>Total Operating Expenses |
| minority_non_controlling_interests_credits | GROUP_edgar8kfs | This variable represents the credits associated with Minority or Non-Controlling Interests as reported in a company's Form 8-K filings with the SEC. These credits reflect the portion of equity in a subsidiary not attributable to the parent company, indicating the financial interests of minority shareholders. | 2D | single | Fundamental | — | Yes | 423<br>126.461538<br>—<br>-1698<br>123094<br>Minority/Non-Controlling Interests (Credits) |
| minority_non_controlling_interest | GROUP_edgar8kfs | This variable represents the value of Minority or Non-Controlling Interest as reported in a company's Form 8-K filings with the SEC. It reflects the portion of equity ownership in a subsidiary not attributable to the parent company, indicating the interests of minority shareholders in the subsidiary's net assets. | 2D | single | Fundamental | — | Yes | 475<br>100.675698<br>—<br>-410.26<br>348000000<br>Minority/Non-Controlling Interest |
| net_income | GROUP_edgar8kfs | This variable represents the Net Income or Net Profit (Loss) as reported in a company's Form 8-K filings with the SEC. It reflects the total earnings of the company after all expenses, taxes, and costs have been deducted from total revenue. | 2D | single | Fundamental | — | Yes | 2585<br>70.692857<br>—<br>-476000000<br>1540000000<br>Net Income/Net Profit (Losses) |
| net_income_before_minority_interest | GROUP_edgar8kfs | This variable represents the Net Income Before Minority (Non-controlling) Interest as reported in a company's Form 8-K filings with the SEC. It reflects the total income attributable to the shareholders before accounting for the share of income that is attributable to minority interests. | 2D | single | Fundamental | — | Yes | 2531<br>71.24<br>—<br>-476000000<br>1540000000<br>Net Income Before Minority Interest |
| net_interest_income | GROUP_edgar8kfs | This variable represents the Net Interest Income as reported in a company's Form 8-K filings with the SEC. Net Interest Income is the difference between the revenue generated from interest-bearing assets and the expenses associated with paying interest on liabilities. | 2D | single | Fundamental | — | Yes | 402<br>97.178571<br>—<br>-1866<br>1180000<br>Net Interest Income |
| net_interest_income_after_provision | GROUP_edgar8kfs | This variable represents the Net Interest Income after provisions as reported in a company's Form 8-K filings with the SEC. It reflects the income generated from interest-bearing assets after accounting for provisions for loan losses. | 2D | single | Fundamental | — | Yes | 202<br>73.545455<br>—<br>-3617<br>1150000<br>Net Interest Income after provisions |
| non_current_liabilities | GROUP_edgar8kfs | This variable represents the total amount of non-current liabilities as reported in a company's Form 8-K filings with the SEC. Non-current liabilities are obligations that are not due to be settled within one year or within the company's operating cycle, whichever is longer. | 2D | single | Fundamental | — | Yes | 220<br>83.137931<br>—<br>0<br>217000000<br>Non-Current Liabilities |
| non_interest_expense | GROUP_edgar8kfs | This variable represents the Non-Interest Expense as reported in a company's Form 8-K filings with the SEC. Non-Interest Expenses include all expenses incurred by the company that are not related to interest payments, such as operating expenses, administrative costs, salaries, employee benefits, occupancy expenses, depreciation, and marketing costs. | 2D | single | Fundamental | — | Yes | 248<br>69.478261<br>—<br>-843.3<br>1230000<br>Non-Interest Expense |
| non_interest_income | GROUP_edgar8kfs | This variable represents the Non-Interest Income reported in a company's Form 8-K filings with the SEC. Non-Interest Income includes all income generated by a financial institution that is not derived from interest on loans or investments, such as fees, commissions, and other revenue sources. | 2D | single | Fundamental | — | Yes | 244<br>68.668421<br>—<br>-2191<br>851506<br>Non-Interest Income |
| other_assets | GROUP_edgar8kfs | This variable represents the total value of other assets as reported in a company's Form 8-K filings with the SEC. This category includes assets that do not fall under standard classifications such as cash, receivables, or inventory, and may encompass various types of investments or intangible assets. | 2D | single | Fundamental | — | Yes | 1489<br>74.820513<br>—<br>-82<br>3370000<br>Other Assets |
| pre_tax_income | GROUP_edgar8kfs | This variable represents the Pre-Tax Income as reported in a company's Form 8-K filings with the SEC. Pre-Tax Income is calculated as total revenue minus total expenses, excluding taxes. | 2D | single | Fundamental | — | Yes | 1958<br>83.83871<br>—<br>-101000000<br>834000000<br>Pre-Tax Income |
| sales_revenue_turnover | GROUP_edgar8kfs | This variable represents the revenue generated by a company as reported in its Form 8-K filings with the SEC. It reflects the total sales revenue over a specified period, indicating the company's ability to generate income from its operations. | 2D | single | Fundamental | — | Yes | 1275<br>73.307692<br>—<br>-14900000<br>1610000000<br>Sales Revenue |
| tangible_equity | GROUP_edgar8kfs | This variable represents the Tangible Equity as reported in a company's Form 8-K filings with the SEC. Tangible Equity is calculated as total equity minus intangible assets, providing a measure of the company's net worth based solely on its tangible assets. | 2D | single | Fundamental | — | Yes | 8<br>279.013636<br>—<br>0<br>174879<br>Tangible Equity |
| total_liabilities_and_equity | GROUP_edgar8kfs | This variable represents the total liabilities and equity as reported in a company's Form 8-K filings with the SEC. It encompasses all financial obligations and the shareholders' equity, providing a comprehensive view of the company's financial position. | 2D | single | Fundamental | — | Yes | 1854<br>74.820513<br>—<br>-3537<br>851000000<br>Total Liabilities and Equity |
| total_shareholders_equity | GROUP_edgar8kfs | This variable represents the Total Shareholders' Equity as reported in a company's Form 8-K filings with the SEC. It reflects the net assets owned by shareholders, calculated as total assets minus total liabilities. | 2D | single | Fundamental | — | Yes | 1870<br>77.260135<br>—<br>-523123<br>597000000<br>Total Shareholders' Equity |
| working_capital_changes | GROUP_edgar8kfs | This variable represents the changes in Working Capital as reported in a company's Form 8-K filings with the SEC, reflecting cash flow impacts from operational activities. Changes in Working Capital are calculated as the difference between current assets and current liabilities, indicating how operational activities affect cash flow. | 2D | single | Fundamental | — | Yes | 24<br>172.058824<br>—<br>-1216<br>14314<br>Changes in Working Capital |
| accounts_receivable_growth_pct | GROUP_edgar8kfs_ratio_derived | This variable represents the percentage change in Accounts Receivable from the previous year to the current year, indicating the growth rate of receivables over that period. | 2D | single | Fundamental | — | Yes | 268<br>50.6<br>—<br>-100<br>151319.39<br>Accounts Receivable Growth |
| ann_return_on_equity | GROUP_edgar8kfs_ratio_derived | This variable measures the annual return on equity (ROE) expressed as a percentage, assessing a company's profit in relation to the equity invested by shareholders. It provides insight into how effectively a company is using shareholders' funds to generate profit. | 2D | single | Fundamental | — | Yes | 1312<br>50.6<br>—<br>-2520000<br>20827.96<br>Return on Equity (ROE) |
| non_cash_working_capital | GROUP_edgar8kfs_ratio_derived | This variable represents the company's non-cash working capital, calculated as Current Assets minus Cash and Current Liabilities. It provides insight into the liquidity available for operational needs, excluding cash holdings. | 2D | single | Fundamental | — | Yes | 2002<br>50.6<br>—<br>-53700000<br>19600000<br>non-cash working capital |
| cash_and_equivalents_to_total_liabilities_pct | GROUP_edgar8kfs_ratio_derived | This variable represents the ratio of cash and cash equivalents to total liabilities, expressed as a percentage. It provides insight into a company's liquidity position relative to its total obligations as reported in Form 8-K filings with the SEC. | 2D | single | Fundamental | — | Yes | 2066<br>50.6<br>—<br>-87131.58<br>90156.83<br>Cash and cash equivalents to total liabilities ratio |
| cash_and_short_term_investments | GROUP_edgar8kfs_ratio_derived | This variable includes cash and liquid securities that can be quickly converted into cash at a reasonable price. It is calculated as the sum of Cash & Near Cash Items, Marketable Securities & Short-Term Investments, and Long-Term Marketable Securities. | 2D | single | Fundamental | — | Yes | 2740<br>50.6<br>—<br>-2150.47<br>198000000<br>Cash and Short-Term Investments |
| cash_flow_growth | GROUP_edgar8kfs_ratio_derived | Cash Flow Growth is calculated as the percentage change in Cash Flow from Operations, using the formula: [(Cash Flow from Operations Current Period - Cash Flow from Operations Same Period Prior Year) / abs(Cash Flow from Operations Same Period Prior Year)] * 100. This metric indicates the growth rate of cash flow generated from operations compared to the same period in the previous year. | 2D | single | Fundamental | — | Yes | 1560<br>50.6<br>—<br>-1480000000<br>549000000<br>Cash Flow Growth |
| cash_flow_per_share | GROUP_edgar8kfs_ratio_derived | This variable measures a firm's financial strength by representing the net cash generated by the firm on a per share basis. It provides insight into the company's ability to generate cash relative to its outstanding shares, which is crucial for assessing liquidity and operational efficiency. | 2D | single | Fundamental | CAX_ADJ_DIV_D1 | Yes | 1190<br>50.6<br>—<br>-4130000<br>16700000<br>Cash Flow Per Share |
| cash_flow_to_total_liabilities | GROUP_edgar8kfs_ratio_derived | This variable represents the ratio of cash flow to total liabilities, indicating the company's ability to cover its liabilities with its cash flow. A higher ratio suggests better financial health and liquidity. | 2D | single | Fundamental | — | Yes | 1271<br>50.6<br>—<br>-1170000<br>1100000<br>Cash Flow to Total Liabilities Ratio |
| cash_generation_to_cash_requirements_ratio | GROUP_edgar8kfs_ratio_derived | This ratio measures the cash generated from operations relative to the cash paid for operations during the specified period. It provides insight into a company's operational efficiency and liquidity by comparing cash inflows from operational activities to cash outflows required for those activities. | 2D | single | Fundamental | — | Yes | 1295<br>50.6<br>—<br>-15600000<br>6654.06<br>Cash Generation to Cash Requirements Ratio |
| cash_ratio | GROUP_edgar8kfs_ratio_derived | The Cash Ratio is a liquidity metric calculated by dividing the sum of Cash and Near Cash Items plus Marketable Securities by Current Liabilities. This ratio measures a company's ability to cover its short-term obligations with its most liquid assets. | 2D | single | Fundamental | — | Yes | 2030<br>50.6<br>—<br>-229.95<br>598794.81<br>Cash Ratio |
| cash_and_marketable_securities_per_share | GROUP_edgar8kfs_ratio_derived | This variable represents the amount of cash and marketable securities available per share, as reported in a company’s Form 8-K filings with the SEC. | 2D | single | Fundamental | CAX_ADJ_DIV_D1 | Yes | 2740<br>25.3<br>—<br>-97.55<br>5620000<br>Cash and Marketable Securities per Share |
| cash_and_investments_to_current_assets_pct | GROUP_edgar8kfs_ratio_derived | This variable represents the percentage of cash and near cash items, along with marketable securities, relative to total current assets. It is calculated using the formula: ((Cash & Near Cash Items + Marketable Securities) / Current Assets) * 100. | 2D | single | Fundamental | — | Yes | 2021<br>50.6<br>—<br>-65.83<br>32402.37<br>Cash and Near Cash Investments to Current Assets Ratio |
| cash_to_total_assets_ratio | GROUP_edgar8kfs_ratio_derived | This variable represents the ratio of cash and near-cash assets to total assets, indicating the percentage of total assets that are liquid or easily convertible to cash. This metric helps assess a company's liquidity position and financial health. | 2D | single | Fundamental | — | Yes | 2604<br>50.6<br>—<br>-78833.34<br>261.04<br>Cash to Total Assets Ratio |
| free_cash_flow | GROUP_edgar8kfs_ratio_derived | This variable measures financial performance by calculating Free Cash Flow, which is derived from operating cash flow minus capital expenditures. It reflects the cash available to the company after maintaining or expanding its asset base, indicating the company's ability to generate cash after accounting for necessary investments. | 2D | single | Fundamental | — | Yes | 1745<br>50.6<br>—<br>-23762<br>39600000<br>Free Cash Flow |
| cash_from_operations_to_sales_pct | GROUP_edgar8kfs_ratio_derived | This variable measures the percentage of Cash Flow from Operations relative to Sales, indicating the efficiency of a company's operational cash generation compared to its revenue. | 2D | single | Fundamental | — | Yes | 1039<br>50.6<br>—<br>-7780000<br>25600000<br>Cash Flow from Operations to Sales ratio |
| cash_from_operations_to_total_debt | GROUP_edgar8kfs_ratio_derived | This variable represents the ratio of Trailing 12-month Cash From Operations to the total of Short- and Long-Term Borrowings. It provides insight into a company's ability to cover its debt obligations with cash generated from operations over the past year. | 2D | single | Fundamental | — | Yes | 961<br>50.6<br>—<br>-10478.77<br>2080000<br>Cash From Operations to Total Debt Ratio |
| current_assets_to_total_assets_ratio | GROUP_edgar8kfs_ratio_derived | This ratio measures the percentage of total current assets relative to total assets, providing insight into the liquidity position of a company as reported in its Form 8-K filings with the SEC. | 2D | single | Fundamental | — | Yes | 1997<br>50.6<br>—<br>0<br>1.28<br>Current Assets to Total Assets Ratio |
| debt_to_market_cap | GROUP_edgar8kfs_ratio_derived | This variable represents the ratio of a company's total debt to its market capitalization, providing a measure of financial leverage relative to the company's market size. It is calculated by dividing Total Debt by Market Capitalization. | 2D | single | Fundamental | — | Yes | 1275<br>1.016064257<br>—<br>-0.26<br>219.33<br>Debt to Market Capitalization Ratio |
| ebit_margin | GROUP_edgar8kfs_ratio_derived | This variable represents the EBIT (Earnings Before Interest and Taxes) margin, a key profitability metric calculated as the ratio of Trailing 12 Months Operating Income (or Loss) to Trailing 12 Months Net Sales, expressed as a percentage. It indicates how efficiently a company generates profit from its sales before accounting for interest and taxes. | 2D | single | Fundamental | — | Yes | 1360<br>31.625<br>—<br>-7790000<br>129029.42<br>EBIT Margin |
| ebit_to_net_sales_ratio | GROUP_edgar8kfs_ratio_derived | This variable represents the EBIT (Earnings Before Interest and Taxes) margin of the company, calculated as EBIT divided by net sales. It indicates the company's operational profitability relative to its sales revenue. | 2D | single | Fundamental | — | Yes | 1393<br>50.6<br>—<br>-2430000<br>20994.54<br>EBIT margin |
| ebit_year_over_year_growth | GROUP_edgar8kfs_ratio_derived | This variable represents the percentage change in Earnings Before Interest and Taxes (EBIT) from the previous year to the current year, indicating the growth rate of EBIT over a one-year period. | 2D | single | Fundamental | — | Yes | 2143<br>50.6<br>—<br>-1680000000<br>276000000<br>EBIT Year-Over-Year Growth |
| ebitda_growth_pct | GROUP_edgar8kfs_ratio_derived | This variable represents the percentage change in Earnings Before Interest, Taxes, Depreciation, and Amortization (EBITDA) from the previous year to the current year. It provides insight into the company's operational performance and profitability over the specified period. | 2D | single | Fundamental | — | Yes | 2153<br>50.6<br>—<br>-88600000<br>276000000<br>EBITDA Growth |
| ebitda_margin | GROUP_edgar8kfs_ratio_derived | This variable represents the percentage margin of trailing twelve-month Earnings Before Interest, Taxes, Depreciation, and Amortization (EBITDA) divided by the trailing twelve-month Sales. It provides insight into a company's operational profitability relative to its sales over the past year. | 2D | single | Fundamental | — | Yes | 1361<br>31.625<br>—<br>-7790000<br>5700000<br>EBITDA Margin |
| ebitda_per_diluted_share | GROUP_edgar8kfs_ratio_derived | This variable represents Earnings Before Interest, Taxes, Depreciation, and Amortization (EBITDA) calculated on a per diluted share basis, as reported in a company’s Form 8-K filings with the SEC. | 2D | single | Fundamental | CAX_ADJ_DIV_D1 | Yes | 1567<br>50.6<br>—<br>-2160000<br>9440000<br>EBITDA per diluted share |
| ebitda_to_revenue_pct | GROUP_edgar8kfs_ratio_derived | This variable measures the relationship between Earnings Before Interest, Taxes, Depreciation, and Amortization (EBITDA) and Revenue, expressed as a percentage. It provides insight into a company's operational efficiency by indicating how much of its revenue is converted into EBITDA. | 2D | single | Fundamental | — | Yes | 1393<br>50.6<br>—<br>-2430000<br>26100000<br>EBITDA to Revenue ratio |
| eps_growth | GROUP_edgar8kfs_ratio_derived | This variable represents the percentage change in Earnings Per Share (EPS) before extraordinary items, comparing the current period to the same period in the prior year. It indicates the growth rate of a company's earnings, providing insight into its financial performance over time. | 2D | single | Fundamental | — | Yes | 2539<br>50.6<br>—<br>-63945.74<br>33457.14<br>EPS Growth |
| free_cash_flow_per_share | GROUP_edgar8kfs_ratio_derived | This variable measures a company's financial flexibility by calculating Free Cash Flow per Share. It is determined by dividing the total free cash flow by the weighted average number of shares outstanding, providing insight into the cash available for distribution to shareholders after capital expenditures. | 2D | single | Fundamental | CAX_ADJ_DIV_D1 | Yes | 1213<br>50.6<br>—<br>-5317.64<br>9100000<br>Free Cash Flow per Share |
| income_tax_expense_year_growth_pct | GROUP_edgar8kfs_ratio_derived | This variable represents the percentage change in income tax expense from the previous year to the current year, indicating how the company's tax obligations have evolved over the specified period. | 2D | single | Fundamental | — | Yes | 2325<br>50.6<br>—<br>-96900000<br>18200000000<br>Income Tax Expense Growth |
| interest_expense_year_growth_pct | GROUP_edgar8kfs_ratio_derived | This variable represents the percentage change in interest expense from the previous year to the current year, indicating how much interest costs have increased or decreased over the year. | 2D | single | Fundamental | — | Yes | 1321<br>50.6<br>—<br>-388595.59<br>95800000<br>Interest Expense Year-over-Year Growth |
| inventory_to_current_assets_pct | GROUP_edgar8kfs_ratio_derived | This variable measures the percentage of inventories relative to total current assets, indicating the proportion of current assets that are tied up in inventory. | 2D | single | Fundamental | — | Yes | 1222<br>50.6<br>—<br>0<br>95.39<br>Inventory to Current Assets Ratio |
| inventory_to_current_assets_ratio | GROUP_edgar8kfs_ratio_derived | This variable measures the percentage of inventories relative to total current assets, providing insight into the proportion of current assets that are tied up in inventory. | 2D | single | Fundamental | — | Yes | 1222<br>50.6<br>—<br>0<br>95.39<br>Inventory to Current Assets Ratio |
| inventory_to_total_assets_ratio | GROUP_edgar8kfs_ratio_derived | This variable represents the ratio of inventories to total assets, measuring the percentage of a company's assets that are held in inventory. It provides insight into how much of the company's resources are tied up in inventory relative to its overall asset base. | 2D | single | Fundamental | — | Yes | 1245<br>50.6<br>—<br>0<br>87.65<br>Inventory to Total Assets Ratio |
| inventory_growth_pct_change | GROUP_edgar8kfs_ratio_derived | This variable represents the percentage change in inventory levels from the previous year to the current year, indicating how inventory has increased or decreased over the specified period. | 2D | single | Fundamental | — | Yes | 1183<br>50.6<br>—<br>-100<br>368624.22<br>Inventory Growth Percentage Change |
| net_change_long_term_debt | GROUP_edgar8kfs_ratio_derived | This variable represents the year-on-year change in Long Term Debt as reported in a company’s Form 8-K filings with the SEC, comparing the current year's Long Term Debt to that of the prior year. | 2D | single | Fundamental | — | Yes | 1127<br>50.6<br>—<br>-189283.91<br>236913<br>Net Change in Long Term Debt |
| net_debt | GROUP_edgar8kfs_ratio_derived | This variable represents the net debt of a company as reported in its Form 8-K filings with the SEC. It is calculated by subtracting a company's cash and cash equivalents from its total liabilities, providing insight into the company's overall debt situation. | 2D | single | Fundamental | — | Yes | 1310<br>50.6<br>—<br>-344387<br>466600.31<br>net debt |
| net_debt_to_ebitda | GROUP_edgar8kfs_ratio_derived | This variable measures a company's ability to pay off its net debt using its earnings before interest, taxes, depreciation, and amortization (EBITDA). A lower ratio indicates better financial health and greater capacity to manage debt obligations, with a typical healthy ratio being below 3.0, though this can vary by industry. | 2D | single | Fundamental | — | Yes | 1122<br>50.6<br>—<br>-800.07<br>4956.6<br>Net Debt to EBITDA Ratio |
| net_debt_to_ebitda_after_capex | GROUP_edgar8kfs_ratio_derived | This leverage ratio indicates a company's ability to pay off its net debt using operating earnings after accounting for capital expenditures (CAPEX). It provides insight into the financial health and leverage of the company, showing how well earnings can cover net debt obligations post-investment in capital assets. | 2D | single | Fundamental | — | Yes | 1122<br>50.6<br>—<br>-559.29<br>4956.6<br>Net Debt to EBITDA after CAPEX |
| net_debt_to_shareholders_equity | GROUP_edgar8kfs_ratio_derived | This variable represents the ratio of net debt to shareholders' equity, providing insight into a company's financial leverage and capital structure as reported in its Form 8-K filings with the SEC. | 2D | single | Fundamental | — | Yes | 997<br>50.6<br>—<br>-2725.68<br>417.68<br>Net Debt to Shareholders' Equity Ratio |
| net_income_growth_pct | GROUP_edgar8kfs_ratio_derived | This variable represents the percentage change in net income, calculated by comparing the current period's net income to that of the same period in the prior year. | 2D | single | Fundamental | — | Yes | 2659<br>50.6<br>—<br>-653000000<br>40900000000<br>Net Income Growth |
| net_income_per_employee | GROUP_edgar8kfs_ratio_derived | This variable represents the ratio of net income to the number of employees, providing a measure of profitability on a per-employee basis as reported in a company’s Form 8-K filings with the SEC. | 2D | single | Fundamental | — | Yes | 2534<br>42.16666667<br>—<br>-2593.58<br>87482.28<br>net income per employee |
| normalized_roe | GROUP_edgar8kfs_ratio_derived | This variable represents the normalized Return on Equity (ROE), calculated using the formula: (Trailing 12 Month Basic Earnings Per Share from Continuing Operations divided by Book Value per Share) multiplied by 100. This metric provides insight into a company's profitability relative to its equity base over the trailing twelve months. | 2D | single | Fundamental | — | Yes | 2095<br>25.3<br>—<br>-3244.3<br>9569.71<br>Normalized Return on Equity (ROE) |
| operating_income_growth | GROUP_edgar8kfs_ratio_derived | This variable represents the percentage change in operating income, calculated by comparing the current period's operating income to that of the same period in the prior year. | 2D | single | Fundamental | — | Yes | 2143<br>50.6<br>—<br>-1680000000<br>276000000<br>Operating Income Growth |
| operating_income_per_share | GROUP_edgar8kfs_ratio_derived | This variable measures a firm's profitability by calculating Operating Income per Share, excluding non-operating expenses such as interest and taxes. It provides insight into the core operational efficiency of the company on a per-share basis, allowing for better comparison among firms. | 2D | single | Fundamental | CAX_ADJ_DIV_D1 | Yes | 1507<br>50.6<br>—<br>-2750000<br>7580000<br>Operating Income per Share |
| operating_income_to_current_liabilities | GROUP_edgar8kfs_ratio_derived | This variable represents the ratio of Operating Income to Current Liabilities, providing insight into a company's ability to cover its short-term obligations with its operating income. | 2D | single | Fundamental | — | Yes | 1925<br>50.6<br>—<br>-10756.91<br>41255.85<br>Operating Income to Current Liabilities Ratio |
| operating_income_to_long_term_debt | GROUP_edgar8kfs_ratio_derived | This variable represents the ratio of Operating Income to Long Term Debt, providing insight into a company's ability to cover its long-term debt obligations with its operating income. | 2D | single | Fundamental | — | Yes | 1081<br>50.6<br>—<br>-7799.5<br>110075.73<br>Operating Income to Long Term Debt ratio |
| operating_income_to_total_debt | GROUP_edgar8kfs_ratio_derived | This variable represents the ratio of Operating Income to Total Debt, calculated as Operating Income divided by the sum of Short Term Debt and Long Term Debt. This metric provides insight into a company's ability to cover its total debt obligations with its operating income. | 2D | single | Fundamental | — | Yes | 1082<br>50.6<br>—<br>-7799.5<br>104842.62<br>Operating Income to Total Debt Ratio |
| operating_margin | GROUP_edgar8kfs_ratio_derived | This variable represents the Operating Margin, a financial metric used to assess a company's pricing strategy and operating efficiency, expressed as a percentage. It is calculated by dividing Operating Income (or Losses) by Total Revenue and multiplying by 100. | 2D | single | Fundamental | — | Yes | 1393<br>50.6<br>—<br>-2430000<br>20994.54<br>Operating Margin |
| pretax_income_per_share | GROUP_edgar8kfs_ratio_derived | This variable represents the ratio of pre-tax income calculated on a per-share basis, providing insight into a company's profitability before tax obligations are considered. | 2D | single | Fundamental | CAX_ADJ_DIV_D1 | Yes | 1491<br>50.6<br>—<br>-3450000<br>7120000<br>Pre-tax income per share |
| pretax_income_year_growth_pct | GROUP_edgar8kfs_ratio_derived | This variable represents the percentage change in pre-tax income from the previous year to the current year, indicating the growth rate of a company's earnings before tax over a one-year period. | 2D | single | Fundamental | — | Yes | 1937<br>50.6<br>—<br>-279000000<br>295870<br>Pre-tax income growth rate |
| pretax_margin | GROUP_edgar8kfs_ratio_derived | This variable represents a company's pretax margin, calculated as earnings before tax expressed as a percentage of total sales or revenues. It provides insight into the profitability of a company before accounting for tax expenses. | 2D | single | Fundamental | — | Yes | 1285<br>50.6<br>—<br>-2000000<br>7580000<br>Pretax Margin |
| profit_margin | GROUP_edgar8kfs_ratio_derived | This variable measures the company's profitability by comparing the amount of revenue retained as income during the period. It is calculated as (Net Income / Revenue) * 100, expressed as a percentage. | 2D | single | Fundamental | — | Yes | 1601<br>50.6<br>—<br>-2340000<br>23800000<br>Profit Margin |
| price_to_tangible_book_value_per_share | GROUP_edgar8kfs_ratio_derived | This variable represents the Price to Net Tangible Assets per Share ratio, which compares the stock price to the tangible book value per share. It is a financial metric used to assess the valuation of a company's tangible assets relative to its market price. | 2D | single | Fundamental | — | Yes | 2231<br>1.016064257<br>—<br>-11.89<br>105.84<br>Price to Tangible Book Value per Share |
| quick_ratio | GROUP_edgar8kfs_ratio_derived | This variable represents the Quick Ratio, a financial metric that indicates a company's ability to meet its short-term liabilities using its most liquid assets. It is calculated as the sum of Cash and Near Cash, Short Term Investments, and Accounts Receivable divided by Current Liabilities. | 2D | single | Fundamental | — | Yes | 2031<br>50.6<br>—<br>-2.3<br>792000000<br>Quick Ratio |
| reinvested_earnings | GROUP_edgar8kfs_ratio_derived | This variable represents the amount of net income (or loss) available for reinvestment after deducting total preferred and common dividends. It reflects the earnings retained in the company for growth and expansion purposes. | 2D | single | Fundamental | — | Yes | 1689<br>50.6<br>—<br>-33946<br>30700000<br>Reinvested Earnings |
| retained_earnings_to_total_liabilities_and_equity | GROUP_edgar8kfs_ratio_derived | This variable represents the ratio of retained earnings and other equity to total liabilities and equity, providing insight into a company's financial leverage and equity structure as reported in Form 8-K filings with the SEC. The term 'other equity' includes components such as additional paid-in capital and accumulated other comprehensive income, which are essential for understanding the overall equity position of the company. | 2D | single | Fundamental | — | Yes | 972<br>50.6<br>—<br>-2.17<br>2.51<br>Retained earnings and other equity |
| return_on_equity | GROUP_edgar8kfs_ratio_derived | This variable measures a corporation's profitability by indicating how much profit a company generates with the money shareholders have invested, expressed as a percentage. It reflects the efficiency of the company in utilizing equity to generate earnings. | 2D | single | Fundamental | — | Yes | 2175<br>50.6<br>—<br>-20900000<br>57800000<br>Return on Equity (ROE) |
| return_on_assets | GROUP_edgar8kfs_ratio_derived | This variable represents the Return on Assets (ROA), indicating how profitable a company is relative to its total assets, expressed as a percentage. It is calculated as: (Trailing 12-Month Net Income / Average Total Assets) * 100. For the adjusted value that excludes the impact of abnormal items, please reference 'Return on Assets Adjusted' (F1170 RETURN_ON_ASSETS_ADJUSTED). | 2D | single | Fundamental | — | Yes | 2578<br>50.6<br>—<br>-6050000<br>14700000<br>Return On Assets (ROA) |
| roa_based_on_bottom_eps | GROUP_edgar8kfs_ratio_derived | This variable represents the Return on Assets (ROA) calculated based on the bottom-line Earnings Per Share (EPS), expressed as a percentage. It measures how effectively a company is using its assets to generate earnings, specifically focusing on net income derived from the bottom EPS. The calculation is done using the formula: Net Income / Average Total Assets * 100. | 2D | single | Fundamental | — | Yes | 2561<br>50.6<br>—<br>-525071.88<br>6500000<br>ROA based on bottom EPS |
| sales_to_cash_ratio | GROUP_edgar8kfs_ratio_derived | This variable represents the cash and near-cash turnover ratio, which measures how effectively a company is utilizing its cash resources in relation to its sales. A higher ratio indicates better efficiency in converting cash into sales revenue. | 2D | single | Fundamental | — | Yes | 1488<br>50.6<br>—<br>-12900000<br>3570000<br>Cash and near-cash turnover ratio |
| other_assets_turnover_ratio | GROUP_edgar8kfs_ratio_derived | The Other Assets Turnover Ratio measures the efficiency with which a company utilizes its other assets to generate revenue. It is calculated by dividing total sales by the value of other assets, providing insight into how effectively the company is leveraging its non-core assets to produce income. | 2D | single | Fundamental | — | Yes | 831<br>50.6<br>—<br>-147.01<br>36220.82<br>Other Assets Turnover Ratio |
| total_debt | GROUP_edgar8kfs_ratio_derived | This variable represents the total debt of a company, calculated as the sum of both short-term and long-term debt as reported in its Form 8-K filings with the SEC. | 2D | single | Fundamental | — | Yes | 1275<br>50.6<br>—<br>-39605<br>466766<br>Total Debt |
| t12m_diluted_eps_continuing_operations | GROUP_edgar8kfs_ratio_derived | This variable represents the Trailing Twelve Months (T12M) Diluted Earnings Per Share (EPS) from Continuing Operations, calculated by summing the diluted EPS for the last four quarters, including adjustments for semi-annual or annual reporting periods. The term 'Adjusted' refers to modifications made to the EPS figures to account for specific factors affecting the earnings, ensuring a more accurate representation of ongoing operational performance. | 2D | single | Fundamental | CAX_ADJ_DIV_D1 | Yes | 2837<br>50.6<br>—<br>-728<br>581.25<br>T12M Diluted EPS from Continuing Operations |
| trailing_12_month_cash_flow_per_share | GROUP_edgar8kfs_ratio_derived | This variable represents the Trailing Twelve Months (TTM) Cash Flow per Share, calculated by summing the Cash Flow per Share for the last four quarters reported in a company's Form 8-K filings with the SEC. | 2D | single | Fundamental | CAX_ADJ_DIV_D1 | Yes | 1184<br>28.58333333<br>—<br>-8960000<br>62600000<br>Trailing Twelve Months Cash Flow per Share |
| trailing_12_months_cash_from_operations | GROUP_edgar8kfs_ratio_derived | This variable represents the Trailing Twelve Months (TTM) Cash From Operations, calculated by summing the Cash From Operations figures from the statement of cash flows over the last four quarters. This metric provides insight into the cash generated by a company's core operating activities over the past year. | 2D | single | Fundamental | — | Yes | 1713<br>31.625<br>—<br>-44422.85<br>66500000<br>Trailing Twelve Months Cash From Operations |
| trailing_12_month_diluted_eps | GROUP_edgar8kfs_ratio_derived | This field represents the trailing 12-month diluted Earnings Per Share (EPS) from continuing operations, providing a measure of a company's profitability over the past year, adjusted for shares outstanding. | 2D | single | Fundamental | CAX_ADJ_DIV_D1 | Yes | 2743<br>50.6<br>—<br>-728<br>621.97<br>Trailing 12-Month Diluted EPS |
| trailing_12_month_operating_margin_pct | GROUP_edgar8kfs_ratio_derived | This variable represents the Trailing 12-Month Operating Margin, calculated by dividing the Trailing 12-Month Operating Income by Trailing 12-Month Net Sales and multiplying the result by 100 to express it as a percentage. | 2D | single | Fundamental | — | Yes | 1360<br>31.625<br>—<br>-7790000<br>129029.42<br>Trailing 12-Month Operating Margin |
| earnings_yield | GROUP_edgar8kfs_ratio_derived_d1 | This field represents the Earnings Yield, calculated as the reciprocal of the Price-to-Earnings (P/E) ratio, indicating the earnings generated per dollar of investment in the company's stock. | 2D | single | Fundamental | — | No | 2766<br>50.6<br>—<br>-7.82<br>7.46<br>Earnings Yield |
| earnings_yield_history | GROUP_edgar8kfs_ratio_derived_d1 | This variable measures the company's earnings per share (EPS) expressed as a percentage of its current share price, providing insight into the earnings yield over time as reported in Form 8-K filings with the SEC. | 2D | single | Fundamental | — | No | 2742<br>50.6<br>—<br>-4401.24<br>745.73<br>earnings yield |
| ebit_yield | GROUP_edgar8kfs_ratio_derived_d1 | This variable measures the Earnings Before Interest and Taxes (EBIT) yield, calculated as the percentage of Trailing 12-month Operating Income per Share relative to its current Trading Price. It provides insight into the profitability of a company in relation to its market valuation. | 2D | single | Fundamental | — | No | 1487<br>31.625<br>—<br>-55163.38<br>407036.72<br>EBIT Yield |
| enterprise_value_to_market_cap_ratio | GROUP_edgar8kfs_ratio_derived_d1 | This variable represents the ratio of enterprise value (EV) to market capitalization (MKT CAP) as reported in a company's Form 8-K filings with the SEC. This ratio provides insight into the relative valuation of a company by comparing its total value (including debt and excluding cash) to its market value as determined by its stock price. | 2D | single | Fundamental | — | No | 392<br>28.11111111<br>—<br>-0.84<br>220.25<br>EV to Market Cap Ratio |
| ev_to_t12m_cash_flow | GROUP_edgar8kfs_ratio_derived_d1 | This variable represents the enterprise value (EV) as a multiple of the trailing twelve months (T12M) cash flow from operations, as reported in a company’s Form 8-K filings with the SEC. It provides insight into how the market values the company relative to its operational cash generation. | 2D | single | Fundamental | — | No | 990<br>28.11111111<br>—<br>-33209.55<br>23200000<br>EV to T12M Cash Flow |
| ev_to_t12m_ebit | GROUP_edgar8kfs_ratio_derived_d1 | This variable represents the enterprise value (EV) as a multiple of the trailing twelve months (T12M) earnings before interest and taxes (EBIT), providing a measure of the company's valuation relative to its operating performance over the past year. | 2D | single | Fundamental | — | No | 1117<br>30<br>—<br>-67937.23<br>15800000<br>EV/EBIT multiple |
| ev_to_t12m_net_income | GROUP_edgar8kfs_ratio_derived_d1 | This variable represents the ratio of Enterprise Value (EV) to Trailing 12-Month (T12M) Net Income. It is calculated by dividing the Enterprise Value by the net income over the last twelve months, providing insight into the valuation of a company relative to its earnings. | 2D | single | Fundamental | — | No | 1289<br>28.11111111<br>—<br>-54587.35<br>24000000<br>EV/Net Income ratio |
| high_price_to_earnings_ratio | GROUP_edgar8kfs_ratio_derived_d1 | This variable represents the Price-to-Earnings (P/E) ratio calculated as the stock's highest price divided by its earnings per share (EPS). It provides insight into how much investors are willing to pay per dollar of earnings, indicating the stock's valuation relative to its earnings. | 2D | single | Fundamental | — | No | 2766<br>50.6<br>—<br>-18100000000<br>13100000000<br>P/E Ratio |
| low_price_to_earnings_ratio | GROUP_edgar8kfs_ratio_derived_d1 | This variable represents the low price-to-earnings (P/E) ratio of a stock, calculated by dividing the stock's lowest price by its earnings per share (EPS). This ratio provides insight into the valuation of the stock relative to its earnings, indicating how much investors are willing to pay per dollar of earnings. | 2D | single | Fundamental | — | No | 2742<br>50.6<br>—<br>-18100000000<br>2530000000<br>Low Price-to-Earnings Ratio |
| price_to_cash_flow_ratio | GROUP_edgar8kfs_ratio_derived_d1 | The price to cash flow ratio is calculated by dividing a stock's price by its cash flow per share. This ratio is used to evaluate the relative value of a company's stock, indicating how much investors are willing to pay for each dollar of cash flow generated by the company. | 2D | single | Fundamental | — | No | 1185<br>50.6<br>—<br>-61200000<br>1270000000<br>Price to Cash Flow Ratio |
| price_to_sales_ratio | GROUP_edgar8kfs_ratio_derived_d1 | The Price to Sales (P/S) ratio is calculated by dividing a stock's last price by its sales per share. This ratio provides insight into how much investors are willing to pay for each dollar of sales, helping to assess the valuation of a company relative to its sales performance. | 2D | single | Fundamental | — | No | 1585<br>50.6<br>—<br>-329.91<br>3710000<br>Price to Sales Ratio |
| asset_to_equity_ratio | GROUP_edgar8kfs_ratio_derived2 | This variable represents the ratio of total assets to shareholders' equity, calculated by dividing total assets by total equity. This ratio provides insight into a company's financial leverage and capital structure. | 2D | single | Fundamental | — | Yes | 2112<br>50.6<br>—<br>-1020.75<br>26300000<br>Asset to Equity Ratio |
| cash_flow_to_interest_expense_ratio | GROUP_edgar8kfs_ratio_derived2 | This variable measures the ratio of cash flow from operations to total interest expenses incurred during the reporting period. It provides insight into a company's ability to cover its interest obligations with cash generated from its core operations. | 2D | single | Fundamental | — | Yes | 853<br>50.6<br>—<br>-5230000<br>9120000<br>Cash Flow to Interest Expense Ratio |
| cash_flow_to_net_income_ratio | GROUP_edgar8kfs_ratio_derived2 | This variable represents the Cash Flow to Net Income Ratio, indicating the proportion of a company's total net income that is available as cash for investing and financing ongoing business operations. A higher ratio suggests better liquidity and cash availability relative to net income. | 2D | single | Fundamental | — | Yes | 1686<br>50.6<br>—<br>-10000000000000<br>10000000000000<br>Cash Flow to Net Income Ratio |
| times_interest_earned_ratio | GROUP_edgar8kfs_ratio_derived2 | This variable represents the Times Interest Earned (TIE) ratio, also known as the Interest Coverage Ratio. It measures the number of times a company can cover its interest payments with its earnings before interest and taxes (EBT plus interest incurred). A higher ratio indicates a greater ability to meet interest obligations. | 2D | single | Fundamental | — | Yes | 1494<br>50.6<br>—<br>-1380000<br>3930000<br>Times Interest Earned (TIE) Ratio |
| ev_to_t12m_free_cash_flow | GROUP_edgar8kfs_ratio_derived2 | This variable represents the ratio of Enterprise Value (EV) to the Trailing 12 Months (T12M) Free Cash Flow. It provides insight into how the market values a company's cash generation capabilities over the past year, indicating the relative valuation of the company based on its free cash flow. The term 'Periodic' refers to the most recent reporting period, which can be quarterly, semi-annual, or annual, ensuring that the data reflects the latest available information. | 2D | single | Fundamental | — | Yes | 413<br>1.016064257<br>—<br>-10000000000000<br>10000000000000<br>EV to T12M Free Cash Flow ratio |
| free_cash_flow_to_total_debt_ttm | GROUP_edgar8kfs_ratio_derived2 | This variable represents the ratio of Free Cash Flow (FCF) to Total Debt, calculated as the trailing twelve months (T12M) free cash flow divided by the sum of short-term and long-term debt. This metric provides insight into a company's ability to cover its debt obligations with its available cash flow. | 2D | single | Fundamental | — | Yes | 1017<br>31.625<br>—<br>-13279.62<br>1580000<br>Free Cash Flow to Total Debt ratio |
| inventories_to_working_capital_pct | GROUP_edgar8kfs_ratio_derived2 | This variable measures the percentage of inventories relative to working capital, indicating the proportion of working capital that is tied up in inventory. A higher percentage may suggest potential liquidity issues, while a lower percentage may indicate more efficient working capital management. | 2D | single | Fundamental | — | Yes | 1206<br>50.6<br>—<br>0<br>1.58<br>Inventories to Working Capital Ratio |
| price_to_book_ratio | GROUP_edgar8kfs_ratio_derived2 | This variable represents the Price to Book Ratio, which is the ratio of the stock price to the book value per share. It is a financial metric used to evaluate a company's market value relative to its book value, indicating how much investors are willing to pay for each dollar of net assets. | 2D | single | Fundamental | — | Yes | 54<br>1.017667018<br>—<br>0<br>6.99<br>Price to Book Ratio |
| price_to_ebitda | GROUP_edgar8kfs_ratio_derived2 | This variable represents the Price to EBITDA ratio, calculated by dividing the market price per share by the Earnings Before Interest, Taxes, Depreciation, and Amortization (EBITDA) per share. This ratio is commonly used to evaluate a company's valuation relative to its earnings capacity, with EBITDA per share calculated on a trailing twelve-month basis where available. | 2D | single | Fundamental | — | Yes | 1613<br>1.016064257<br>—<br>-989000000<br>3530000000<br>Price to EBITDA ratio |
| price_to_free_cash_flow | GROUP_edgar8kfs_ratio_derived2 | This variable represents the Price to Free Cash Flow ratio, calculated by dividing the period-end stock price by the Trailing 12-month Free Cash Flow per share. This ratio provides insight into how much investors are willing to pay for each dollar of free cash flow generated by the company. | 2D | single | Fundamental | — | Yes | 1224<br>1.016064257<br>—<br>-130000000<br>5860000000<br>Price to Free Cash Flow ratio |
| sales_to_marketable_securities | GROUP_edgar8kfs_ratio_derived2 | This variable represents the ratio of a company's sales to its marketable securities, indicating how effectively a company is utilizing its marketable securities in relation to its sales revenue. | 2D | single | Fundamental | — | Yes | 1461<br>50.6<br>—<br>-3570000<br>12900000<br>Sales to Marketable Securities Ratio |
| sales_to_total_assets_ratio | GROUP_edgar8kfs_ratio_derived2 | This variable represents the ratio of a company's sales to its total assets, indicating how efficiently a company utilizes its assets to generate sales. It is a key financial metric used to assess asset efficiency and operational performance. | 2D | single | Fundamental | — | Yes | 1398<br>50.6<br>—<br>-751.19<br>328355.97<br>Sales to Total Assets Ratio |
| sell_and_admin_exp_to_net_sales_ratio | GROUP_edgar8kfs_ratio_derived2 | This ratio measures the efficiency of a company's management by comparing Selling and Administrative Expenses to Net Sales. It provides insight into how well a company controls its operating expenses relative to its revenue generation. | 2D | single | Fundamental | — | Yes | 1156<br>50.6<br>—<br>-21923.5<br>921688.12<br>Operating Expenses to Net Sales Ratio |
| total_debt_to_enterprise_value | GROUP_edgar8kfs_ratio_derived2 | This variable represents the ratio of Total Debt to Enterprise Value (EV) as reported in a company's Form 8-K filings with the SEC. This ratio provides insight into the company's leverage and financial risk by comparing its total debt obligations to its overall market value, including equity and debt. The data is based on the most recent reporting period, which can be quarterly, semi-annual, or annual. | 2D | single | Fundamental | — | Yes | 406<br>1.012912442<br>—<br>-0.65<br>2.57<br>Total Debt to Enterprise Value (EV) |
| days_since_last_fomc_meeting | GROUP_fomc_dates | This variable indicates the number of trading days that have elapsed since the last Federal Open Market Committee (FOMC) meeting. | 2D | single | Seasonality | — | No | 3237<br>1.033223<br>—<br>0<br>38<br>Trading days since last FOMC meeting |
| days_until_next_fomc_meeting | GROUP_fomc_dates | This variable indicates the number of trading days remaining until the next Federal Open Market Committee (FOMC) meeting, which is significant for monetary policy decisions and market expectations. | 2D | single | Seasonality | — | No | 3237<br>1.033223<br>—<br>0<br>38<br>Days until next FOMC meeting |
| close_price_last_hour | GROUP_intra1 | This variable represents the last trade price of an asset during the afternoon trading session, providing insight into the asset's value at the end of that period. | 2D | single | Technical | CAX_ADJ_DIV_D1 | Yes | 3249<br>1.187245<br>—<br>0<br>8000<br>last trade price |
| close_price_first_hour | GROUP_intra1 | The last trade price recorded after the first hour of trading in the morning session. | 2D | single | Technical | CAX_ADJ_DIV_D1 | Yes | 3249<br>1.183152<br>—<br>0<br>1260.25<br>last trade price |
| high_price_last_hour | GROUP_intra1 | The highest price of the asset during the afternoon trading session. | 2D | single | Technical | CAX_ADJ_DIV_D1 | Yes | 3249<br>1.187265<br>—<br>0<br>8000<br>high price |
| high_price_first_hour | GROUP_intra1 | This variable represents the highest price reached during the first hour of trading in the morning session. | 2D | single | Technical | CAX_ADJ_DIV_D1 | Yes | 3249<br>1.185857<br>—<br>0<br>100100<br>high price |
| information_ratio_last_hour | GROUP_intra1 | Return information ratio during the last hour of trading. | 2D | single | Technical | — | Yes | 3247<br>1.186275<br>—<br>-2.61<br>2.12<br>Investor Relations activity |
| information_ratio_first_hour | GROUP_intra1 | Return information ratio during the first hour of trading. | 2D | single | Technical | — | Yes | 3246<br>1.184392<br>—<br>-2.83<br>2.19<br>Investor Relations activity |
| low_price_last_hour | GROUP_intra1 | This variable represents the lowest price recorded during the last hour of trading, providing insight into the asset's price behavior in that period | 2D | single | Technical | CAX_ADJ_DIV_D1 | Yes | 3249<br>1.188147<br>—<br>0<br>1247.5<br>lowest price<br>2D<br>single<br>Technical<br>CAX_ADJ_DIV_D1<br>Yes<br>3249<br>1.185598<br>—<br>0<br>1242.5<br>lowest price |
| number_of_trades_last_hour | GROUP_intra1 | This variable represents the total number of trades executed during the last hour of the trading session. | 2D | single | Technical | CAX_ADJ_MUL_D1 | Yes | 3249<br>1.161616<br>—<br>0<br>449302<br>number of trades |
| number_of_trades_first_hour | GROUP_intra1 | This variable represents the total number of trades executed during the first hour of trading in the morning session. | 2D | single | Technical | CAX_ADJ_MUL_D1 | Yes | 3249<br>1.161616<br>—<br>0<br>572183<br>number of trades |
| open_price_last_hour | GROUP_intra1 | The opening price of the asset during the last hour of trading. | 2D | single | Technical | CAX_ADJ_DIV_D1 | Yes | 3249<br>1.186446<br>—<br>0<br>1271.75<br>opening price |
| open_price_first_hour | GROUP_intra1 | The opening price of the asset during the first hour of trading. | 2D | single | Technical | CAX_ADJ_DIV_D1 | Yes | 3249<br>1.186201<br>—<br>0<br>1254.75<br>opening price |
| return_last_hour | GROUP_intra1 | This variable represents the return generated during the last hour of trading, capturing the asset's performance in that specific time frame. | 2D | single | Technical | — | Yes | 3249<br>1.224014<br>—<br>-1<br>366.82<br>trading return |
| return_first_hour | GROUP_intra1 | This variable represents the return generated during the first hour of trading, capturing the performance of the asset in that initial trading period. | 2D | single | Technical | — | Yes | 3248<br>1.196356<br>—<br>-0.92<br>4472<br>trading return |
| skew_close_last_hour | GROUP_intra1 | This variable represents the skewness of asset prices during the last hour of trading, indicating the asymmetry of the price distribution in that period. | 2D | single | Technical | — | Yes | 3247<br>1.186275<br>—<br>-7.63<br>7.62<br>skewness of asset prices |
| skew_close_first_hour | GROUP_intra1 | This variable represents the skewness of asset prices during the first hour of trading, indicating the asymmetry of the price distribution in that period. | 2D | single | Technical | — | Yes | 3246<br>1.181769<br>—<br>-7.6<br>7.46<br>skewness of price |
| skew_return_last_hour | GROUP_intra1 | This variable represents the skewness of returns during the last hour of trading, indicating the asymmetry of the return distribution in that period. Skewness measures the degree to which the distribution of returns deviates from a normal distribution, providing insights into potential risks and performance characteristics during that trading hour. | 2D | single | Technical | — | Yes | 3247<br>1.186275<br>—<br>-7.62<br>7.62<br>skewness of returns |
| skew_return_first_hour | GROUP_intra1 | This variable represents the skewness of returns during the first hour of trading, indicating the asymmetry of the return distribution in that period. | 2D | single | Technical | — | Yes | 3246<br>1.184392<br>—<br>-7.61<br>7.57<br>skewness of returns |
| skew_volume_last_hour | GROUP_intra1 | This metric represents the skewness of trading volume during the last hour of the trading session, indicating the asymmetry of volume distribution in that period. | 2D | single | Technical | — | Yes | 3247<br>1.186275<br>—<br>-2.27<br>7.62<br>skewness of trading volume |
| skew_volume_first_hour | GROUP_intra1 | This metric represents the skewness of trading volume during the first hour of trading, indicating the asymmetry of volume distribution in that period. | 2D | single | Technical | — | Yes | 3246<br>1.181769<br>—<br>-2.27<br>7.62<br>skewness of volume |
| std_close_last_hour | GROUP_intra1 | This metric represents the standard deviation of closing prices during the last hour of trading, indicating the volatility of asset prices in that period. | 2D | single | Technical | CAX_ADJ_DIV_D1 | Yes | 3247<br>1.186275<br>—<br>0<br>1311.08<br>standard deviation of closing prices |
| std_close_first_hour | GROUP_intra1 | This metric represents the standard deviation of closing prices during the first hour of trading, indicating the variability of asset prices in that period. | 2D | single | Technical | CAX_ADJ_DIV_D1 | Yes | 3246<br>1.181769<br>—<br>0<br>259.03<br>standard deviation of closing prices |
| std_dev_return_last_hour | GROUP_intra1 | This metric represents the standard deviation of returns during the last hour of trading, indicating the volatility of asset price movements in that period. | 2D | single | Technical | — | Yes | 3247<br>1.186275<br>—<br>0<br>454.85<br>standard deviation of returns |
| std_dev_return_first_hour | GROUP_intra1 | This metric represents the standard deviation of returns during the first hour of trading, providing insight into the volatility of asset price movements in that period. | 2D | single | Technical | — | Yes | 3246<br>1.184392<br>—<br>0<br>624.2<br>standard deviation of returns |
| std_volume_last_hour | GROUP_intra1 | This metric represents the standard deviation of trading volume during the last hour of the trading session, indicating the variability in the number of shares traded in that period. | 2D | single | Technical | CAX_ADJ_MUL_D1 | Yes | 3247<br>1.186275<br>—<br>0<br>12400000<br>standard deviation of trading volume |
| std_volume_first_hour | GROUP_intra1 | This metric represents the standard deviation of trading volume during the first hour of trading, providing insights into the variability and liquidity of the asset in that period. | 2D | single | Technical | CAX_ADJ_MUL_D1 | Yes | 3246<br>1.181769<br>—<br>0<br>8700000<br>standard deviation of trading volume |
| volume_last_hour | GROUP_intra1 | Total trading volume during the last hour of the trading session. | 2D | single | Technical | CAX_ADJ_MUL_D1 | Yes | 3249<br>1.175695<br>—<br>0<br>437000000<br>trading volume |
| volume_first_hour | GROUP_intra1 | Total trading volume during the first hour of the trading session. | 2D | single | Technical | CAX_ADJ_MUL_D1 | Yes | 3249<br>1.169275<br>—<br>0<br>674000000<br>trading volume |
| vwap_last_hour | GROUP_intra1 | The Volume-Weighted Average Price (VWAP) calculated during the last hour of the trading session, providing an average price at which a security has traded throughout that period, weighted by volume. | 2D | single | Technical | CAX_ADJ_DIV_D1 | Yes | 3249<br>1.175453<br>—<br>0<br>1475.94<br>VWAP |
| vwap_first_hour | GROUP_intra1 | The Volume-Weighted Average Price (VWAP) calculated during the first trading hour, providing an average price that reflects the volume of trades executed in that period. | 2D | single | Technical | CAX_ADJ_DIV_D1 | Yes | 3249<br>1.169243<br>—<br>0<br>1249.01<br>VWAP |
| trading_days_until_next_earnings_announcement | GROUP_trading_days_fast | This variable indicates the number of trading days remaining until the next earnings announcement date for a company. | 2D | single | Seasonality | — | Yes | 7687<br>2.005409904<br>—<br>0<br>127<br>trading days until next earnings announcement |
| day_of_the_week | GROUP_days_to_calendar_events | This variable provides a numeric representation of the days of the week, where 1 corresponds to Monday, 2 to Tuesday, and so on through 7 for Sunday. | 2D | single | Seasonality | — | No | 3237<br>1.000353<br>—<br>1<br>5<br>Numeric representation of days of the week |
| days_since_first_trading_day_of_month | GROUP_days_to_calendar_events | This variable indicates the number of trading days that have elapsed since the first trading day of the current calendar month, with '0' representing the first trading day itself. | 2D | single | Seasonality | — | No | 3237<br>1.050093<br>0<br>0<br>22<br>Trading days since the start of the month |
| days_since_first_trading_day_of_quarter | GROUP_days_to_calendar_events | This variable indicates the number of trading days that have elapsed since the first trading day of the current calendar quarter. A value of '0' signifies that it is the first trading day of the quarter. | 2D | single | Seasonality | — | No | 3237<br>1.016158<br>0<br>0<br>63<br>Trading days since the start of the quarter |
| days_since_first_trading_day_of_year | GROUP_days_to_calendar_events | This variable indicates the number of trading days that have elapsed since the first trading day of the calendar year, with '0' representing that initial trading day. | 2D | single | Seasonality | — | No | 3237<br>1.004258<br>0<br>0<br>252<br>Trading days since the start of the year |
| days_since_last_trading_holiday | GROUP_days_to_calendar_events | This variable indicates the number of trading days that have elapsed since the last trading holiday. | 2D | single | Seasonality | — | No | 3237<br>1.000353<br>—<br>1<br>62<br>Trading days since last holiday |
| days_since_last_monthly_options_expiration | GROUP_days_to_calendar_events | This variable indicates the number of trading days that have elapsed since the last monthly options expiration date. | 2D | single | Seasonality | — | No | 3237<br>1.050464<br>0<br>0<br>24<br>Trading days since last options expiration |
| days_since_last_quarterly_options_expiration | GROUP_days_to_calendar_events | This variable indicates the number of trading days that have elapsed since the last quarterly options expiration date. | 2D | single | Seasonality | — | No | 3277<br>1.016249<br>—<br>0<br>63<br>Trading days since last quarterly options expiration |
| days_until_last_trading_day_of_month | GROUP_days_to_calendar_events | This variable indicates the number of trading days remaining until the last trading day of the current calendar month. A value of '0' signifies that today is the last trading day of the month. | 2D | single | Seasonality | — | No | 3237<br>1.050464<br>0<br>0<br>22<br>Days until last trading day of the month |
| days_until_last_trading_day_of_quarter | GROUP_days_to_calendar_events | This variable indicates the number of trading days remaining until the last trading day of the current calendar quarter. A value of '0' signifies that today is the last trading day of the quarter. | 2D | single | Seasonality | — | No | 3237<br>1.016517<br>0<br>0<br>63<br>Days until last trading day of the quarter |
| days_until_last_trading_day_of_year | GROUP_days_to_calendar_events | This variable indicates the number of trading days remaining until the last trading day of the calendar year. A value of '0' signifies that it is the last trading day of the year. | 2D | single | Seasonality | — | No | 3237<br>1.004257<br>0<br>0<br>252<br>Trading days until year-end |
| days_until_next_trading_holiday | GROUP_days_to_calendar_events | This variable indicates the number of trading days remaining until the next scheduled trading holiday in the financial markets. | 2D | single | Seasonality | — | No | 3237<br>1.000353<br>—<br>1<br>62<br>Trading days until next holiday |
| days_until_next_monthly_options_expiration | GROUP_days_to_calendar_events | This variable indicates the number of trading days remaining until the next monthly options expiration date. | 2D | single | Seasonality | — | No | 3237<br>1.050464<br>0<br>0<br>24<br>Trading days until next options expiration |
| days_until_next_quarterly_options_expiration | GROUP_days_to_calendar_events | This variable indicates the number of trading days remaining until the next quarterly options expiration date. | 2D | single | Seasonality | — | No | 3237<br>1.016517<br>0<br>0<br>63<br>Trading days until next quarterly options expiration |
| month_of_the_year | GROUP_days_to_calendar_events | This variable provides a numeric representation of the months of the year, where each month is assigned a number from 1 to 12 (e.g., 1 for January, 2 for February, etc.). | 2D | single | Seasonality | — | No | 3237<br>21.126866<br>—<br>1<br>12<br>Numeric month representation |
| quarter_of_year | GROUP_days_to_calendar_events | This variable provides a numeric representation of the quarter of the year, where 1 represents the first quarter, 2 represents the second quarter, 3 represents the third quarter, and 4 represents the fourth quarter. | 2D | single | Seasonality | — | No | 3237<br>64.340909<br>—<br>1<br>4<br>Quarter of the year |
| ret1_gld | GROUP_daily_etf_returns | This variable represents the daily returns of the GLD ETF, which tracks the price of gold bullion. The return is calculated as the percentage change in the ETF's price from one day to the next. | 2D | single | ETF | — | Yes | 3791<br>1.007968127<br>0<br>-0.03<br>0.03<br>GLD ETF |
| ret1_spx | GROUP_daily_idx_derived | This variable represents the 1-day return of the S&P 500 Index (SPX), calculated as the percentage change in the index value from the previous day's close to the current day's close. | 2D | single | Macro | — | Yes | 3237<br>1.001072<br>—<br>-0.09<br>0.12<br>1-day return of SPX |
| ret1_vix | GROUP_daily_idx_derived | This variable represents the 1-day return of the CBOE Volatility Index (VIX), which measures market expectations of near-term volatility based on S&P 500 index options. The return is calculated as the percentage change in the VIX value from one day to the next. | 2D | single | Macro | — | Yes | 3237<br>1.004663<br>—<br>-0.3<br>0.64<br>VIX |
| close_spx | GROUP_daily_idx | This variable represents the closing price of the S&P 500 Index (SPX), which is an American stock market index based on the market capitalizations of 500 large companies listed on the NYSE or NASDAQ. | 2D | single | Macro | — | Yes | 3251<br>1.001755<br>—<br>0<br>2395.96<br>SPX Closing Price |
| close_vix | GROUP_daily_idx | This variable represents the closing price of the VIX, which is the ticker symbol for the Chicago Board Options Exchange (CBOE) Volatility Index. The VIX reflects the market's expectation of 30-day volatility and is constructed using the implied volatilities of a broad range of S&P 500 index options. | 2D | single | Macro | — | Yes | 3251<br>1.005638<br>—<br>0<br>80.86<br>VIX Closing Price |
| cpi_total_all_items_us | GROUP_fred | This variable represents the Consumer Price Index (CPI) for all items in the United States, not seasonally adjusted, indicating the growth rate compared to the previous period. It reflects changes in the price level of a basket of consumer goods and services, providing insight into inflation trends. | 1D | single | Macro | — | No | —<br>1<br>—<br>0.37<br>2.97<br>CPI Growth Rate |
| cpi_all_urban_consumers | GROUP_fred | This variable represents the Consumer Price Index (CPI) for All Urban Consumers, covering all items and seasonally adjusted. The index is set to a base value of 100 for the period 1982-1984, providing a measure of inflation and changes in the cost of living over time. | 1D | single | Macro | — | No | —<br>1<br>—<br>288.66<br>301.81<br>Consumer Price Index (CPI) |
| cpi_all_urban_consumers_ex_food_energy | GROUP_fred | This variable represents the Consumer Price Index (CPI) for All Urban Consumers, excluding food and energy prices. It is seasonally adjusted and indexed to the base period of 1982-1984, where the index value is set to 100. This measure provides insight into inflation trends by focusing on core consumer prices. | 1D | single | Macro | — | No | —<br>1<br>—<br>290.45<br>305.24<br>CPI excluding food and energy |
| cpi_all_urban_consumers_purchasing_power | GROUP_fred | This variable represents the Consumer Price Index (CPI) for All Urban Consumers, indicating the purchasing power of the consumer dollar. The index is not seasonally adjusted and is based on the reference period of 1982-1984, where the index value is set to 100. | 1D | single | Macro | — | No | —<br>1<br>—<br>33.1<br>34.6<br>Consumer Price Index (CPI) |
| gdp_seasonally_adjusted_annual_rate | GROUP_fred | This variable represents the Gross Domestic Product (GDP) of the United States, expressed in billions of dollars and seasonally adjusted to reflect annual rates. It provides a comprehensive measure of the economic performance of the country. | 1D | single | Macro | — | No | —<br>1<br>—<br>24382.68<br>26132.46<br>Gross Domestic Product (GDP) |
| real_gdp_seasonally_adjusted_annual_rate | GROUP_fred | This variable represents the Real Gross Domestic Product (GDP) of the United States, adjusted for seasonal variations and expressed at an annual rate in billions of chained 2009 dollars. It reflects the total economic output, adjusted for inflation, providing a measure of the economy's performance over time. | 1D | single | Macro | — | No | —<br>1<br>—<br>19681.68<br>20198.09<br>Real GDP |
| gdp_implicit_price_deflator | GROUP_fred | This variable represents the Gross Domestic Product (GDP) implicit price deflator, which measures the level of prices of all new, domestically produced, final goods and services in an economy. The data is seasonally adjusted and indexed to 2009, where the value for that year is set to 100. | 1D | single | Macro | — | No | —<br>1<br>—<br>123.54<br>129.38<br>GDP Implicit Price Deflator |
| gdp_now_annualized_percent_change | GROUP_fred | This variable represents the GDPNow estimate, which indicates the seasonally adjusted annual rate of change in Gross Domestic Product (GDP) expressed as a percentage. It provides a real-time estimate of economic growth based on the latest available data. | 1D | single | Macro | — | No | —<br>1<br>—<br>0.67<br>3.07<br>GDPNow estimate |
| unemployment_rate_20_years_and_over | GROUP_fred | This variable represents the seasonally adjusted unemployment rate for individuals aged 20 years and over, expressed as a percentage. It provides insights into the labor market conditions for this demographic group. | 1D | single | Macro | — | No | —<br>1<br>—<br>3.1<br>3.4<br>Unemployment Rate for ages 20 and over |
| unemployment_level_seasonally_adjusted | GROUP_fred | This variable represents the seasonally adjusted unemployment level in the United States, measured in thousands of persons. It indicates the total number of individuals who are unemployed and actively seeking work, adjusted to account for seasonal fluctuations in employment patterns. | 1D | single | Macro | — | No | —<br>1<br>—<br>5670<br>6059<br>Unemployment Level |
| wti_spot_crude_oil_price | GROUP_fred | This variable represents the spot price of West Texas Intermediate (WTI) crude oil, measured in dollars per barrel and not seasonally adjusted | 1D | single | Macro | — | No | —<br>1<br>—<br>73.28<br>114.84<br>Spot Crude Oil Price (WTI) |

## Strategy and Generation Guide

### Objective and Qualification Requirements

Generate qualifying, reproducible alphas for the TrexSim competition.

| Requirement | Rule |
| --- | --- |
| Qualification IR | `ir > 0.07` in slow/OS mode |
| Correlation | At most 50% correlated with any qualified alpha already in the pool |
| Correlation override | If correlation exceeds 50%, the new alpha needs at least 20% higher `ir_tvr` than the correlated alpha |
| Score | `rank(alpha count) + rank(combined-alpha OOS performance)`; lower is better |
| Submission rate | Keep more than 2 seconds between submissions; use an approximately 2.6-second gate |
| Slow/OS quota | 100 runs per week; optimize conversion rather than generation volume |
| Fast mode | Screening only; fast results cannot be submitted |
| Slow mode | Required for qualification; slow runs auto-submit on completion |

### Metrics

- `ir` = mean daily return / standard deviation of daily return
- `tvr` = turnover = mean dollars traded / `((long + short) / 2)`
- `ir_tvr` = `ir / sqrt(tvr)`; this is used by the correlation override
- `dd` = maximum drawdown

### Language and Hard Rules

Alphas are Python expressions using NumPy and are evaluated as matrices: rows are stocks
and columns are dates. The final statement must assign `alpha`.

```python
alpha = -ts_mean((close - open) / open, 5)
```

- Make alphas dimensionless. Divide dollar-per-share or share-count signals by an appropriate price or total.
- `0` does not mean no position; use `np.nan` for no position.
- When combining signals, use `at_zero2nan(at_nan2zero(a1) + at_nan2zero(a2))`.
- Set `lookback` to at least the longest window in the expression; use `300` when uncertain.
- Never use a negative delay such as `ts_delay(x, -1)`; it introduces forward bias.
- TrexSim windows must be integers. Round fractional window arguments only, not unrelated multipliers.
- Always apply `ts_fill()` to fundamental fields because they update quarterly and are `nan` on most days.
- Fetch the authoritative field list from `api/data_description_browser/` before generating expressions.

### What Measured Results Suggest

The strongest measured construction is:

1. Temporal normalization with `ts_norm()`.
2. Exponential smoothing with `ts_mean_exp()`.
3. Cross-sectional neutralization with `cs_indneut()`.
4. Scaling with `cs_scale()`.

```python
# Raw signal: often strong but high turnover
raw = ts_norm(volume, 50)

# Smoothed signal: controls turnover
smoothed = ts_mean_exp(raw, 20, 0.1)

# Standard competition wrappers
zscore_variant = cs_scale(cs_indneut(at_nan2zero(cs_zscore(smoothed)), industry))
rank_variant = cs_scale(cs_indneut(cs_rank(smoothed), industry))
winsor_variant = cs_scale(
    cs_indneut(
        at_nan2zero(cs_zscore(cs_winsor(smoothed, 0.02, False))),
        industry,
    )
)
alpha = rank_variant
```

Always test z-score, rank, and winsorized wrappers. In the measured results, changing only
the wrapper improved one signal from IR `0.045` to `0.102` and another from `0.065` to
`0.092`. The best measured results used multi-component sums of neutralized,
smoothed fundamental signals rather than isolated textbook factors.

### What to Avoid

- Do not assume a single textbook factor will qualify. Low volatility, momentum, quality,
  value, accruals, gross profitability, BAB, Amihud, and Piotroski implementations often
  produced IR between `0.00` and `0.06`.
- Do not equal-weight weak factors blindly; adding a high-turnover component can reduce
  `ir_tvr` and destroy the performance of a low-turnover blend.
- Do not sign-flip a negative alpha from a noisy family. That fits noise directly.
- Do not select only the best-looking member of a family without measuring the family edge.

### Family Gate

Before mining a new formula source, run a pilot of 15 alphas and calculate:

```text
mean_IR = mean(IR)
sd_IR = standard deviation(IR)
t = mean_IR / (sd_IR / sqrt(n))
pct_positive = fraction of positive IR values
```

| Result | Decision |
| --- | --- |
| `t > 3` and `pct_positive > 0.80` | **EDGE**: mine aggressively and sweep parameters and wrappers |
| `t > 2` and `pct_positive > 0.70` | **WEAK EDGE**: combine members; do not cherry-pick the tail |
| Otherwise | **NOISE**: abandon the source immediately |

If a family is approximately 50% positive, it has no demonstrated directional information.
Top-tail selection from such a family is expected to decay out of sample and wastes scarce
slow runs.

### Generation and Promotion Pipeline

1. **Source** published formula sets before hand-written factors when possible.
2. **Gate** each new source with the 15-alpha family test.
3. **Generate** parameter and wrapper sweeps for EDGE families; combine rather than select
   individual members for WEAK EDGE families; stop for NOISE families.
4. **Validate** every operator and data field, and deduplicate against all previously run
   alphas.
5. **Screen** in fast mode.
6. **Promote** only candidates with fast IR at least `0.11`; measured fast-to-OS retention
   has a median near `0.91` for EDGE families.
7. **Pre-check** the fast alpha with `check_submission_validity` before spending an OS run.
8. **Submit** only eligible candidates in OS mode.
9. **Pace** submissions within the 100-per-week quota, approximately 14 per day.

### Known Pitfalls

- Convert fractional window arguments to integers, but do not round coefficients such as
  `2.21 * rank(x)` or `1.5 * scale(x)`.
- In compatibility shims, avoid assigning an alias and defining a local function with the
  same name in a way that causes Python `UnboundLocalError`.
- Convert formula equality from `=` to `==`.
- Convert `||` and `&&` to NumPy-compatible `|` and `&`.
- Avoid boolean-valued alphas such as `(rank(a) < rank(b))`; they can degenerate after neutralization.
- Fast-mode jobs can queue behind slow jobs; do not mistake a `created` state for a failed run.
- Do not deduplicate using truncated expression text; use alpha IDs.
- Treat platform submission validity and OS-period correlation as authoritative. Fast PnL
  correlation proxies can disagree materially with platform correlation.

### Orthogonality and Pool Construction

Once a pool grows, correlation—not IR—becomes the binding constraint. Score candidates by:

```text
IR * (1 - abs(correlation_to_pool))
```

Prefer a modest-IR candidate with low pool correlation over a high-IR candidate that
duplicates an existing cluster. If price and volume formulas are already represented,
change the data group rather than merely changing the formula. Untouched fundamental,
macro, event, and index fields are potential sources of orthogonal alphas.

Weak but real, weakly correlated signals can be combined: approximately, `k` components
with per-component IR `r` can reach `r * sqrt(k)` when turnover remains controlled and
the components come from EDGE-gated sources.

### WorldQuant 101 Compatibility

For WorldQuant 101 formulas, use the following translation conventions:

- `returns = ret1`
- `vwap = (high + low + close) / 3.0`
- `cap = mktcap`
- `IndClass.industry` → `industry`
- `IndClass.sector` → `sector`
- `adv{d}` → `ts_mean(volume, {d})`
- `^` → `**`
- `c ? a : b` → `np.where(c, a, b)`
- Round fractional day arguments passed to native time-series operators.

Use native operators and fields from this prompt, and always assign the final formula to
`alpha`.

## Tutorial Guide

## Alpha Generation Competition

Overview Participants will build quantitative alphas using a provided set of data variables and operators. A tutorial will be available to get you up to speed.
Alpha Qualification
Each submitted alpha must pass the following criteria to count toward your scores:
Minimum IR: Information Ratio (ir) > 0.07
Correlation: ≤ 50% correlated to any other alpha already in your qualified pool
Override: If correlation exceeds 50%, the new alpha must demonstrate at least 20% higher IR/√Turnover than the correlated alpha
Only alphas that clear these thresholds are included in both scoring dimensions below.
Scoring
Your final rank is determined by combining two sub-scores:
Alpha Count — The total number of qualified, uncorrelated alphas in your pool.
Combined Performance — All qualified alphas are aggregated into a single combined alpha, which is evaluated on out-of-sample data and ranked by performance.
Final Ranking
Your ranks from (1) and (2) are summed. Lowest total rank wins. Prizes are awarded to the top N participants.

Alpha Generation Competition	1
Cheat Sheet	2
🔗Links	3
😵‍💫Common reasons fast != slow	3
⚠️Common Mistakes (Read More)	3
Introduction to Trexsim	3
What is Trexsim?	4
Examples of Trexsim Expressions	4
What Trexsim is not	4
Alpha Research Process	4
Where can I find alpha ideas?	5
Translating ideas into alphas	6
Equity Alphas - A Brief Overview	7
Example Alpha Idea	7
Operators	8
When should I write my own operator?	8
Case Study: The High Volume Return Premium	9
Conclusion	13
Good or Bad Alpha	14
Alpha Metrics	16
Simulation Modes - Fast and Slow	17
Fast mode	17
Slow mode	17
What causes differences in fast and slow modes?	17
Insufficient lookback	17
Forward bias	18
Corporate Adjustments	19
Viewing and Managing Alphas	20
Calculating Correlations	20
Common Errors in Alpha Development	21

## Cheat Sheet

Each alpha is a matrix, rows = stocks, columns = dates, e.g.
```python
alpha = (open - close) / open
```


### 🔗Links

🔧Operator descriptions can be found here.
💾Data descriptions can be found here
📈Metrics to look out for
✅Good alpha habits

### Fast Mode

### Slow Mode

Simulates whole history at once
Much faster
Good for idea screening
Can differ from reality
Simulates day by day using only past data
More accurate
Required for submission


### 😵‍💫Common reasons fast != slow

#### Insufficient lookback

#### Forward bias

- Corporate action adjustments (splits, dividends, etc.)
### ⚠️Common Mistakes (Read More)

- Using 0 when you mean no position
- Too little lookback in slow mode
- Forward bias from future data leakage
- Mixing variables with different units/scales
- Ignoring splits/dividends
- Writing slow loops instead of vectorized expression

## Introduction to Trexsim

If you're interested in developing alphas, a good place to start is by learning about Trexsim (alternatively referred to as Trexsim). This tutorial will help you get started with Trexsim and introduce you to the alpha simulator, so you can begin iterating on alpha ideas.
### What is Trexsim?

Trexsim is a backtesting tool used by Trexquant to test trading ideas, or alphas. With Trexsim, you can express your trading ideas as Python code and see how they would have performed in the past. One benefit of using a standardized backtesting tool like Trexsim is that it allows researchers to focus on implementing their alpha ideas without having to worry about the backtesting implementation. Trexsim has built-in functions for many commonly used operations, which can save development time.
### Examples of Trexsim Expressions

In some cases, you can express trading ideas in just a single line of Trexsim code. For example, the following line represents the alpha idea where the position in a stock should be the opposite of the average intraday return over the past five trading days:
```python
alpha = -ts_mean((close - open)/open,5)
```

This expression says "bet in proportion to the mean value of the log return from 3am to 11am over the past five days".
### What Trexsim is not

While Trexsim is a powerful tool, it's not an all-purpose Python development environment. Trexsim only lets you simulate alpha performance and plot time series data. Due to constraints on memory and runtime, it's not well-suited for implementing complicated machine learning models
## Alpha Research Process

The goal of alpha research is to find profitable and reproducible trading strategies. Alpha research can be broken down into two parts:
- Sourcing trading ideas
- Testing ideas
The schematic below gives an overview of this process.

The main ingredient for a good alpha is a good trading idea. Good trading ideas are not hidden or hard to find. There are many good ideas in academic journals, books, magazines, blogs, forums, and specialist texts.
The key is to set up a continual stream of good trading ideas that are also a good fit for your skills and interests.
### Where can I find alpha ideas?

Broadly speaking, researchers generate alpha ideas in one of three ways:
- Read academic research and implement the idea or extensions of the idea
- Find ideas through news articles or the internet
- Observe something about the behavior of the market or particular securities and formulate a hypothesis about what causes this behavior and how you can profit from it
Here are a few sources to review:
- Google scholar
- SSRN
- Investopedia News websites like Bloomberg and MarketWatch
- Quantpedia
Perusing academic research is the most straightforward way of getting alpha ideas. Academic papers tend to explain their ideas, methods, and results more clearly than other sources. This makes them especially suitable for new researchers. Additionally, peer-reviewed papers in prestigious journals, in particular, tend to be higher in signal-to-noise than other sources. You can start with any paper that you find interesting.
While academic papers may initially seem complex and hard to read, their primary thesis is usually easily explainable and can be understood from the abstract itself. Here is an example:

The main idea of this paper is that a firm's current profitability is a strong predictor of future profitability.
### Translating ideas into alphas

Once you have an alpha idea, you need to start testing it to create a tradeable alpha. This involves:
- Make sure your idea can be formulated as a testable hypothesis. You should understand what tests are needed to confirm or disprove your hypothesis.
Find the data variables to implement your alpha idea. If it isn’t in the allowed variables, then you’ll need to go back to step 1.
- Find or create operators that you will need to manipulate the input data into your desired alpha.
- Iterate and improve on your alpha.
## Equity Alphas - A Brief Overview

An alpha refers to anything that can be used to predict future stock returns. It is a trading algorithm or program that takes financial data as input and generates a portfolio of stock positions as output. The term alpha can refer to the trading idea, the algorithm that implements the idea, or the portfolio that results from running this algorithm.
Every alpha in Trexsim is represented as a matrix, with each row corresponding to an asset being traded and each column corresponding to a date. Therefore, the alpha expresses a vector of desired positions across all assets in the trading universe for every day.
### Example Alpha Idea

As an example, consider the alpha idea "buy stocks that have decreased in price and sell (short) stocks that have increased in price." This idea is based on the concept of mean reversion, which states that returns tend to oscillate around a mean value. To test this idea, we can translate it into a mathematical expression using financial data variables. One simple implementation of this idea is:
```python
alpha = open - close
```

The open variable represents the price of different stocks at the beginning of the trading day, whereas the close variable represents the price of the same stocks at the end of the trading day. If a stock opened at $10 and closed at $12 today, our open - close alpha expression will generate a -2 value for tomorrow's desired position (i.e., 10 - 12 = -2) for this stock. Negative amounts indicate that we want to short that stock. If you are not familiar with short selling, please refer to this introductory article on investopedia.
This expression is evaluated for all days and all stocks by subtracting all the values in the close matrix data variable from the open matrix data variable. The resulting matrix is the basis for evaluating the performance of this alpha. The portfolio that we ultimately simulate will bet on stocks that have higher values of open - close and will bet against stocks that have lower values of open - close. It is a good idea to normalize alphas so that they represent dimensionless quantities. The open - close alpha expression has units of dollars per share, so it can be normalized by dividing by the price, which gives us:
```python
alpha = (open - close) / open
```

This expression now represents the return from the market open to market close for the stock. To simulate the alpha in Trexsim, we type the above formula and hit the "Simulate" button. The resulting plot shows us the performance of the alpha over time.
The output you are viewing shows the historical backtesting results for how this alpha would have performed if it had been applied consistently every day. We will delve into a detailed explanation of the numbers in the plot in the following chapters. You might notice that the alpha's booksize in the figure is 1.00 x 1.00, which means that the long shares held total to 1 million dollars and the short shares held similarly total to 1 million dollars. To achieve this, the alpha's long and short positions will be scaled such that they add up to 1 million. In the context of the toy example above, this means that stock A will have a position of -$666,667, stock B will have +$1,000,000 and stock C will have -$333,333.

## Operators

An operator is a function in Trexsim that can be used to apply a series of transformations to a data variable or alpha.
Trexsim has operators for frequently used transformations available for use which we call built-in operators. You are free to use any of these operators to create alphas.
Detailed documentation for all operators can be found here.
You can also write your own operators in Trexsim. We will go over this later in this section.
Most operators fall into one of four categories depending on the type of transformation they apply to a 2D matrix:
Element-wise: These apply to each element of the array and use the prefix at_. Examples include at_nan2zero(A) and at_zero2nan(A).
Time series: These apply to a single stock across time. They use the prefix ts_. A simple example is ts_mean(A, days) which calculates the rolling mean of stocks across the number of days specified.
Cross sectional: These apply across stocks for a single day and use the prefix cs_. For example cs_zscore calculates the mean and standard deviation across the stocks for each day and calculates the Z-score for each stock.
### When should I write my own operator?

You should consider writing your own operator if the following two conditions are met:
You cannot find a relevant operator in the built-in operators. These operators are well-documented and have passed quality control checks for forward bias and bugs. Using these directly will save you development time.
You will use this operator multiple times. You can define functions that you will use on a one-off basis in Trexsim itself. See example below.

```python
def yearly_return(close):
```

trading_days_per_year = 252
out = np.full(close.shape, np,nan)
past_close = ts_delay(close, 252)
out = (close - past_close) / past_close
```python
    return out
```


```python
alpha = yearly_return(close)
```

An operator is written as a Python function. Simply add it using the Operator tab on Trexsim, and you can use it as you would any Python function.
```python
For example, we can write the following operator to calculate the return over some time period. Notice that we can use existing operators like ts_delay to define new operators.
def n_days_return(close, days):
```

out = np.full(close.shape, np.nan)
past_close = ts_delay(close, days)
out = (close - past_close) / past_close
```python
    return out
```

You can see any operators you have added previously on the Operator list page.

## Case Study: The High Volume Return Premium


Figure: "The High-Volume Return Premium" (Gervais, Kaniel, and Mingelgrin, 2001).
In this case study, we will study a paper on a volume alpha called "The High-Volume Return Premium", published in Journal of Finance in 2001 by Gervais, Kaniel, and Mingelgrin. Take a minute to read the abstract.
This paper claims that stocks with unusually high trading volume tend to outperform while those with unusually low trading volume tend to underperform. They first classified stocks into three groups -- high, low, and normal -- based on whether or not the stock has had a top 10% most or least volume in its last day (formation period) compared to its volume in the last 50 days (reference period).


Figure: Dividing stocks into three groups by volume. The three groups are: low (0-20k daily volume, 100 stocks), normal (20k-2M, 800 stocks), and high(2M+, 100 stocks).
After grouping stocks, they long the high volume stocks and short the low volume stocks during a trading period of 20 days. Using this strategy on small and medium stocks trading on NYSE in 1963-1996, the authors report annual excess returns of 11.0% and 10.4% after transaction costs.
Let's start by taking an inventory of ideas that are important in this paper:
Classifying stocks based on volume: volume in formation period in top 10% of reference period
Trading rule
Simple trading rule: short low volume stocks $1, long high volume stocks $1, held for 1, 10, 20, 50, or 100 days
Limit-order trading rule: send limit orders at the prevailing price; if not hit within one or two days, place market-on-close orders
The paper conducts additional tests and analysis using the following ideas:
Preselecting a universe of stocks: exclude low-price stocks (< $5), new stocks (< one-year old), and unstable stocks (those that had merger/delisting/partial liquidation/seasoned equity offering)
Classifying stocks based on size: market cap in 10-50 percentile (small), 50-80 percentile (medium), and 80-100 percentile (large)
Classifying stocks based on returns: return in formation period in middle 40% or middle 20% of reference period
Classifying stocks based on momentum: returns in top and bottom halves of reference period
Classifying stocks based on spread: average bid-ask spread in test period below or above median
Classifying stocks based on short interest: whether or not stock appeared in any of the monthly NYSE short interest data files
This might all seem daunting at first, but when we cut through all the smoke, the idea is simple: long high volume stocks and short low volume stocks.
Let's try implementing the basic idea of the paper first in Trexsim. We'll implement the simple trading rule based on unusual volume:

```python
# Long stocks whose volume today is in the top 10% of volumes in the past 50 days
# Short stocks whose volume today is in the bottom 10% of volumes in the past 50 days
# Hold for 20 days
```


lookback = 50
holding  = 20

```python
alpha = np.zeros(volume.shape)
for day in range(lookback, alpha.shape[1]):
```

reference_volume = volume[:,day-lookback:day]
today_volume     = volume[:,day]
high_volume      = today_volume > np.nanpercentile(reference_volume,90,1)
low_volume       = today_volume < np.nanpercentile(reference_volume,10,1)
portfolio        = high_volume.astype('float') - low_volume.astype('float')
alpha[:,day:np.maximum(day+holding, alpha.shape[1])] += portfolio[:,np.newaxis]

Now let's try improving this idea. First, we can vectorize our code using built-in functions to speed up the simulation.
```python
# Long stocks whose volume today is in the top 10% of volumes in the past 50 days
# Short stocks whose volume today is in the bottom 10% of volumes in the past 50 days
# Hold for 20 days
```


lookback = 50
holding  = 20
```python
alpha = (ts_rank(volume, 50) > 1.9).astype('float') - (ts_rank(volume, 50) < 1.1).astype('float')
```

This speeds up the runtime by several orders of magnitude. Speed is important in research because it lets you iterate on your ideas quickly.
Second, let's try to make this more dynamic. We don't have to limit ourselves to equal-weight portfolios based on deciles. We also don't have to hold onto a stock for a set amount of time.

```python
# Bet based on how large or small the volume was in the past 50 days
alpha = ts_norm(volume, 50)
```


This treats volume ratio as a signal and places weights according to the strength of the signal. The low signals will be short and the high signals will be long. Because it bets more frequently and on more stocks, it has a stronger performance. However, its turnover is too high. We can try using ts_mean_exp, which will weigh recent information exponentially more than older information.
```python
alpha = ts_mean_exp(ts_norm(volume,50),20,0.1)
```


Figure: An exponential moving average of 20 days is like holding an exponentially decreasing amount of stock for 20 days.
While the turnover is below the limit, its performance does not meet the thresholds for a trophy alpha. Specifically, this alpha starts to deteriorate in 2016 and makes losses in 2017. This could be due to a structural change in the market (increased competition among investors in the same time frame, new entrants like high frequency funds, change in regulation). Can we find another alpha from this? Here are some ideas:
Bet on the long or short side only (e.g.np.clip)
Bet on the outliers or inliers only (e.g. cs_remove_middle and cs_winsor)
Bet using a different weighting scheme (e.g. cs_rank, np.log, np.exp)
Bet using a condition (the paper suggests size, returns, momentum, spread, and short interest)

Figure: We can strengthen the signal by conditioning it on its volatility.
We can see that taking the original study -- which uses 49 day reference period, 1 day formation period, 20 day trading period -- and modifying it to trade more often, more safely, and on more stocks improved the results. This is also more in line with what we do here at Trexquant -- we use medium-frequency statistical arbitrage to profit from a large number of favorable bets.
We can go further using the ideas from this paper. For example:
Do other trading-volume data have predictive power? (e.g. intraday volume, option volume, buy volume / sell volume)
What other variables would exhibit the attention effect responsible for high volume return premium? (e.g. returns, news, time of day)
Can we combine this with other classification strategies? (e.g. industry classification)
What about a different trading rule? (e.g. different weights, different holding times)
## Conclusion

This case study demonstrates a typical research process: sourcing ideas and testing ideas. We started by drawing ideas from the paper. We then tested those ideas (using Trexsim) and iterated upon it to get a profitable signal.
We want to emphasize that method matters most. A productive research system consists of a consistent stream of ideas, a pipeline of organized, promising ideas, and a thorough filter for testing these ideas. This is especially important for new researchers.
After this tutorial, we recommend reading a few papers and trying out some of the ideas by yourself in Trexsim.




## Alpha Metrics

In this section, we will discuss the definitions of the performance metrics that are displayed in the alpha simulation plot. Initially, the abundance of numbers may seem overwhelming and difficult to comprehend. However, it is crucial to meticulously examine each number and attempt to comprehend its intended measurement. The following table provides a list of abbreviations and their corresponding metric names and descriptions.
Abbr
Name
Description
ir
Information Ratio
mean(daily return) / std(daily return), ratio of mean returns to the volatility of those returns
ret
Annualized Return
cumulative_pnl / ((longbook + shortbook)/2) * (252/simulation_days)
tvr
Turnover
It is the ratio of mean(dollars_traded) to (longbook + shortbook)/2.
dd
Drawdown
([peak to trough of highest cumulative pnl to subsequent lowest cumulative pnl]) / ((longbook + shortbook)/2)
ir/sqr(tvr)
IR/sqrt(TVR)
It is the Information Ratio divided by the square root of the Turnover.
liq
Liquidity
It is the capital that may be allocated to the alpha while still resulting in minimal market impact. The liquidity value is not absolute but should be used as a relative gauge of how liquid alphas are with respect to each other.
liqn
Liquidity (New)
It is another measure of liquidity. It is the book size at which the average daily stock volume traded by the alpha is 1% of the total volume traded in the market.
bk
Booksize
It is the long x short size of the alpha in millions of dollars.
stk
Number of Stocks
It is the number of stocks with long positions and the number of stocks with short positions. The stk number displayed on the plot is an average of the last 120 trading days.
fast
Simulation Mode
Trexsim has two simulation modes - fast, which is an approximation but quick to simulate, and slow, which is the true simulation where the alpha is calculated one day at a time. Alphas can only be submitted to production after simulating in slow mode.

## Simulation Modes - Fast and Slow

Trexsim has two simulation modes: Fast and Slow. In this section, we will explain the reasons for having both modes and provide guidance on when to use each mode.
### Fast mode

Fast mode simulates the entire history of the alpha in one shot. This mode is less accurate than the Slow mode, but is quicker to compute. Researchers use the Fast mode to test their ideas quickly.
### Slow mode

Slow mode simulates one day at a time with a given lookback. This mode runs a loop over the dates axis, computing the positions for day i by only running the alpha code on days i - lookback to i. Slow mode is used to generate a chunk of data matrix at once.
Alphas can only be submitted through Slow mode.
### What causes differences in fast and slow modes?

Often researchers find that the simulations in Fast and Slow mode are substantially different from each other. Differences between the fast and slow mode simulations can be caused by several factors. Below we discuss some of the most common ones - insufficient lookback, forward bias and corporate adjustments.
#### Insufficient lookback

It is important to give sufficient lookback for Slow mode simulations. The lookback should be enough so that your operator can find the last day's alpha value correctly. Giving insufficient lookback can cause the alpha to be incorrectly computed or give an invalid result, as shown in the example below. Here the expression alpha = ts_mean(-ret1,30) requires at least 31 days of lookback to compute correctly but is given only 5 days, resulting in an invalid output.

#### Forward bias

Fast mode has access to future data which can leak into the past, rendering the simulation unrealistic. We call this effect Forward Bias or Future Bias. The most extreme example of Forward bias is looking at the next day's returns to make your bet. Obviously, this will not work in Slow mode. Expression: ts_delay(close, -1).Delay is -1 or “look forward 1 day”.





Fast
Slow




While the above example is for illustrative purposes, in reality Forward bias can be hard to catch. Bias can be introduced due to corporate adjustments such as stock splits and dividends (see next subsection).
#### Corporate Adjustments

Adjustments for corporate actions like stock splits, reverse splits and dividend payments are applied retrospectively. The adjustment procedure introduces a bias because stocks that undergo splits are more likely to be those that have increased in price. For example, consider alpha = -close.
The Fast mode performance and the Slow mode performance will be different due to the price and volume adjustments that are applied retrospectively. Making alphas dimensionless quantities reduces the difference between Fast and Slow mode that arises due to adjustments.

Fast
Slow





## Viewing and Managing Alphas


All simulated alphas can be seen on the alpha list page. You can filter using the “Filter” options at the top of the page. We also recommend you keep track of your favorite simulations in a personal google sheet. Here you can keep the link to the alpha, the alpha expression, and the hypothesis behind it. This will allow you to quickly find those well performing simulations.
### Calculating Correlations

Trexsim also allows you to calculate correlations between simulated alphas. For example, the figure below shows the correlation between three reversion alphas. To calculate the correlation, select the required alphas using the check box on the left, and select compute correlation at the bottom action bar.


## Common Errors in Alpha Development

Here is a list of things to keep in mind while developing alphas:
0 value does not mean no position in a stock, since the median value will be subtracted from all the values in the alpha matrix. This could lead to long/short positions in stocks which initially had zero position. Use np.nan if you don't want a position in a stock.
Use np.nan based functions like np.nanmean, np.nansum, etc. Normal operations like np.mean will give you NaN values if np.nan is present in your alpha. The built-in operators already take care of this.
Be consistent with the units and scale of values. Adding terms of different units and scale would lead to results which are uninterpretable.
Be careful with corporate adjustments. Making alpha expressions dimensionless can mitigate the effect of corporate adjustments, since adjustments generally affect data variables with units of dollars per share or number of shares.
Be careful when adding alphas. Use at_nan2zero while adding alphas together to ensure that the stock position for the combined signal does not become NaN when one of the alphas has a NaN position. If you want the final alpha to have NaN where no stock has a position, you can call at_zero2nan at the end. For example
```python
alpha = at_zero2nan(at_nan2zero(alpha1) + at_nan2zero(alpha2))
```
