/**
 * T-RexSim data descriptor catalog.
 *
 * Each row is transcribed from the descriptor sheet:
 *   [name, dataset, category, adjustment, covered, observations, periodicity,
 *    median, min, max, label, description, dimension?, valueType?]
 *
 * `periodicity` is the average number of trading days between two updates of the
 * variable — the simulation engine uses it to decide how often a value refreshes
 * before it is forward-filled across the panel.
 */

export type CatalogEntry = {
  key: string;
  name: string;
  dataset: string;
  category: string;
  adjustment: string;
  covered: boolean;
  observations: number | null;
  periodicity: number | null;
  median: number | null;
  min: number | null;
  max: number | null;
  label: string;
  description: string;
  dimension: "1D" | "2D";
  valueType: "single" | "int";
};

type Row = [
  string,
  string,
  string,
  string,
  boolean,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  string,
  string,
  ("1D" | "2D")?,
  ("single" | "int")?,
];

const R: Row[] = [
  // ───────────────────────── GROUP_backoffice ─────────────────────────
  ["cashdvd", "GROUP_backoffice", "Technical", "—", false, 1619, 342, 0, 0, 53, "cash dividend", "Amount of cash dividend distributed to shareholders; 0 when no dividend is declared."],
  ["close", "GROUP_backoffice", "Technical", "CAX_ADJ_DIV_D1", true, 3251, 1.029467, null, 0, 1092.34, "adjusted close price", "Adjusted closing price, accounting for corporate actions such as splits and dividends."],
  ["high", "GROUP_backoffice", "Technical", "CAX_ADJ_DIV_D1", true, 3251, 1.029703, null, 0, 1119.54, "adjusted high price", "Adjusted highest price reached during the trading session."],
  ["industry", "GROUP_backoffice", "Technical", "—", false, 3237, 1476.5, 0, 0, 84, "industry classification", "Integer industry classification (~70 distinct industries).", "2D", "int"],
  ["low", "GROUP_backoffice", "Technical", "CAX_ADJ_DIV_D1", true, 3251, 1.029582, null, 0, 1082.72, "adjusted low price", "Adjusted lowest price at which the stock traded during the session."],
  ["mktcap", "GROUP_backoffice", "Technical", "—", false, 3237, 1.027306, null, 0, 774691.5, "market capitalization", "Market capitalization: current price times total outstanding shares."],
  ["open", "GROUP_backoffice", "Technical", "CAX_ADJ_DIV_D1", true, 3251, 1.025144, null, 0, 1088, "adjusted open price", "Adjusted price at which trading begins for the session."],
  ["sector", "GROUP_backoffice", "Technical", "—", false, 3237, 1720, 0, 0, 14, "sector classification", "Integer sector classification (~13 distinct sectors).", "2D", "int"],
  ["shsfloat", "GROUP_backoffice", "Technical", "CAX_ADJ_MUL_D1", false, 3011, 15.635359, null, 0, 27805, "floating shares", "Shares available for trading, in millions, excluding restricted insider holdings."],
  ["shsout", "GROUP_backoffice", "Technical", "CAX_ADJ_MUL_D1", false, 3237, 58.958333, null, 0, 29206.4, "outstanding shares", "Total outstanding shares in millions, used for per-share metrics such as EPS."],
  ["subindustry", "GROUP_backoffice", "Technical", "—", false, 3237, 1500.5, 0, 0, 534, "subindustry classification", "Integer subindustry classification (~500 distinct subindustries).", "2D", "int"],
  ["volume", "GROUP_backoffice", "Technical", "CAX_ADJ_MUL_D1", true, 3251, 1.002035, null, 0, 3770000000, "total composite trading volume", "Composite trading volume for the session, including open and close auctions."],

  // ─────────────────── GROUP_backoffice_derived ───────────────────
  ["ret1", "GROUP_backoffice_derived", "Technical", "—", true, 3250, 1.028544, null, -0.93, 74.55, "1-day return", "1-day return: (close_today - close_yesterday) / close_yesterday."],
  ["ret5", "GROUP_backoffice_derived", "Technical", "—", true, 3250, 1.002484, null, -1.59, 74.54, "5-day return", "5-day return: percentage change versus the close 5 trading days ago."],
  ["ret10", "GROUP_backoffice_derived", "Technical", "—", true, 3250, 1.008568, null, -0.97, 75.8, "10-day return", "10-day return: percentage change versus the close 10 trading days ago."],
  ["ret20", "GROUP_backoffice_derived", "Technical", "—", true, 3250, 1.006413, null, -0.97, 77.35, "20-day return", "20-day return: percentage change versus the close 20 trading days ago."],

  // ───────────────────────── GROUP_edgar8kfs ─────────────────────────
  ["accumulated_other_comprehensive_income", "GROUP_edgar8kfs", "Fundamental", "—", true, 1122, 78.972973, null, -18000000, 44025, "Accumulated Other Comprehensive Income (AOCI)", "AOCI: unrealized gains/losses on investments and FX translation adjustments excluded from net income."],
  ["amortization_of_intangible_assets", "GROUP_edgar8kfs", "Fundamental", "—", true, 361, 97, null, -206, 27245, "Amortization of Intangible Assets", "Amortization expense related to intangible assets."],
  ["current_portion_of_long_term_debt", "GROUP_edgar8kfs", "Fundamental", "—", true, 384, 149.846154, null, 0, 15600000, "Current Portion of Long-term Debt", "Portion of long-term debt due within the next year."],
  ["deferred_tax_assets_long_term", "GROUP_edgar8kfs", "Fundamental", "—", true, 145, 125.529412, null, 0, 34500000, "long-term deferred tax assets", "Long-term deferred tax assets arising from overpaid taxes or tax losses."],
  ["depreciation_amortization", "GROUP_edgar8kfs", "Fundamental", "—", true, 552, 76.526316, null, -11968, 11300000, "Depreciation and Amortization", "Total depreciation and amortization expense from the income statement."],
  ["effect_of_exchange_rate_changes_on_cash", "GROUP_edgar8kfs", "Fundamental", "—", true, 567, 79.506629, null, -1345, 600, "Effect of Exchange Rate Changes on Cash", "Impact of FX fluctuations on cash and cash equivalents, in millions."],
  ["gross_profit", "GROUP_edgar8kfs", "Fundamental", "—", true, 966, 70.536585, null, -527.9, 60000000, "Gross Profit", "Gross profit: total revenue minus cost of goods sold."],
  ["long_term_debt", "GROUP_edgar8kfs", "Fundamental", "—", true, 1140, 89.933333, null, -7981, 213000000, "Long Term Debt", "Debt obligations due beyond one year."],
  ["net_sales", "GROUP_edgar8kfs", "Fundamental", "—", true, 559, 69.380952, null, -71.61, 7950000000, "Net Sales", "Net sales: revenue from goods/services minus returns, allowances and discounts."],
  ["short_term_investments", "GROUP_edgar8kfs", "Fundamental", "—", true, 304, 126.173913, null, 0, 8750000, "Short-term Investments", "Financial assets expected to be converted to cash within one year."],
  ["stock_based_compensation", "GROUP_edgar8kfs", "Fundamental", "—", true, 990, 77.075758, null, -93.6, 6890000, "Stock Based Compensation", "Total stock-based compensation including options and RSUs."],
  ["total_deposits", "GROUP_edgar8kfs", "Fundamental", "—", true, 204, 69.5, null, 0, 3760000, "Total Deposits", "Total customer deposits held by the institution."],
  ["total_operating_expenses", "GROUP_edgar8kfs", "Fundamental", "—", true, 298, 86.30303, null, -6114, 690893, "Total Operating Expenses", "Total cost of running the business, excluding COGS."],
  ["accounts_notes_receivable", "GROUP_edgar8kfs", "Fundamental", "—", true, 298, 110.218182, null, -4886, 268000000, "Accounts and Notes Receivable", "Total accounts and notes receivable owed by customers."],
  ["accounts_payable", "GROUP_edgar8kfs", "Fundamental", "—", true, 1598, 70.544377, null, -132, 179000000, "Accounts Payable", "Liabilities owed to suppliers for goods and services not yet paid."],
  ["accounts_receivable_excluding_notes", "GROUP_edgar8kfs", "Fundamental", "—", true, 718, 76.960526, null, -54, 8730000, "Accounts Receivable excluding Notes Receivable", "Accounts receivable excluding amounts classified as notes receivable."],
  ["accumulated_depreciation", "GROUP_edgar8kfs", "Fundamental", "—", true, 113, 105.333333, null, -75375, 152705, "Accumulated Depreciation", "Cumulative depreciation allocated against asset cost."],
  ["additional_paid_in_capital", "GROUP_edgar8kfs", "Fundamental", "—", true, 1129, 72.252941, null, -10429, 677000000, "Additional Paid-in Capital (APIC)", "Amount received from shareholders in excess of par value."],
  ["treasury_stock_amount", "GROUP_edgar8kfs", "Fundamental", "—", true, 315, 146.964912, null, -2180000, 747, "Treasury Stock", "Shares repurchased by the company and held in treasury."],
  ["balance_sheet_cash_near_cash_items", "GROUP_edgar8kfs", "Fundamental", "—", true, 2448, 69.731707, null, -780, 103000000, "Cash and Near Cash Items", "Cash and near-cash items on the balance sheet, excluding restricted cash."],
  ["collaterals_cash_market_short_term_investments", "GROUP_edgar8kfs", "Fundamental", "—", true, 421, 185.3, null, -0.2, 500000, "collaterals for cash", "Collateral held in cash, cash equivalents and short-term investments."],
  ["common_stocks", "GROUP_edgar8kfs", "Fundamental", "—", true, 515, 224.461538, null, -363, 318452, "Common Stocks", "Total value of common stock outstanding."],
  ["current_assets_report", "GROUP_edgar8kfs", "Fundamental", "—", true, 1768, 69.714286, null, -524, 63500000, "Current Assets", "Assets expected to be converted into cash or used within one year."],
  ["current_liabilities", "GROUP_edgar8kfs", "Fundamental", "—", true, 1778, 70.219512, null, -514.5, 74600000, "Current Liabilities", "Obligations due within one year."],
  ["deferred_tax_liabilities", "GROUP_edgar8kfs", "Fundamental", "—", true, 951, 92.615385, null, -565, 14600000, "Deferred Tax Liabilities", "Tax expense recognized but not yet paid, indicating future obligations."],
  ["goodwill", "GROUP_edgar8kfs", "Fundamental", "—", true, 1592, 130.437229, null, -9654, 2570000, "Goodwill", "Intangible asset arising from acquisitions above fair value."],
  ["inventories", "GROUP_edgar8kfs", "Fundamental", "—", true, 1202, 71, null, -164, 9970000, "Inventories", "Total inventories including goods for sale and raw materials."],
  ["long_term_borrowings", "GROUP_edgar8kfs", "Fundamental", "—", true, 1220, 90.827778, null, -7981, 213000000, "Long Term Borrowings", "Borrowings due beyond one year."],
  ["marketable_securities_and_other_short_term_investments", "GROUP_edgar8kfs", "Fundamental", "—", true, 166, 130.75, null, 0, 79002, "marketable securities and other short-term investments", "Liquid securities convertible to cash within a year."],
  ["other_current_assets", "GROUP_edgar8kfs", "Fundamental", "—", true, 1488, 71, null, -772, 22100000, "Other Current Assets", "Current assets not classified as cash, receivables or inventory."],
  ["other_long_term_liabilities", "GROUP_edgar8kfs", "Fundamental", "—", true, 659, 77.236842, null, -4.34, 30900000, "Other Long Term Liabilities", "Long-term liabilities outside standard classifications."],
  ["other_short_term_liabilities", "GROUP_edgar8kfs", "Fundamental", "—", true, 1305, 71.986842, null, -317, 41200000, "Other Short Term Liabilities", "Liabilities due within one year not classified as payables or accruals."],
  ["pure_retained_earnings", "GROUP_edgar8kfs", "Fundamental", "—", true, 984, 75.334704, null, -131000000, 28600000, "Pure Retained Earnings", "Cumulative net income retained rather than distributed as dividends."],
  ["retained_earnings_and_other_equity", "GROUP_edgar8kfs", "Fundamental", "—", true, 955, 76, null, -131000000, 28600000, "Retained Earnings and Other Equity", "Retained earnings plus other equity components such as APIC and AOCI."],
  ["short_term_borrowings", "GROUP_edgar8kfs", "Fundamental", "—", true, 276, 117.2, null, -826, 194304, "Short Term Borrowings", "Loans and obligations due within one year."],
  ["total_assets", "GROUP_edgar8kfs", "Fundamental", "—", true, 2336, 69.666667, null, -3537, 1290000000, "Total Assets", "All resources owned by the company with economic value."],
  ["total_equity_partnership_capital", "GROUP_edgar8kfs", "Fundamental", "—", true, 471, 74.821429, null, -2360, 2750000, "Total Equity/Partnership Capital", "Total equity held by shareholders or partners."],
  ["total_liabilities", "GROUP_edgar8kfs", "Fundamental", "—", true, 1683, 69.8, null, -5662.3, 639000000, "Total Liabilities", "All financial obligations owed to outside parties."],
  ["total_other_property_and_equipment", "GROUP_edgar8kfs", "Fundamental", "—", true, 1763, 70.841463, null, -733, 400000000, "Total Other Property and Equipment", "Property and equipment outside current or fixed asset classification."],
  ["accounts_payable_and_accruals", "GROUP_edgar8kfs", "Fundamental", "—", true, 503, 76.272727, null, -3300000, 396882, "Accounts Payable and Accruals", "Payables to suppliers plus accrued expenses recognized but unsettled."],
  ["capital_expenditures_property_additions", "GROUP_edgar8kfs", "Fundamental", "—", true, 398, 76.585965, null, -1230000, 2612, "Capital Expenditures for Property Additions", "Capex on property additions used to expand operational capacity."],
  ["cash_from_financing_activities", "GROUP_edgar8kfs", "Fundamental", "—", true, 1137, 78.583333, null, -16100000, 358000000, "Cash from Financing Activities", "Cash flows from equity and debt financing transactions."],
  ["cash_from_investing_activities", "GROUP_edgar8kfs", "Fundamental", "—", true, 1154, 76.510606, null, -405000000, 580818, "Cash from Investing Activities", "Cash flows from acquisition and disposal of long-term assets and investments."],
  ["cash_from_operations", "GROUP_edgar8kfs", "Fundamental", "—", true, 1277, 75.04, null, -29800000, 70800000, "Cash From Operations", "Cash generated by core operations, excluding investing and financing flows."],
  ["change_in_inventories", "GROUP_edgar8kfs", "Fundamental", "—", true, 399, 82.083333, null, -1790000, 239335, "Change in Inventories", "Difference in inventory levels over the period."],
  ["deferred_income_taxes", "GROUP_edgar8kfs", "Fundamental", "—", true, 722, 87.909091, null, -335770, 2340000, "Deferred Income Taxes", "Deferred taxes from temporary accounting/tax differences."],
  ["dividends_paid", "GROUP_edgar8kfs", "Fundamental", "—", true, 313, 82.661905, null, -3410000, 486, "Dividends Paid", "Total dividends paid during the reporting period."],
  ["net_change_in_cash", "GROUP_edgar8kfs", "Fundamental", "—", true, 1225, 75.985294, null, -25100000, 24000000, "Net Change in Cash", "Total increase or decrease in cash and equivalents during the period."],
  ["cash_flow_net_income", "GROUP_edgar8kfs", "Fundamental", "—", true, 1280, 76.25, null, -68600000, 26900000, "Cash Flow Net Income", "Net income adjusted for non-cash items and working-capital changes."],
  ["intangible_and_other_assets", "GROUP_edgar8kfs", "Fundamental", "—", true, 1003, 77.625, null, -349, 361350.03, "Intangible and Other Assets", "Non-physical assets such as goodwill, patents and trademarks."],
  ["interest_income", "GROUP_edgar8kfs", "Fundamental", "—", true, 939, 94.366667, null, -169000, 32100000, "Interest Income", "Income earned from interest on loans, investments and other financial assets."],
  ["adjusted_net_income_as_reported", "GROUP_edgar8kfs", "Fundamental", "—", true, 387, 164.75, null, -61679, 1390000000, "Adjusted Net Income", "Net income from continuing operations excluding one-time gains and losses."],
  ["average_number_of_shares_for_eps", "GROUP_edgar8kfs", "Fundamental", "CAX_ADJ_MUL_D1", true, 1676, 83.434783, null, -34, 1020000000, "Average Number of Shares for EPS", "Weighted average shares outstanding used in the EPS calculation."],
  ["cost_of_goods_sold_to_fixed_expenses_and_production_and_general", "GROUP_edgar8kfs", "Fundamental", "—", true, 1310, 70.787303, null, -48491, 3180000000, "Cost of Goods Sold (COGS)", "Direct costs attributable to production of goods sold, including fixed and general production costs."],
  ["diluted_eps", "GROUP_edgar8kfs", "Fundamental", "CAX_ADJ_DIV_D1", true, 2541, 76.710526, null, -93.91, 270000000, "Diluted EPS", "Diluted earnings per share accounting for convertible securities and options."],
  ["dividend_per_share", "GROUP_edgar8kfs", "Fundamental", "CAX_ADJ_DIV_D1_SPLIT_ONLY", true, 453, 329.333333, null, -40521, 875634, "Dividend Per Share (DPS)", "Cash dividend distributed per outstanding share of common stock."],
  ["basic_eps", "GROUP_edgar8kfs", "Fundamental", "CAX_ADJ_DIV_D1", true, 2459, 76.289474, null, -93.91, 54400000, "EPS", "Basic earnings per share: net income divided by weighted average shares."],
  ["general_and_admin_expense", "GROUP_edgar8kfs", "Fundamental", "—", true, 1873, 71, null, -5348, 2300000000, "General and Administrative Expense", "Costs of overall administration: salaries, office supplies, utilities."],
  ["income_tax_expenses", "GROUP_edgar8kfs", "Fundamental", "—", true, 2376, 73.28, null, -2970000, 5110000, "Income Tax Expenses (Credits)", "Income tax expense or credit including deferred income taxes."],
  ["interest_expense", "GROUP_edgar8kfs", "Fundamental", "—", true, 1433, 83.129032, null, -609857, 13800000, "Interest Expense", "Cost incurred for borrowed funds during the reporting period."],
  ["net_interest_expense", "GROUP_edgar8kfs", "Fundamental", "—", true, 518, 96.847368, null, -29235, 125000000, "Net Interest Expense", "Interest expense net of interest income earned."],
  ["operating_income", "GROUP_edgar8kfs", "Fundamental", "—", true, 2068, 71.414634, null, -254000000, 1740000000, "Operating Income or Loss", "Profit or loss from core operations, excluding non-operating income."],
  ["operating_profits_discontinued_operations", "GROUP_edgar8kfs", "Fundamental", "—", true, 176, 376.285714, null, -19156, 1730000, "Operating profits from discontinued operations", "Trading profits generated by discontinued business segments."],
  ["personnel_expenses", "GROUP_edgar8kfs", "Fundamental", "—", true, 302, 69.571429, null, -6650000, 64400000, "Personnel Expenses", "Employee compensation, benefits and related expenses."],
  ["research_and_development_expense", "GROUP_edgar8kfs", "Fundamental", "—", true, 776, 72.900974, null, -999, 732000000, "R&D Expense", "Costs incurred developing new products, services and improvements."],
  ["diluted_weighted_average_shares", "GROUP_edgar8kfs", "Fundamental", "CAX_ADJ_MUL_D1", true, 1749, 81.027778, null, -34, 1020000000, "Diluted Weighted Average Shares", "Diluted weighted average shares including convertible and dilutive instruments."],
  ["minority_non_controlling_interests_credits", "GROUP_edgar8kfs", "Fundamental", "—", true, 423, 126.461538, null, -1698, 123094, "Minority/Non-Controlling Interests (Credits)", "Credits for equity in a subsidiary not attributable to the parent."],
  ["minority_non_controlling_interest", "GROUP_edgar8kfs", "Fundamental", "—", true, 475, 100.675698, null, -410.26, 348000000, "Minority/Non-Controlling Interest", "Equity ownership in a subsidiary not attributable to the parent company."],
  ["net_income", "GROUP_edgar8kfs", "Fundamental", "—", true, 2585, 70.692857, null, -476000000, 1540000000, "Net Income/Net Profit (Losses)", "Total earnings after all expenses, taxes and costs are deducted from revenue."],
  ["net_income_before_minority_interest", "GROUP_edgar8kfs", "Fundamental", "—", true, 2531, 71.24, null, -476000000, 1540000000, "Net Income Before Minority Interest", "Income attributable to shareholders before minority interest allocation."],
  ["net_interest_income", "GROUP_edgar8kfs", "Fundamental", "—", true, 402, 97.178571, null, -1866, 1180000, "Net Interest Income", "Interest-bearing asset revenue minus interest expense on liabilities."],
  ["net_interest_income_after_provision", "GROUP_edgar8kfs", "Fundamental", "—", true, 202, 73.545455, null, -3617, 1150000, "Net Interest Income after provisions", "Net interest income after loan-loss provisions."],
  ["non_current_liabilities", "GROUP_edgar8kfs", "Fundamental", "—", true, 220, 83.137931, null, 0, 217000000, "Non-Current Liabilities", "Obligations not due within one year or the operating cycle."],
  ["non_interest_expense", "GROUP_edgar8kfs", "Fundamental", "—", true, 248, 69.478261, null, -843.3, 1230000, "Non-Interest Expense", "Expenses other than interest: operating, admin, occupancy and marketing costs."],
  ["non_interest_income", "GROUP_edgar8kfs", "Fundamental", "—", true, 244, 68.668421, null, -2191, 851506, "Non-Interest Income", "Income not derived from interest: fees, commissions and other revenue."],
  ["other_assets", "GROUP_edgar8kfs", "Fundamental", "—", true, 1489, 74.820513, null, -82, 3370000, "Other Assets", "Assets outside standard classifications such as cash, receivables or inventory."],
  ["pre_tax_income", "GROUP_edgar8kfs", "Fundamental", "—", true, 1958, 83.83871, null, -101000000, 834000000, "Pre-Tax Income", "Total revenue minus total expenses, excluding taxes."],
  ["sales_revenue_turnover", "GROUP_edgar8kfs", "Fundamental", "—", true, 1275, 73.307692, null, -14900000, 1610000000, "Sales Revenue", "Total sales revenue generated over the period."],
  ["tangible_equity", "GROUP_edgar8kfs", "Fundamental", "—", true, 8, 279.013636, null, 0, 174879, "Tangible Equity", "Total equity minus intangible assets."],
  ["total_liabilities_and_equity", "GROUP_edgar8kfs", "Fundamental", "—", true, 1854, 74.820513, null, -3537, 851000000, "Total Liabilities and Equity", "Financial obligations plus shareholders' equity."],
  ["total_shareholders_equity", "GROUP_edgar8kfs", "Fundamental", "—", true, 1870, 77.260135, null, -523123, 597000000, "Total Shareholders' Equity", "Net assets owned by shareholders: total assets minus total liabilities."],
  ["working_capital_changes", "GROUP_edgar8kfs", "Fundamental", "—", true, 24, 172.058824, null, -1216, 14314, "Changes in Working Capital", "Cash-flow impact of operational changes in working capital."],

  // ─────────────── GROUP_edgar8kfs_ratio_derived ───────────────
  ["accounts_receivable_growth_pct", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 268, 50.6, null, -100, 151319.39, "Accounts Receivable Growth", "Year-over-year percentage change in accounts receivable."],
  ["ann_return_on_equity", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1312, 50.6, null, -2520000, 20827.96, "Return on Equity (ROE)", "Annualized return on equity, expressed as a percentage."],
  ["non_cash_working_capital", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 2002, 50.6, null, -53700000, 19600000, "non-cash working capital", "Current assets minus cash minus current liabilities."],
  ["cash_and_equivalents_to_total_liabilities_pct", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 2066, 50.6, null, -87131.58, 90156.83, "Cash and cash equivalents to total liabilities ratio", "Cash and equivalents as a percentage of total liabilities."],
  ["cash_and_short_term_investments", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 2740, 50.6, null, -2150.47, 198000000, "Cash and Short-Term Investments", "Sum of cash & near-cash items, marketable securities and long-term marketable securities."],
  ["cash_flow_growth", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1560, 50.6, null, -1480000000, 549000000, "Cash Flow Growth", "Year-over-year percentage change in cash flow from operations."],
  ["cash_flow_per_share", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "CAX_ADJ_DIV_D1", true, 1190, 50.6, null, -4130000, 16700000, "Cash Flow Per Share", "Net cash generated by the firm on a per-share basis."],
  ["cash_flow_to_total_liabilities", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1271, 50.6, null, -1170000, 1100000, "Cash Flow to Total Liabilities Ratio", "Ability to cover total liabilities with operating cash flow."],
  ["cash_generation_to_cash_requirements_ratio", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1295, 50.6, null, -15600000, 6654.06, "Cash Generation to Cash Requirements Ratio", "Cash generated from operations relative to cash paid for operations."],
  ["cash_ratio", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 2030, 50.6, null, -229.95, 598794.81, "Cash Ratio", "(Cash & near-cash + marketable securities) / current liabilities."],
  ["cash_and_marketable_securities_per_share", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "CAX_ADJ_DIV_D1", true, 2740, 25.3, null, -97.55, 5620000, "Cash and Marketable Securities per Share", "Cash and marketable securities available per share."],
  ["cash_and_investments_to_current_assets_pct", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 2021, 50.6, null, -65.83, 32402.37, "Cash and Near Cash Investments to Current Assets Ratio", "((Cash & near cash + marketable securities) / current assets) * 100."],
  ["cash_to_total_assets_ratio", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 2604, 50.6, null, -78833.34, 261.04, "Cash to Total Assets Ratio", "Ratio of cash and near-cash assets to total assets."],
  ["free_cash_flow", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1745, 50.6, null, -23762, 39600000, "Free Cash Flow", "Operating cash flow minus capital expenditures."],
  ["cash_from_operations_to_sales_pct", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1039, 50.6, null, -7780000, 25600000, "Cash Flow from Operations to Sales ratio", "Cash flow from operations as a percentage of sales."],
  ["cash_from_operations_to_total_debt", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 961, 50.6, null, -10478.77, 2080000, "Cash From Operations to Total Debt Ratio", "TTM cash from operations over short- plus long-term borrowings."],
  ["current_assets_to_total_assets_ratio", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1997, 50.6, null, 0, 1.28, "Current Assets to Total Assets Ratio", "Current assets as a percentage of total assets."],
  ["debt_to_market_cap", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1275, 1.016064257, null, -0.26, 219.33, "Debt to Market Capitalization Ratio", "Total debt divided by market capitalization."],
  ["ebit_margin", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1360, 31.625, null, -7790000, 129029.42, "EBIT Margin", "TTM operating income over TTM net sales, as a percentage."],
  ["ebit_to_net_sales_ratio", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1393, 50.6, null, -2430000, 20994.54, "EBIT margin", "EBIT divided by net sales."],
  ["ebit_year_over_year_growth", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 2143, 50.6, null, -1680000000, 276000000, "EBIT Year-Over-Year Growth", "Percentage change in EBIT versus the prior year."],
  ["ebitda_growth_pct", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 2153, 50.6, null, -88600000, 276000000, "EBITDA Growth", "Percentage change in EBITDA versus the prior year."],
  ["ebitda_margin", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1361, 31.625, null, -7790000, 5700000, "EBITDA Margin", "TTM EBITDA divided by TTM sales, as a percentage."],
  ["ebitda_per_diluted_share", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "CAX_ADJ_DIV_D1", true, 1567, 50.6, null, -2160000, 9440000, "EBITDA per diluted share", "EBITDA computed on a per-diluted-share basis."],
  ["ebitda_to_revenue_pct", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1393, 50.6, null, -2430000, 26100000, "EBITDA to Revenue ratio", "EBITDA as a percentage of revenue."],
  ["eps_growth", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 2539, 50.6, null, -63945.74, 33457.14, "EPS Growth", "Percentage change in EPS before extraordinary items versus the prior year."],
  ["free_cash_flow_per_share", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "CAX_ADJ_DIV_D1", true, 1213, 50.6, null, -5317.64, 9100000, "Free Cash Flow per Share", "Free cash flow divided by weighted average shares outstanding."],
  ["income_tax_expense_year_growth_pct", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 2325, 50.6, null, -96900000, 18200000000, "Income Tax Expense Growth", "Percentage change in income tax expense versus the prior year."],
  ["interest_expense_year_growth_pct", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1321, 50.6, null, -388595.59, 95800000, "Interest Expense Year-over-Year Growth", "Percentage change in interest expense versus the prior year."],
  ["inventory_to_current_assets_pct", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1222, 50.6, null, 0, 95.39, "Inventory to Current Assets Ratio", "Inventories as a percentage of total current assets."],
  ["inventory_to_current_assets_ratio", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1222, 50.6, null, 0, 95.39, "Inventory to Current Assets Ratio", "Inventories as a percentage of total current assets (duplicate descriptor)."],
  ["inventory_to_total_assets_ratio", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1245, 50.6, null, 0, 87.65, "Inventory to Total Assets Ratio", "Inventories as a percentage of total assets."],
  ["inventory_growth_pct_change", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1183, 50.6, null, -100, 368624.22, "Inventory Growth Percentage Change", "Percentage change in inventory levels versus the prior year."],
  ["net_change_long_term_debt", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1127, 50.6, null, -189283.91, 236913, "Net Change in Long Term Debt", "Year-over-year change in long-term debt."],
  ["net_debt", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1310, 50.6, null, -344387, 466600.31, "net debt", "Total liabilities less cash and cash equivalents."],
  ["net_debt_to_ebitda", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1122, 50.6, null, -800.07, 4956.6, "Net Debt to EBITDA Ratio", "Ability to repay net debt with EBITDA; below 3.0 is typically healthy."],
  ["net_debt_to_ebitda_after_capex", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1122, 50.6, null, -559.29, 4956.6, "Net Debt to EBITDA after CAPEX", "Net debt coverage using operating earnings after capital expenditures."],
  ["net_debt_to_shareholders_equity", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 997, 50.6, null, -2725.68, 417.68, "Net Debt to Shareholders' Equity Ratio", "Net debt relative to shareholders' equity."],
  ["net_income_growth_pct", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 2659, 50.6, null, -653000000, 40900000000, "Net Income Growth", "Percentage change in net income versus the same prior-year period."],
  ["net_income_per_employee", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 2534, 42.16666667, null, -2593.58, 87482.28, "net income per employee", "Net income divided by number of employees."],
  ["normalized_roe", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 2095, 25.3, null, -3244.3, 9569.71, "Normalized Return on Equity (ROE)", "(TTM basic EPS from continuing operations / book value per share) * 100."],
  ["operating_income_growth", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 2143, 50.6, null, -1680000000, 276000000, "Operating Income Growth", "Percentage change in operating income versus the same prior-year period."],
  ["operating_income_per_share", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "CAX_ADJ_DIV_D1", true, 1507, 50.6, null, -2750000, 7580000, "Operating Income per Share", "Operating income per share, excluding non-operating expenses."],
  ["operating_income_to_current_liabilities", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1925, 50.6, null, -10756.91, 41255.85, "Operating Income to Current Liabilities Ratio", "Ability to cover short-term obligations with operating income."],
  ["operating_income_to_long_term_debt", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1081, 50.6, null, -7799.5, 110075.73, "Operating Income to Long Term Debt ratio", "Operating income relative to long-term debt."],
  ["operating_income_to_total_debt", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1082, 50.6, null, -7799.5, 104842.62, "Operating Income to Total Debt Ratio", "Operating income divided by short- plus long-term debt."],
  ["operating_margin", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1393, 50.6, null, -2430000, 20994.54, "Operating Margin", "(Operating income / total revenue) * 100."],
  ["pretax_income_per_share", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "CAX_ADJ_DIV_D1", true, 1491, 50.6, null, -3450000, 7120000, "Pre-tax income per share", "Pre-tax income on a per-share basis."],
  ["pretax_income_year_growth_pct", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1937, 50.6, null, -279000000, 295870, "Pre-tax income growth rate", "Percentage change in pre-tax income versus the prior year."],
  ["pretax_margin", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1285, 50.6, null, -2000000, 7580000, "Pretax Margin", "Earnings before tax as a percentage of total sales."],
  ["profit_margin", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1601, 50.6, null, -2340000, 23800000, "Profit Margin", "(Net income / revenue) * 100."],
  ["price_to_tangible_book_value_per_share", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 2231, 1.016064257, null, -11.89, 105.84, "Price to Tangible Book Value per Share", "Stock price relative to tangible book value per share."],
  ["quick_ratio", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 2031, 50.6, null, -2.3, 792000000, "Quick Ratio", "(Cash & near cash + short-term investments + receivables) / current liabilities."],
  ["reinvested_earnings", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1689, 50.6, null, -33946, 30700000, "Reinvested Earnings", "Net income available for reinvestment after preferred and common dividends."],
  ["retained_earnings_to_total_liabilities_and_equity", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 972, 50.6, null, -2.17, 2.51, "Retained earnings and other equity", "Retained earnings and other equity over total liabilities and equity."],
  ["return_on_equity", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 2175, 50.6, null, -20900000, 57800000, "Return on Equity (ROE)", "Profit generated per unit of shareholder equity, as a percentage."],
  ["return_on_assets", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 2578, 50.6, null, -6050000, 14700000, "Return On Assets (ROA)", "(TTM net income / average total assets) * 100."],
  ["roa_based_on_bottom_eps", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 2561, 50.6, null, -525071.88, 6500000, "ROA based on bottom EPS", "Return on assets computed from bottom-line EPS."],
  ["sales_to_cash_ratio", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1488, 50.6, null, -12900000, 3570000, "Cash and near-cash turnover ratio", "Efficiency of cash utilization relative to sales."],
  ["other_assets_turnover_ratio", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 831, 50.6, null, -147.01, 36220.82, "Other Assets Turnover Ratio", "Total sales divided by the value of other assets."],
  ["total_debt", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1275, 50.6, null, -39605, 466766, "Total Debt", "Sum of short-term and long-term debt."],
  ["t12m_diluted_eps_continuing_operations", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "CAX_ADJ_DIV_D1", true, 2837, 50.6, null, -728, 581.25, "T12M Diluted EPS from Continuing Operations", "Sum of diluted EPS over the last four periods from continuing operations."],
  ["trailing_12_month_cash_flow_per_share", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "CAX_ADJ_DIV_D1", true, 1184, 28.58333333, null, -8960000, 62600000, "Trailing Twelve Months Cash Flow per Share", "Sum of cash flow per share over the last four quarters."],
  ["trailing_12_months_cash_from_operations", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1713, 31.625, null, -44422.85, 66500000, "Trailing Twelve Months Cash From Operations", "Sum of cash from operations over the last four quarters."],
  ["trailing_12_month_diluted_eps", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "CAX_ADJ_DIV_D1", true, 2743, 50.6, null, -728, 621.97, "Trailing 12-Month Diluted EPS", "TTM diluted EPS from continuing operations."],
  ["trailing_12_month_operating_margin_pct", "GROUP_edgar8kfs_ratio_derived", "Fundamental", "—", true, 1360, 31.625, null, -7790000, 129029.42, "Trailing 12-Month Operating Margin", "(TTM operating income / TTM net sales) * 100."],

  // ─────────── GROUP_edgar8kfs_ratio_derived_d1 ───────────
  ["earnings_yield", "GROUP_edgar8kfs_ratio_derived_d1", "Fundamental", "—", false, 2766, 50.6, null, -7.82, 7.46, "Earnings Yield", "Reciprocal of the P/E ratio: earnings generated per dollar invested."],
  ["earnings_yield_history", "GROUP_edgar8kfs_ratio_derived_d1", "Fundamental", "—", false, 2742, 50.6, null, -4401.24, 745.73, "earnings yield", "EPS expressed as a percentage of the current share price over time."],
  ["ebit_yield", "GROUP_edgar8kfs_ratio_derived_d1", "Fundamental", "—", false, 1487, 31.625, null, -55163.38, 407036.72, "EBIT Yield", "TTM operating income per share relative to the trading price."],
  ["enterprise_value_to_market_cap_ratio", "GROUP_edgar8kfs_ratio_derived_d1", "Fundamental", "—", false, 392, 28.11111111, null, -0.84, 220.25, "EV to Market Cap Ratio", "Enterprise value relative to market capitalization."],
  ["ev_to_t12m_cash_flow", "GROUP_edgar8kfs_ratio_derived_d1", "Fundamental", "—", false, 990, 28.11111111, null, -33209.55, 23200000, "EV to T12M Cash Flow", "Enterprise value as a multiple of TTM cash flow from operations."],
  ["ev_to_t12m_ebit", "GROUP_edgar8kfs_ratio_derived_d1", "Fundamental", "—", false, 1117, 30, null, -67937.23, 15800000, "EV/EBIT multiple", "Enterprise value as a multiple of TTM EBIT."],
  ["ev_to_t12m_net_income", "GROUP_edgar8kfs_ratio_derived_d1", "Fundamental", "—", false, 1289, 28.11111111, null, -54587.35, 24000000, "EV/Net Income ratio", "Enterprise value divided by trailing twelve-month net income."],
  ["high_price_to_earnings_ratio", "GROUP_edgar8kfs_ratio_derived_d1", "Fundamental", "—", false, 2766, 50.6, null, -18100000000, 1310000000, "P/E Ratio", "P/E computed from the high price divided by EPS."],
  ["low_price_to_earnings_ratio", "GROUP_edgar8kfs_ratio_derived_d1", "Fundamental", "—", false, 2742, 50.6, null, -18100000000, 2530000000, "Low Price-to-Earnings Ratio", "P/E computed from the low price divided by EPS."],
  ["price_to_cash_flow_ratio", "GROUP_edgar8kfs_ratio_derived_d1", "Fundamental", "—", false, 1185, 50.6, null, -61200000, 1270000000, "Price to Cash Flow Ratio", "Stock price divided by cash flow per share."],
  ["price_to_sales_ratio", "GROUP_edgar8kfs_ratio_derived_d1", "Fundamental", "—", false, 1585, 50.6, null, -329.91, 3710000, "Price to Sales Ratio", "Last price divided by sales per share."],

  // ─────────── GROUP_edgar8kfs_ratio_derived2 ───────────
  ["asset_to_equity_ratio", "GROUP_edgar8kfs_ratio_derived2", "Fundamental", "—", true, 2112, 50.6, null, -1020.75, 26300000, "Asset to Equity Ratio", "Total assets divided by total equity: a leverage measure."],
  ["cash_flow_to_interest_expense_ratio", "GROUP_edgar8kfs_ratio_derived2", "Fundamental", "—", true, 853, 50.6, null, -5230000, 9120000, "Cash Flow to Interest Expense Ratio", "Operating cash flow relative to total interest expense."],
  ["cash_flow_to_net_income_ratio", "GROUP_edgar8kfs_ratio_derived2", "Fundamental", "—", true, 1686, 50.6, null, -10000000000000, 10000000000000, "Cash Flow to Net Income Ratio", "Share of net income available as cash for investing and financing."],
  ["times_interest_earned_ratio", "GROUP_edgar8kfs_ratio_derived2", "Fundamental", "—", true, 1494, 50.6, null, -1380000, 3930000, "Times Interest Earned (TIE) Ratio", "Interest coverage: (EBT + interest incurred) / interest expense."],
  ["ev_to_t12m_free_cash_flow", "GROUP_edgar8kfs_ratio_derived2", "Fundamental", "—", true, 413, 1.016064257, null, -10000000000000, 10000000000000, "EV to T12M Free Cash Flow ratio", "Enterprise value relative to TTM free cash flow."],
  ["free_cash_flow_to_total_debt_ttm", "GROUP_edgar8kfs_ratio_derived2", "Fundamental", "—", true, 1017, 31.625, null, -13279.62, 1580000, "Free Cash Flow to Total Debt ratio", "TTM free cash flow divided by total debt."],
  ["inventories_to_working_capital_pct", "GROUP_edgar8kfs_ratio_derived2", "Fundamental", "—", true, 1206, 50.6, null, 0, 1.58, "Inventories to Working Capital Ratio", "Inventories as a percentage of working capital."],
  ["price_to_book_ratio", "GROUP_edgar8kfs_ratio_derived2", "Fundamental", "—", true, 54, 1.017667018, null, 0, 6.99, "Price to Book Ratio", "Stock price divided by book value per share."],
  ["price_to_ebitda", "GROUP_edgar8kfs_ratio_derived2", "Fundamental", "—", true, 1613, 1.016064257, null, -989000000, 3530000000, "Price to EBITDA ratio", "Market price per share divided by EBITDA per share."],
  ["price_to_free_cash_flow", "GROUP_edgar8kfs_ratio_derived2", "Fundamental", "—", true, 1224, 1.016064257, null, -130000000, 5860000000, "Price to Free Cash Flow ratio", "Period-end price divided by TTM free cash flow per share."],
  ["sales_to_marketable_securities", "GROUP_edgar8kfs_ratio_derived2", "Fundamental", "—", true, 1461, 50.6, null, -3570000, 12900000, "Sales to Marketable Securities Ratio", "Sales relative to marketable securities holdings."],
  ["sales_to_total_assets_ratio", "GROUP_edgar8kfs_ratio_derived2", "Fundamental", "—", true, 1398, 50.6, null, -751.19, 328355.97, "Sales to Total Assets Ratio", "Asset turnover: sales divided by total assets."],
  ["sell_and_admin_exp_to_net_sales_ratio", "GROUP_edgar8kfs_ratio_derived2", "Fundamental", "—", true, 1156, 50.6, null, -21923.5, 921688.12, "Operating Expenses to Net Sales Ratio", "Selling and administrative expenses relative to net sales."],
  ["total_debt_to_enterprise_value", "GROUP_edgar8kfs_ratio_derived2", "Fundamental", "—", true, 406, 1.012912442, null, -0.65, 2.57, "Total Debt to Enterprise Value (EV)", "Total debt relative to enterprise value."],

  // ───────────────────────── GROUP_intra1 ─────────────────────────
  ["close_price_last_hour", "GROUP_intra1", "Technical", "CAX_ADJ_DIV_D1", true, 3249, 1.187245, null, 0, 8000, "last trade price", "Last trade price during the afternoon trading session."],
  ["close_price_first_hour", "GROUP_intra1", "Technical", "CAX_ADJ_DIV_D1", true, 3249, 1.183152, null, 0, 1260.25, "last trade price", "Last trade price recorded after the first hour of the morning session."],
  ["high_price_last_hour", "GROUP_intra1", "Technical", "CAX_ADJ_DIV_D1", true, 3249, 1.187265, null, 0, 8000, "high price", "Highest price during the afternoon trading session."],
  ["high_price_first_hour", "GROUP_intra1", "Technical", "CAX_ADJ_DIV_D1", true, 3249, 1.185857, null, 0, 100100, "high price", "Highest price reached during the first hour of trading."],
  ["information_ratio_last_hour", "GROUP_intra1", "Technical", "—", true, 3247, 1.186275, null, -2.61, 2.12, "Investor Relations activity", "Return information ratio during the last hour of trading."],
  ["information_ratio_first_hour", "GROUP_intra1", "Technical", "—", true, 3246, 1.184392, null, -2.83, 2.19, "Investor Relations activity", "Return information ratio during the first hour of trading."],
  ["low_price_last_hour", "GROUP_intra1", "Technical", "CAX_ADJ_DIV_D1", true, 3249, 1.188147, null, 0, 1247.5, "lowest price", "Lowest price recorded during the last hour of trading."],
  ["number_of_trades_last_hour", "GROUP_intra1", "Technical", "CAX_ADJ_MUL_D1", true, 3249, 1.161616, null, 0, 449302, "number of trades", "Total number of trades executed during the last hour."],
  ["number_of_trades_first_hour", "GROUP_intra1", "Technical", "CAX_ADJ_MUL_D1", true, 3249, 1.161616, null, 0, 572183, "number of trades", "Total number of trades executed during the first hour."],
  ["open_price_last_hour", "GROUP_intra1", "Technical", "CAX_ADJ_DIV_D1", true, 3249, 1.186446, null, 0, 1271.75, "opening price", "Opening price of the asset during the last hour of trading."],
  ["open_price_first_hour", "GROUP_intra1", "Technical", "CAX_ADJ_DIV_D1", true, 3249, 1.186201, null, 0, 1254.75, "opening price", "Opening price of the asset during the first hour of trading."],
  ["return_last_hour", "GROUP_intra1", "Technical", "—", true, 3249, 1.224014, null, -1, 366.82, "trading return", "Return generated during the last hour of trading."],
  ["return_first_hour", "GROUP_intra1", "Technical", "—", true, 3248, 1.196356, null, -0.92, 4472, "trading return", "Return generated during the first hour of trading."],
  ["skew_close_last_hour", "GROUP_intra1", "Technical", "—", true, 3247, 1.186275, null, -7.63, 7.62, "skewness of asset prices", "Skewness of asset prices during the last hour of trading."],
  ["skew_close_first_hour", "GROUP_intra1", "Technical", "—", true, 3246, 1.181769, null, -7.6, 7.46, "skewness of price", "Skewness of asset prices during the first hour of trading."],
  ["skew_return_last_hour", "GROUP_intra1", "Technical", "—", true, 3247, 1.186275, null, -7.62, 7.62, "skewness of returns", "Skewness of returns during the last hour of trading."],
  ["skew_return_first_hour", "GROUP_intra1", "Technical", "—", true, 3246, 1.184392, null, -7.61, 7.57, "skewness of returns", "Skewness of returns during the first hour of trading."],
  ["skew_volume_last_hour", "GROUP_intra1", "Technical", "—", true, 3247, 1.186275, null, -2.27, 7.62, "skewness of trading volume", "Skewness of trading volume during the last hour."],
  ["skew_volume_first_hour", "GROUP_intra1", "Technical", "—", true, 3246, 1.181769, null, -2.27, 7.62, "skewness of volume", "Skewness of trading volume during the first hour."],
  ["std_close_last_hour", "GROUP_intra1", "Technical", "CAX_ADJ_DIV_D1", true, 3247, 1.186275, null, 0, 1311.08, "standard deviation of closing prices", "Standard deviation of closing prices during the last hour."],
  ["std_close_first_hour", "GROUP_intra1", "Technical", "CAX_ADJ_DIV_D1", true, 3246, 1.181769, null, 0, 259.03, "standard deviation of closing prices", "Standard deviation of closing prices during the first hour."],
  ["std_dev_return_last_hour", "GROUP_intra1", "Technical", "—", true, 3247, 1.186275, null, 0, 454.85, "standard deviation of returns", "Standard deviation of returns during the last hour."],
  ["std_dev_return_first_hour", "GROUP_intra1", "Technical", "—", true, 3246, 1.184392, null, 0, 624.2, "standard deviation of returns", "Standard deviation of returns during the first hour."],
  ["std_volume_last_hour", "GROUP_intra1", "Technical", "CAX_ADJ_MUL_D1", true, 3247, 1.186275, null, 0, 12400000, "standard deviation of trading volume", "Standard deviation of trading volume during the last hour."],
  ["std_volume_first_hour", "GROUP_intra1", "Technical", "CAX_ADJ_MUL_D1", true, 3246, 1.181769, null, 0, 8700000, "standard deviation of trading volume", "Standard deviation of trading volume during the first hour."],
  ["volume_last_hour", "GROUP_intra1", "Technical", "CAX_ADJ_MUL_D1", true, 3249, 1.175695, null, 0, 437000000, "trading volume", "Total trading volume during the last hour of the session."],
  ["volume_first_hour", "GROUP_intra1", "Technical", "CAX_ADJ_MUL_D1", true, 3249, 1.169275, null, 0, 674000000, "trading volume", "Total trading volume during the first hour of the session."],
  ["vwap_last_hour", "GROUP_intra1", "Technical", "CAX_ADJ_DIV_D1", true, 3249, 1.175453, null, 0, 1475.94, "VWAP", "Volume-weighted average price during the last hour."],
  ["vwap_first_hour", "GROUP_intra1", "Technical", "CAX_ADJ_DIV_D1", true, 3249, 1.169243, null, 0, 1249.01, "VWAP", "Volume-weighted average price during the first trading hour."],

  // ─────────────── Seasonality / calendar groups ───────────────
  ["days_since_last_fomc_meeting", "GROUP_fomc_dates", "Seasonality", "—", false, 3237, 1.033223, null, 0, 38, "Trading days since last FOMC meeting", "Trading days elapsed since the last FOMC meeting."],
  ["days_until_next_fomc_meeting", "GROUP_fomc_dates", "Seasonality", "—", false, 3237, 1.033223, null, 0, 38, "Days until next FOMC meeting", "Trading days remaining until the next FOMC meeting."],
  ["trading_days_until_next_earnings_announcement", "GROUP_trading_days_fast", "Seasonality", "—", true, 7687, 2.005409904, null, 0, 127, "trading days until next earnings announcement", "Trading days remaining until the next earnings announcement."],
  ["day_of_the_week", "GROUP_days_to_calendar_events", "Seasonality", "—", false, 3237, 1.000353, null, 1, 5, "Numeric representation of days of the week", "Day of week: 1 = Monday … 5 = Friday."],
  ["days_since_first_trading_day_of_month", "GROUP_days_to_calendar_events", "Seasonality", "—", false, 3237, 1.050093, 0, 0, 22, "Trading days since the start of the month", "Trading days elapsed since the first trading day of the month."],
  ["days_since_first_trading_day_of_quarter", "GROUP_days_to_calendar_events", "Seasonality", "—", false, 3237, 1.016158, 0, 0, 63, "Trading days since the start of the quarter", "Trading days elapsed since the first trading day of the quarter."],
  ["days_since_first_trading_day_of_year", "GROUP_days_to_calendar_events", "Seasonality", "—", false, 3237, 1.004258, 0, 0, 252, "Trading days since the start of the year", "Trading days elapsed since the first trading day of the year."],
  ["days_since_last_trading_holiday", "GROUP_days_to_calendar_events", "Seasonality", "—", false, 3237, 1.000353, null, 1, 62, "Trading days since last holiday", "Trading days elapsed since the last trading holiday."],
  ["days_since_last_monthly_options_expiration", "GROUP_days_to_calendar_events", "Seasonality", "—", false, 3237, 1.050464, 0, 0, 24, "Trading days since last options expiration", "Trading days elapsed since the last monthly options expiration."],
  ["days_since_last_quarterly_options_expiration", "GROUP_days_to_calendar_events", "Seasonality", "—", false, 3277, 1.016249, null, 0, 63, "Trading days since last quarterly options expiration", "Trading days elapsed since the last quarterly options expiration."],
  ["days_until_last_trading_day_of_month", "GROUP_days_to_calendar_events", "Seasonality", "—", false, 3237, 1.050464, 0, 0, 22, "Days until last trading day of the month", "Trading days remaining until the last trading day of the month."],
  ["days_until_last_trading_day_of_quarter", "GROUP_days_to_calendar_events", "Seasonality", "—", false, 3237, 1.016517, 0, 0, 63, "Days until last trading day of the quarter", "Trading days remaining until the last trading day of the quarter."],
  ["days_until_last_trading_day_of_year", "GROUP_days_to_calendar_events", "Seasonality", "—", false, 3237, 1.004257, 0, 0, 252, "Trading days until year-end", "Trading days remaining until the last trading day of the year."],
  ["days_until_next_trading_holiday", "GROUP_days_to_calendar_events", "Seasonality", "—", false, 3237, 1.000353, null, 1, 62, "Trading days until next holiday", "Trading days remaining until the next trading holiday."],
  ["days_until_next_monthly_options_expiration", "GROUP_days_to_calendar_events", "Seasonality", "—", false, 3237, 1.050464, 0, 0, 24, "Trading days until next options expiration", "Trading days remaining until the next monthly options expiration."],
  ["days_until_next_quarterly_options_expiration", "GROUP_days_to_calendar_events", "Seasonality", "—", false, 3237, 1.016517, 0, 0, 63, "Trading days until next quarterly options expiration", "Trading days remaining until the next quarterly options expiration."],
  ["month_of_the_year", "GROUP_days_to_calendar_events", "Seasonality", "—", false, 3237, 21.126866, null, 1, 12, "Numeric month representation", "Month of year: 1 = January … 12 = December."],
  ["quarter_of_year", "GROUP_days_to_calendar_events", "Seasonality", "—", false, 3237, 64.340909, null, 1, 4, "Quarter of the year", "Quarter of year: 1 … 4."],

  // ─────────────── Index / ETF / macro groups ───────────────
  ["ret1_gld", "GROUP_daily_etf_returns", "ETF", "—", true, 3791, 1.007968127, 0, -0.03, 0.03, "GLD ETF", "Daily return of the GLD gold-bullion ETF."],
  ["ret1_spx", "GROUP_daily_idx_derived", "Macro", "—", true, 3237, 1.001072, null, -0.09, 0.12, "1-day return of SPX", "1-day return of the S&P 500 index."],
  ["ret1_vix", "GROUP_daily_idx_derived", "Macro", "—", true, 3237, 1.004663, null, -0.3, 0.64, "VIX", "1-day return of the CBOE Volatility Index."],
  ["close_spx", "GROUP_daily_idx", "Macro", "—", true, 3251, 1.001755, null, 0, 2395.96, "SPX Closing Price", "Closing price of the S&P 500 index."],
  ["close_vix", "GROUP_daily_idx", "Macro", "—", true, 3251, 1.005638, null, 0, 80.86, "VIX Closing Price", "Closing price of the CBOE Volatility Index."],
  ["cpi_total_all_items_us", "GROUP_fred", "Macro", "—", false, null, 1, null, 0.37, 2.97, "CPI Growth Rate", "CPI for all US items, not seasonally adjusted, as a growth rate.", "1D"],
  ["cpi_all_urban_consumers", "GROUP_fred", "Macro", "—", false, null, 1, null, 288.66, 301.81, "Consumer Price Index (CPI)", "Seasonally adjusted CPI for all urban consumers (1982-84 = 100).", "1D"],
  ["cpi_all_urban_consumers_ex_food_energy", "GROUP_fred", "Macro", "—", false, null, 1, null, 290.45, 305.24, "CPI excluding food and energy", "Core CPI for all urban consumers, seasonally adjusted.", "1D"],
  ["cpi_all_urban_consumers_purchasing_power", "GROUP_fred", "Macro", "—", false, null, 1, null, 33.1, 34.6, "Consumer Price Index (CPI)", "Purchasing power of the consumer dollar, not seasonally adjusted.", "1D"],
  ["gdp_seasonally_adjusted_annual_rate", "GROUP_fred", "Macro", "—", false, null, 1, null, 24382.68, 26132.46, "Gross Domestic Product (GDP)", "US GDP in billions of dollars, seasonally adjusted annual rate.", "1D"],
  ["real_gdp_seasonally_adjusted_annual_rate", "GROUP_fred", "Macro", "—", false, null, 1, null, 19681.68, 20198.09, "Real GDP", "Real GDP in chained 2009 dollars, seasonally adjusted annual rate.", "1D"],
  ["gdp_implicit_price_deflator", "GROUP_fred", "Macro", "—", false, null, 1, null, 123.54, 129.38, "GDP Implicit Price Deflator", "Price level of domestically produced final goods and services (2009 = 100).", "1D"],
  ["gdp_now_annualized_percent_change", "GROUP_fred", "Macro", "—", false, null, 1, null, 0.67, 3.07, "GDPNow estimate", "Real-time GDPNow estimate of annualized real GDP growth.", "1D"],
  ["unemployment_rate_20_years_and_over", "GROUP_fred", "Macro", "—", false, null, 1, null, 3.1, 3.4, "Unemployment Rate for ages 20 and over", "Seasonally adjusted unemployment rate for individuals aged 20 and over.", "1D"],
  ["unemployment_level_seasonally_adjusted", "GROUP_fred", "Macro", "—", false, null, 1, null, 5670, 6059, "Unemployment Level", "Seasonally adjusted unemployment level in thousands of persons.", "1D"],
  ["wti_spot_crude_oil_price", "GROUP_fred", "Macro", "—", false, null, 1, null, 73.28, 114.84, "Spot Crude Oil Price (WTI)", "Spot price of WTI crude oil in dollars per barrel.", "1D"],
];

export const CATALOG: CatalogEntry[] = R.map((r) => ({
  key: `${r[1]}::${r[0]}`,
  name: r[0],
  dataset: r[1],
  category: r[2],
  adjustment: r[3],
  covered: r[4],
  observations: r[5],
  periodicity: r[6],
  median: r[7],
  min: r[8],
  max: r[9],
  label: r[10],
  description: r[11],
  dimension: r[12] ?? "2D",
  valueType: r[13] ?? "single",
}));

/** Unique-by-name lookup used by the expression evaluator. */
export const CATALOG_BY_NAME: Map<string, CatalogEntry> = (() => {
  const m = new Map<string, CatalogEntry>();
  for (const entry of CATALOG) if (!m.has(entry.name)) m.set(entry.name, entry);
  return m;
})();

export const DATASETS: { name: string; category: string; count: number }[] = (() => {
  const agg = new Map<string, { category: string; count: number }>();
  for (const e of CATALOG) {
    const cur = agg.get(e.dataset) ?? { category: e.category, count: 0 };
    cur.count += 1;
    agg.set(e.dataset, cur);
  }
  return [...agg.entries()].map(([name, v]) => ({ name, ...v }));
})();

export const CATEGORIES = [...new Set(CATALOG.map((e) => e.category))].sort();

/** Example alphas shipped with the workspace so the leaderboard is never empty. */
export const DEMO_ALPHAS: {
  name: string;
  expression: string;
  hypothesis: string;
  tags: string;
  config: Record<string, unknown>;
}[] = [
  {
    name: "12-1 momentum, subindustry neutral",
    expression: "neutralize(rank(ret20) - 0.3 * rank(ret1), subindustry)",
    hypothesis: "Medium-horizon momentum survives once the subindustry and short-term reversal components are stripped out.",
    tags: "momentum,technical",
    config: { quantiles: 5, rebalance: 5, neutralization: "subindustry", decay: 3, costBps: 10 },
  },
  {
    name: "One-day reversal",
    expression: "-rank(ret1)",
    hypothesis: "Overnight liquidity demand over-prices yesterday's move; it snaps back the next day.",
    tags: "reversal,technical",
    config: { quantiles: 5, rebalance: 1, neutralization: "market", decay: 0, costBps: 12 },
  },
  {
    name: "Earnings yield vs book-to-price",
    expression: "rank(earnings_yield) - rank(price_to_book_ratio)",
    hypothesis: "Cheap on earnings and book value outperforms expensive names within sectors.",
    tags: "value,fundamental",
    config: { quantiles: 5, rebalance: 5, neutralization: "sector", decay: 4, costBps: 10 },
  },
  {
    name: "Quality minus leverage",
    expression: "rank(return_on_assets) - rank(debt_to_market_cap) + rank(free_cash_flow_per_share)",
    hypothesis: "Profitable, low-leverage, cash-generative companies earn a persistent premium.",
    tags: "quality,fundamental",
    config: { quantiles: 5, rebalance: 21, neutralization: "industry", decay: 8, costBps: 8 },
  },
  {
    name: "Low idiosyncratic volatility",
    expression: "-rank(ts_std(ret1, 60))",
    hypothesis: "Calm names are systematically underpriced for risk; the low-vol anomaly pays.",
    tags: "risk,technical",
    config: { quantiles: 5, rebalance: 5, neutralization: "market", decay: 5, costBps: 8 },
  },
  {
    name: "Volume-dry momentum",
    expression: "rank(ret20) * rank(adv(20) / volume)",
    hypothesis: "Momentum persists when today's tape is quiet rather than when it is a blow-off.",
    tags: "momentum,volume",
    config: { quantiles: 5, rebalance: 5, neutralization: "industry", decay: 3, costBps: 10 },
  },
  {
    name: "Intraday handoff",
    expression: "-rank(return_first_hour) + 0.5 * rank(return_last_hour)",
    hypothesis: "The first-hour pop fades while late-day strength carries into the next session.",
    tags: "intraday,microstructure",
    config: { quantiles: 5, rebalance: 1, neutralization: "market", decay: 2, costBps: 12 },
  },
  {
    name: "VIX regime switch",
    expression: "close_vix > 22 ? -rank(ret5) : rank(ret20)",
    hypothesis: "Reversal dominates in high-volatility regimes, momentum in calm ones.",
    tags: "macro,regime",
    config: { quantiles: 5, rebalance: 5, neutralization: "market", decay: 2, costBps: 10 },
  },
  {
    name: "Turn of the month",
    expression: "(days_until_last_trading_day_of_month <= 2 or days_since_first_trading_day_of_month <= 2) ? -rank(ret1) : 0",
    hypothesis: "Turn-of-month index and payroll flows amplify one-day reversal.",
    tags: "seasonality",
    config: { quantiles: 5, rebalance: 1, neutralization: "none", decay: 0, costBps: 10 },
  },
  {
    name: "Post-announcement EPS drift",
    expression: "rank(ts_delta(basic_eps, 63)) * rank(trading_days_until_next_earnings_announcement)",
    hypothesis: "Positive EPS revisions drift upward into the next announcement window.",
    tags: "fundamental,drift",
    config: { quantiles: 5, rebalance: 5, neutralization: "industry", decay: 5, costBps: 10 },
  },
];
