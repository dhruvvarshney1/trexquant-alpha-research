#!/usr/bin/env python3
"""Trexquant Alpha Forge: local, hypothesis-driven TrexSim alpha generator.

Uses a local Ollama model when available. Does not run simulations or claim IR.
Standard-library only.
"""
from __future__ import annotations

import argparse
import ast
import datetime as dt
import hashlib
import json
import random
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

VERSION = "1.0.0"
DEFAULT_MODEL = "ornith-1.5:9b"
DEFAULT_OLLAMA_URL = "http://localhost:11434/api/generate"

# Curated allowlist of fields referenced in the user's TrexSim materials.
# Keep this conservative: add fields only after checking data_description.csv.
FIELDS: dict[str, str] = {
    # Returns / market data
    "ret1": "1-day stock return", "ret5": "5-day stock return",
    "ret10": "10-day stock return", "ret20": "20-day stock return",
    "ret1_spx": "1-day S&P 500 return", "ret1_vix": "1-day VIX return",
    "close_spx": "S&P 500 close", "close_vix": "VIX close",
    "open": "adjusted open", "high": "adjusted high", "low": "adjusted low",
    "close": "adjusted close", "volume": "composite trading volume",
    "mktcap": "market capitalization", "shsfloat": "floating shares",
    "shsout": "outstanding shares",
    # Peer classifications
    "industry": "industry classification", "sector": "sector classification",
    "subindustry": "subindustry classification",
    # Fundamentals evidenced in the user's materials / existing formulas
    "cash_from_operations": "cash from operations", "earnings_yield": "earnings yield",
    "return_on_equity": "return on equity", "return_on_assets": "return on assets",
    "basic_eps": "basic EPS", "gross_profit": "gross profit",
    "total_assets": "total assets", "net_income": "net income",
    "total_debt": "total debt", "cash_ratio": "cash ratio",
    "cash_and_investments_to_current_assets_pct": "cash and investments to current assets",
    "operating_income_growth": "operating income growth", "ebitda_margin": "EBITDA margin",
    "sales_to_total_assets_ratio": "sales-to-assets ratio",
    "retained_earnings_to_total_liabilities_and_equity": "retained earnings relative to liabilities and equity",
    "cash_flow_to_net_income_ratio": "cash flow to net income ratio",
    "quick_ratio": "quick ratio", "cashdvd": "cash dividends",
    # Earnings / calendar
    "trading_days_until_next_earnings_announcement": "trading days until next earnings announcement",
    "day_of_the_week": "day of week", "month_of_the_year": "month of year",
    "quarter_of_year": "quarter of year",
    # Intraday market microstructure fields used in the user's alpha materials
    "open_price_first_hour": "first-hour open", "close_price_first_hour": "first-hour close",
    "vwap_first_hour": "first-hour VWAP", "close_price_last_hour": "last-hour close",
    "vwap_last_hour": "last-hour VWAP", "return_first_hour": "first-hour return",
    "return_last_hour": "last-hour return", "volume_first_hour": "first-hour volume",
    "volume_last_hour": "last-hour volume", "number_of_trades_first_hour": "first-hour trade count",
    "number_of_trades_last_hour": "last-hour trade count",
    "skew_return_first_hour": "first-hour return skew", "skew_return_last_hour": "last-hour return skew",
    "std_dev_return_last_hour": "last-hour return standard deviation",
}

OPERATORS: dict[str, str] = {
    "at_nan2zero": "replace non-finite values with zero",
    "at_signlog": "sign-preserving log1p transform",
    "at_signsqrt": "sign-preserving square-root transform",
    "at_zero2nan": "replace zero values with NaN",
    "cs_booksize": "normalize long and short book sizes",
    "cs_factorneut": "neutralize style-factor exposures",
    "cs_harmonic_mean": "cross-sectional harmonic mean",
    "cs_indneut": "neutralize against a grouping variable",
    "cs_poslimit": "cap single-name positions",
    "cs_rank": "cross-sectional rank",
    "cs_remove_middle": "retain only cross-sectional extremes",
    "cs_scale": "scale cross-sectional signal",
    "cs_shrink_balance": "balance long and short books",
    "cs_winsor": "winsorize/remove extremes",
    "cs_zscore": "cross-sectional z-score",
    "ts_corr_binary": "rolling per-stock correlation between two series",
    "ts_delay": "lag a field by a positive number of days",
    "ts_diff": "time-series difference",
    "ts_fill": "forward-fill historical values",
    "ts_harmonic_mean": "rolling harmonic mean",
    "ts_max": "rolling maximum",
    "ts_mean": "rolling mean",
    "ts_mean_exp": "exponentially weighted rolling mean",
    "ts_median": "rolling median",
    "ts_min": "rolling minimum",
    "ts_norm": "subtract rolling mean",
    "ts_rank": "rank current value in its own history",
    "ts_skew": "rolling skewness",
    "ts_std": "rolling standard deviation",
    "ts_std_normalized": "time-series standardization",
    "ts_sum": "rolling sum",
    "ts_zscore": "time-series z-score",
}

FAMILIES = {
    "all": "Explore several distinct families; do not return near-duplicates.",
    "peer-stat-arb": "Peer-relative and subindustry statistical arbitrage; residual dislocation, convergence, spread volatility, peer agreement.",
    "liquidity": "Abnormal-volume and liquidity-confirmed returns; attention effects, volume shocks, impact/reversal.",
    "intraday": "Intraday execution, first-hour/last-hour divergence, auction and VWAP dislocations.",
    "residual": "Market-residual and benchmark-relative moves using ret1_spx or ret1_vix where appropriate.",
    "event": "Earnings-event conditioning, pre-event drift or post-event persistence using the earnings countdown field.",
    "fundamental": "Relative valuation, cash-generation, profitability, balance-sheet signals, preferably relative to peers.",
    "volatility": "Volatility-normalized returns, volatility transitions, volatility-conditioned mean reversion.",
    "seasonality": "Calendar and options-expiration effects; only use documented calendar fields.",
    "momentum-reversal": "Interactions between short and medium horizons, skip-period reversal, conditional momentum.",
}

NP_MEMBERS = {
    "where", "exp", "log", "sqrt", "clip", "full", "nan", "inf", "zeros",
    "maximum", "minimum", "isfinite", "abs", "sign", "tanh",
}
SAFE_NAMES = {
    "np", "True", "False", "None", "float", "int", "bool", "abs", "min", "max",
    "and", "or", "not", "astype", "nan", "inf", "days", "lookback", "holding",
}

SYSTEM_PROMPT = """You are a rigorous TrexSim formulaic equity-alpha researcher. Generate executable alpha hypotheses, not simulation results. Never claim any IR is achieved or guaranteed. Prefer economically motivated diversity over cosmetic formula changes. Use only the exact field and operator allowlists provided. No imports, loops, function definitions, external libraries, custom fields, or future-looking operations. Use positive lags only. Every assignment must be on its own physical line. Include a final alpha = ... assignment. Prefer vectorized formulas. Avoid mixing incompatible units; normalize components before combining. When relevant, use industry or subindustry peer-relative signals, but do not claim this is fixed-stock pair trading. Return strict JSON only, with this schema: {\"alphas\":[{\"name\":\"short descriptive name\",\"family\":\"family\",\"thesis\":\"1-3 sentences\",\"novelty\":\"what makes it different\",\"fields\":[\"field1\"],\"code\":\"Python code with \\n escapes, one assignment per line\",\"failure_mode\":\"what could make it fail\"}]}. Generate genuinely distinct hypotheses. Do not use unsupported names. Do not use 'group_mean' or invent group operators. 'cs_indneut(signal, subindustry)' is supported. 'ts_corr_binary(A, B, n)' is available but computes a stock-level rolling correlation between two series; it does not form a direct stock-to-stock pair. Use np.where and .astype('float') only when justified. Use at_nan2zero for additions when appropriate. Do not create fake pair identifiers."""

# Distinct fallback candidates, available when Ollama is unavailable or --backend templates is chosen.
# These are starting hypotheses only and have not been simulated here.
TEMPLATES: list[dict[str, str]] = [
    {
        "name": "Peer Shock Reversion with Volume State", "family": "peer-stat-arb",
        "thesis": "Fade an unusually large five-day move relative to subindustry peers, with abnormal volume modulating conviction.",
        "novelty": "Time-series normalization of the peer spread combined with relative volume state.",
        "fields": "ret1, subindustry, volume", "failure_mode": "Volume can mark informed trading rather than temporary price pressure.",
        "code": "peer_move = cs_indneut(ts_sum(ret1, 5), subindustry)\npeer_shock = ts_zscore(peer_move, 60)\nvolume_ratio = volume / at_zero2nan(ts_mean(volume, 20))\nliquidity_weight = 0.5 + cs_rank(volume_ratio)\nsignal = -peer_shock * liquidity_weight\nalpha = cs_scale(cs_indneut(cs_rank(cs_winsor(signal, 0.02, False)), subindustry))",
    },
    {
        "name": "Skip-Three Peer Reversal", "family": "peer-stat-arb",
        "thesis": "Fade peer-relative price pressure while excluding the latest three sessions, which may contain fresh information.",
        "novelty": "Explicit skip-period design rather than contemporaneous short-window reversal.",
        "fields": "ret1, subindustry", "failure_mode": "The skipped move may still be persistent information rather than temporary pressure.",
        "code": "lagged_return = ts_sum(ts_delay(ret1, 3), 7)\npeer_lagged = cs_indneut(lagged_return, subindustry)\npeer_z = ts_zscore(peer_lagged, 60)\nsignal = -peer_z\nalpha = cs_scale(cs_indneut(cs_rank(cs_winsor(signal, 0.02, False)), subindustry))",
    },
    {
        "name": "Volatility-Scaled Peer Dislocation", "family": "peer-stat-arb",
        "thesis": "Measure peer-relative cumulative returns in units of recent idiosyncratic return volatility and fade the largest deviations.",
        "novelty": "The denominator reflects variability of peer-relative daily returns, not absolute stock volatility.",
        "fields": "ret1, subindustry", "failure_mode": "A single peer-relative daily-volatility estimate may be unstable during regime changes.",
        "code": "daily_peer_return = cs_indneut(ret1, subindustry)\npeer_cumulative = cs_indneut(ts_sum(ret1, 10), subindustry)\npeer_volatility = ts_std(daily_peer_return, 30)\nscaled_spread = peer_cumulative / at_zero2nan(peer_volatility)\nsignal = -ts_zscore(scaled_spread, 60)\nalpha = cs_scale(cs_indneut(cs_rank(cs_winsor(signal, 0.02, False)), subindustry))",
    },
    {
        "name": "Volume-Shock Reversal Asymmetry", "family": "liquidity",
        "thesis": "A peer-relative decline paired with abnormal volume may signal temporary selling pressure, while a rally on abnormal volume is treated more cautiously.",
        "novelty": "Separates negative and positive peer shocks instead of using a symmetric volume multiplier.",
        "fields": "ret1, subindustry, volume", "failure_mode": "Volume spikes can reflect permanent information; asymmetry may vary by market regime.",
        "code": "peer_move = cs_indneut(ts_sum(ret1, 4), subindustry)\nvolume_ratio = volume / at_zero2nan(ts_mean(volume, 20))\nvolume_shock = ts_zscore(volume_ratio, 60)\nnegative_shock = np.where(peer_move < 0, -peer_move, 0.0)\npositive_shock = np.where(peer_move > 0, -0.35 * peer_move, 0.0)\nsignal = (negative_shock + positive_shock) * (1.0 + cs_rank(volume_shock))\nalpha = cs_scale(cs_indneut(cs_rank(cs_winsor(signal, 0.02, False)), subindustry))",
    },
    {
        "name": "Market-Residual Shock Reversion", "family": "residual",
        "thesis": "Fade multi-day stock moves after subtracting a simple market-return component, then compare within industry peers.",
        "novelty": "Uses a rolling market sensitivity estimate rather than subtracting the benchmark one-for-one.",
        "fields": "ret1, ret1_spx, industry", "failure_mode": "The simplified sensitivity estimate is not a full rolling regression and can be noisy.",
        "code": "market_variance = ts_std(ret1_spx, 60) ** 2\nmarket_sensitivity = ts_corr_binary(ret1, ret1_spx, 60) * ts_std(ret1, 60) / at_zero2nan(ts_std(ret1_spx, 60))\nresidual_return = ret1 - market_sensitivity * ret1_spx\nresidual_shock = cs_indneut(ts_sum(residual_return, 5), industry)\nsignal = -ts_zscore(residual_shock, 60)\nalpha = cs_scale(cs_indneut(cs_rank(cs_winsor(signal, 0.02, False)), industry))",
    },
    {
        "name": "Intraday-Confirmed Peer Fade", "family": "intraday",
        "thesis": "Fade peer-relative multi-day weakness when the last-hour close is also below its VWAP, suggesting selling pressure persisted into the close.",
        "novelty": "Combines cross-day peer divergence with an independent late-session execution signal.",
        "fields": "ret1, subindustry, close_price_last_hour, vwap_last_hour", "failure_mode": "Late-day pressure may continue rather than revert, especially around news.",
        "code": "peer_shock = cs_indneut(ts_sum(ret1, 5), subindustry)\npeer_reversal = -ts_zscore(peer_shock, 60)\nclose_vwap_gap = (close_price_last_hour - vwap_last_hour) / at_zero2nan(vwap_last_hour)\nexecution_fade = -cs_zscore(close_vwap_gap)\nsignal = peer_reversal * (0.5 + cs_rank(execution_fade))\nalpha = cs_scale(cs_indneut(cs_rank(cs_winsor(signal, 0.02, False)), subindustry))",
    },
    {
        "name": "Peer Spread and Cash-Flow Confirmation", "family": "fundamental",
        "thesis": "Prefer peer-relative price laggards with stronger cash generation relative to market value.",
        "novelty": "Fundamental confirmation selects which side of a relative-price spread to own.",
        "fields": "ret1, subindustry, cash_from_operations, mktcap", "failure_mode": "Accounting data can be stale and cash flow can be lumpy.",
        "code": "peer_move = cs_indneut(ts_sum(ret1, 10), subindustry)\npeer_reversal = -ts_zscore(peer_move, 60)\ncash_yield = ts_fill(cash_from_operations) / at_zero2nan(mktcap)\nrelative_cash_yield = cs_zscore(cs_indneut(cash_yield, subindustry))\nsignal = peer_reversal + 0.5 * relative_cash_yield\nalpha = cs_scale(cs_indneut(cs_rank(cs_winsor(signal, 0.02, False)), subindustry))",
    },
    {
        "name": "VIX-State-Conditioned Peer Reversal", "family": "volatility",
        "thesis": "Scale the peer-reversion signal according to whether the VIX has recently moved unusually, testing whether dislocations behave differently in stress.",
        "novelty": "Conditions the same peer-spread mechanism on an observable market stress proxy.",
        "fields": "ret1, subindustry, ret1_vix", "failure_mode": "VIX moves can coincide with fundamental repricing rather than temporary pressure.",
        "code": "peer_shock = cs_indneut(ts_sum(ret1, 5), subindustry)\npeer_reversal = -ts_zscore(peer_shock, 60)\nvix_shock = ts_zscore(ts_sum(ret1_vix, 3), 60)\nstress_weight = 1.0 / (1.0 + at_signlog(1.0 + at_zero2nan(abs(vix_shock))))\nsignal = peer_reversal * stress_weight\nalpha = cs_scale(cs_indneut(cs_rank(cs_winsor(signal, 0.02, False)), subindustry))",
    },
    {
        "name": "Earnings-Window Peer Dislocation", "family": "event",
        "thesis": "Reduce exposure to peer-reversion signals close to earnings, when price moves may incorporate new information.",
        "novelty": "Uses event proximity as a risk filter instead of treating all peer dislocations equally.",
        "fields": "ret1, subindustry, trading_days_until_next_earnings_announcement", "failure_mode": "The countdown may not capture unanticipated announcements or all event risks.",
        "code": "peer_shock = cs_indneut(ts_sum(ret1, 5), subindustry)\npeer_reversal = -ts_zscore(peer_shock, 60)\ndays_to_event = trading_days_until_next_earnings_announcement\nevent_filter = np.where((days_to_event >= 1) & (days_to_event <= 3), 0.25, 1.0)\nsignal = peer_reversal * event_filter\nalpha = cs_scale(cs_indneut(cs_rank(cs_winsor(signal, 0.02, False)), subindustry))",
    },
    {
        "name": "Cross-Horizon Peer Dislocation", "family": "momentum-reversal",
        "thesis": "Fade a sharp short-term peer-relative move when it is inconsistent with the broader medium-term peer trend.",
        "novelty": "Defines dislocation as a horizon disagreement rather than just an extreme return.",
        "fields": "ret1, subindustry", "failure_mode": "Short-term acceleration can be the beginning of a genuine trend transition.",
        "code": "fast_peer = cs_indneut(ts_sum(ret1, 3), subindustry)\nslow_peer = cs_indneut(ts_sum(ret1, 20), subindustry)\ndivergence = fast_peer - 0.25 * slow_peer\nsignal = -ts_zscore(divergence, 45)\nalpha = cs_scale(cs_indneut(cs_rank(cs_winsor(signal, 0.02, False)), subindustry))",
    },
]


def strip_comments(code: str) -> str:
    return "\n".join(line.split("#", 1)[0].rstrip() for line in code.splitlines() if line.split("#", 1)[0].strip())


def canonical_fingerprint(code: str) -> str:
    """Fingerprint formulas while ignoring whitespace and local variable names."""
    clean = strip_comments(code)
    try:
        tree = ast.parse(clean)
    except SyntaxError:
        compact = re.sub(r"\s+", "", clean)
        return hashlib.sha256(compact.encode()).hexdigest()
    mapping: dict[str, str] = {"alpha": "alpha"}
    counter = 0
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Name) and target.id not in mapping:
                    mapping[target.id] = f"local{counter}"
                    counter += 1
    for old, new in sorted(mapping.items(), key=lambda x: -len(x[0])):
        clean = re.sub(rf"\b{re.escape(old)}\b", new, clean)
    compact = re.sub(r"\s+", "", clean)
    return hashlib.sha256(compact.encode()).hexdigest()


def validate_code(code: str) -> list[str]:
    errors: list[str] = []
    clean = strip_comments(code)
    if not clean:
        return ["empty formula"]
    if ";" in clean:
        errors.append("use one assignment per line; semicolons are not allowed")
    try:
        tree = ast.parse(clean)
    except SyntaxError as exc:
        return errors + [f"Python syntax error on line {exc.lineno}: {exc.msg}"]

    assigned: set[str] = set()
    alpha_assignments = 0
    for node in tree.body:
        if not isinstance(node, ast.Assign):
            errors.append(f"line {getattr(node, 'lineno', '?')}: only simple assignments are allowed")
            continue
        if len(node.targets) != 1 or not isinstance(node.targets[0], ast.Name):
            errors.append(f"line {node.lineno}: use one simple variable assignment per line")
            continue
        assigned.add(node.targets[0].id)
        alpha_assignments += node.targets[0].id == "alpha"
    if "alpha" not in assigned:
        errors.append("missing final 'alpha = ...' assignment")
    elif alpha_assignments > 1:
        errors.append("'alpha' must be assigned exactly once")
    final = tree.body[-1] if tree.body else None
    if not (isinstance(final, ast.Assign) and len(final.targets) == 1
            and isinstance(final.targets[0], ast.Name) and final.targets[0].id == "alpha"):
        errors.append("the last non-comment line must assign alpha")

    all_names = set(FIELDS) | set(OPERATORS) | SAFE_NAMES | set(assigned)
    np_allowed = NP_MEMBERS
    prior_assignments: set[str] = set()
    supported_expression_nodes = (ast.Name, ast.Constant, ast.BinOp, ast.UnaryOp, ast.BoolOp,
                                  ast.Compare, ast.Call, ast.Attribute, ast.Subscript, ast.Tuple,
                                  ast.List, ast.IfExp, ast.Starred, ast.operator, ast.unaryop,
                                  ast.boolop, ast.cmpop, ast.keyword, ast.Slice, ast.Load)
    for statement in tree.body:
        if not isinstance(statement, ast.Assign) or len(statement.targets) != 1 or not isinstance(statement.targets[0], ast.Name):
            continue
        for node in ast.walk(statement.value):
            if isinstance(node, ast.Name) and node.id in assigned and node.id not in prior_assignments:
                errors.append(f"line {node.lineno}: local variable '{node.id}' is used before assignment")
            if not isinstance(node, supported_expression_nodes):
                errors.append(f"line {getattr(node, 'lineno', statement.lineno)}: unsupported expression '{type(node).__name__}'")
        prior_assignments.add(statement.targets[0].id)

    for node in ast.walk(tree):
        if isinstance(node, ast.Name):
            if node.id not in all_names:
                errors.append(f"unknown identifier '{node.id}' (not in the verified field/operator allowlist)")
        elif isinstance(node, ast.Attribute):
            if isinstance(node.value, ast.Name) and node.value.id == "np":
                if node.attr not in np_allowed:
                    errors.append(f"unsupported numpy member 'np.{node.attr}'")
            elif node.attr != "astype":
                errors.append(f"unsupported attribute access '.{node.attr}'")
        elif isinstance(node, ast.Call):
            fn = node.func
            if isinstance(fn, ast.Name):
                if fn.id not in set(OPERATORS) | {"float", "int", "bool", "abs", "min", "max"}:
                    errors.append(f"unsupported function '{fn.id}()'")
            elif isinstance(fn, ast.Attribute):
                if isinstance(fn.value, ast.Name) and fn.value.id == "np" and fn.attr in np_allowed:
                    pass
                elif fn.attr == "astype":
                    pass
                else:
                    errors.append("unsupported function call")
        # Explicitly guard against a negative ts_delay argument.
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "ts_delay":
            if len(node.args) >= 2 and isinstance(node.args[1], ast.UnaryOp) and isinstance(node.args[1].op, ast.USub):
                errors.append("negative ts_delay creates forward-looking data and is forbidden")
            elif len(node.args) >= 2 and isinstance(node.args[1], ast.Constant) and isinstance(node.args[1].value, (int, float)) and node.args[1].value < 0:
                errors.append("negative ts_delay creates forward-looking data and is forbidden")

    # Deduplicate messages while keeping order.
    return list(dict.fromkeys(errors))


def _parse_ir_table(section: str) -> float | None:
    """Read IR from the first markdown stats table whose header starts with an IR column."""
    lines = [line.strip() for line in section.splitlines()]
    for index, line in enumerate(lines):
        if not line.startswith("|"):
            continue
        header = [cell.strip() for cell in line.strip("|").split("|")]
        if not header or header[0].upper() != "IR":
            continue
        for data_line in lines[index + 1:]:
            if not data_line.startswith("|"):
                break
            if set(data_line.replace("|", "").strip()) <= set("-:"):
                continue  # separator row
            cells = [cell.strip() for cell in data_line.strip("|").split("|")]
            try:
                return float(cells[0])
            except (IndexError, ValueError):
                return None
    return None


def parse_reference_db(path: Path) -> list[dict[str, Any]]:
    """Extract a compact selection of existing alpha names, IRs, and formulas from scraped Markdown."""
    if not path.exists():
        return []
    text = path.read_text(encoding="utf-8", errors="ignore")
    headings = list(re.finditer(r"(?m)^## Alpha ([^\n]+)\s*$", text))
    rows: list[dict[str, Any]] = []
    for i, match in enumerate(headings):
        section = text[match.start(): headings[i + 1].start() if i + 1 < len(headings) else len(text)]
        code_match = re.search(r"```python\s*\n(.*?)```", section, flags=re.S)
        if not code_match:
            continue
        rows.append({"name": match.group(1).strip(), "ir": _parse_ir_table(section),
                     "code": code_match.group(1).strip()})
    # Keep top reported-IR examples plus a sample from the tail of the file (often recent work).
    top = sorted((r for r in rows if r["ir"] is not None), key=lambda r: r["ir"], reverse=True)[:8]
    recent = rows[-8:]
    selected: list[dict[str, Any]] = []
    seen: set[str] = set()
    for row in top + recent:
        key = canonical_fingerprint(row["code"])
        if key not in seen:
            seen.add(key)
            selected.append(row)
    return selected


def ollama_generate(count: int, family: str, model: str, url: str, existing_names: list[str], reference_alphas: list[dict[str, Any]]) -> list[dict[str, Any]]:
    family_text = FAMILIES[family]
    field_list = "\n".join(f"- {k}: {v}" for k, v in FIELDS.items())
    op_list = "\n".join(f"- {k}({v})" for k, v in OPERATORS.items())
    existing = ", ".join(existing_names[-80:]) if existing_names else "none supplied"
    ref_parts = []
    for r in reference_alphas:
        code = r["code"][:1000].replace("```", "")
        ir_text = f"IR={r['ir']}" if r.get("ir") is not None else "IR=unknown"
        ref_parts.append(f"EXISTING ALPHA {r['name']} ({ir_text}):\n{code}")
    reference_text = "\n\n".join(ref_parts) if ref_parts else "No reference alpha database supplied."
    prompt = f"""{SYSTEM_PROMPT}

TASK: Generate {count} candidate alpha formulas.
Target family: {family} — {family_text}

VERIFIED DATA FIELDS:
{field_list}

SUPPORTED OPERATORS:
{op_list}

Previously generated candidate names (avoid these names and their core ideas): {existing}

EXISTING ALPHA DATABASE EXCERPTS — do not reproduce their central signal mechanisms or syntax with cosmetic changes:
{reference_text}

Constraints:
- Return exactly {count} candidates if possible.
- Vary the economic mechanism, not merely window lengths or wrappers.
- Every formula must be causal, use only listed fields/operators, end in alpha assignment, and have one assignment per line.
- Add a short thesis, novelty explanation, field list, and failure mode.
- JSON only. Escape newlines inside code strings. Do not wrap the JSON in Markdown.
"""
    payload = json.dumps({"model": model, "prompt": prompt, "stream": False, "options": {"temperature": 0.7}},).encode()
    req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"}, method="POST")
    with urllib.request.urlopen(req, timeout=180) as resp:
        body = json.loads(resp.read().decode("utf-8"))
    response = body.get("response", "")
    # Accommodate models that wrap the JSON in Markdown fences or add a preamble.
    response = response.strip()
    response = re.sub(r"^```(?:json)?\s*", "", response, flags=re.I)
    response = re.sub(r"\s*```$", "", response)
    start, end = response.find("{"), response.rfind("}")
    if start < 0 or end <= start:
        raise ValueError("The local model did not return a JSON object. Try again or use --backend templates.")
    parsed = json.loads(response[start:end + 1])
    alphas = parsed.get("alphas", [])
    if not isinstance(alphas, list):
        raise ValueError("Expected an 'alphas' list in the model response.")
    return alphas


def template_generate(count: int, family: str, seed: int | None = None) -> list[dict[str, Any]]:
    rng = random.Random(seed)
    chosen = [x for x in TEMPLATES if family == "all" or x["family"] == family]
    if not chosen:
        chosen = TEMPLATES
    rng.shuffle(chosen)
    # Return at most the distinct templates available for this family; when that is
    # fewer than requested the caller reports the shortage instead of duplicating.
    chosen = chosen[:count]
    out: list[dict[str, Any]] = []
    for item in chosen:
        out.append({
            "name": item["name"], "family": item["family"], "thesis": item["thesis"],
            "novelty": item["novelty"], "fields": [s.strip() for s in item["fields"].split(",")],
            "code": item["code"], "failure_mode": item["failure_mode"],
        })
    return out


def load_ledger(path: Path) -> tuple[set[str], list[str]]:
    fingerprints: set[str] = set()
    names: list[str] = []
    if path.exists():
        for line in path.read_text(encoding="utf-8").splitlines():
            try:
                item = json.loads(line)
                if item.get("fingerprint"):
                    fingerprints.add(item["fingerprint"])
                if item.get("name"):
                    names.append(item["name"])
            except json.JSONDecodeError:
                continue
    return fingerprints, names


def save_ledger(path: Path, alphas: list[dict[str, Any]]) -> None:
    with path.open("a", encoding="utf-8") as f:
        for a in alphas:
            f.write(json.dumps({
                "created_at": dt.datetime.now().isoformat(timespec="seconds"),
                "name": a.get("name", "Untitled"),
                "family": a.get("family", "unknown"),
                "fingerprint": a.get("fingerprint", ""),
                "status": a.get("status", "generated"),
            }, ensure_ascii=False) + "\n")


def render_markdown(alphas: list[dict[str, Any]], backend: str, model: str) -> str:
    now = dt.datetime.now().strftime("%Y-%m-%d %H:%M")
    chunks = [
        "# Trexquant Alpha Forge — Candidate Batch",
        f"\nGenerated: {now}  \nBackend: {backend}" + (f" ({model})" if backend == "ollama" else ""),
        "\n**Important:** These are hypotheses, not simulated results. IR > 0.07, correlation, turnover, and qualification must be verified in TrexSim.",
    ]
    for i, a in enumerate(alphas, 1):
        chunks.extend([
            f"\n## Candidate {i}: {a.get('name', 'Untitled')}",
            f"**Family:** {a.get('family', 'unspecified')}  \n**Status:** {a.get('status', 'generated')}  \n**Fields:** {', '.join(a.get('fields', []))}",
            f"\n**Thesis:** {a.get('thesis', 'Not supplied.')}",
            f"\n**Novelty:** {a.get('novelty', 'Not supplied.')}",
            "\n```python\n" + a.get("code", "") + "\n```",
            f"\n**Failure mode:** {a.get('failure_mode', 'Unknown; inspect in research.')}",
            f"\n**Validation:** {('; '.join(a.get('validation_errors', [])) if a.get('validation_errors') else 'Passed static syntax/allowlist checks; this is not simulation validation.')}",
            "\n**Research comment:** Explain the economic mechanism, what each component measures, and why the long/short direction follows from the thesis. Add slow-mode metrics and correlation results after testing.",
        ])
    return "\n".join(chunks) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate hypothesis-driven TrexSim alpha candidates locally.")
    parser.add_argument("--count", type=int, default=6, help="Number of candidates to request (default: 6).")
    parser.add_argument("--family", choices=FAMILIES.keys(), default="all", help="Research family to focus on.")
    parser.add_argument("--backend", choices=("ollama", "templates"), default="ollama", help="Local LLM or curated offline templates.")
    parser.add_argument("--model", default=DEFAULT_MODEL, help=f"Ollama model (default: {DEFAULT_MODEL}).")
    parser.add_argument("--ollama-url", default=DEFAULT_OLLAMA_URL, help="Ollama generate endpoint.")
    parser.add_argument("--output", default="alpha_candidates.md", help="Markdown output path.")
    parser.add_argument("--ledger", default="alpha_ledger.jsonl", help="Generated-candidate deduplication ledger.")
    parser.add_argument("--reference-db", default="", help="Optional scraped alpha Markdown database to use for novelty checks, e.g. trexsim-alphas-scraped.md.")
    parser.add_argument("--seed", type=int, default=None, help="Seed for offline template order.")
    parser.add_argument("--no-ledger", action="store_true", help="Do not append candidates to the local ledger.")
    args = parser.parse_args()

    if args.count < 1 or args.count > 30:
        parser.error("--count must be between 1 and 30")

    ledger_path = Path(args.ledger)
    known_fingerprints, prior_names = load_ledger(ledger_path)
    reference_alphas = parse_reference_db(Path(args.reference_db)) if args.reference_db else []
    for ref in reference_alphas:
        known_fingerprints.add(canonical_fingerprint(ref["code"]))
    backend = args.backend
    try:
        if backend == "ollama":
            candidates = ollama_generate(args.count, args.family, args.model, args.ollama_url, prior_names, reference_alphas)
        else:
            candidates = template_generate(args.count, args.family, args.seed)
    except (urllib.error.URLError, TimeoutError, ConnectionError, ValueError, json.JSONDecodeError) as exc:
        print(f"Local Ollama generation failed: {exc}", file=sys.stderr)
        print("Falling back to the offline template pack. Install/start Ollama or use --backend templates for offline mode.", file=sys.stderr)
        backend = "templates-fallback"
        candidates = template_generate(args.count, args.family, args.seed)
    if len(candidates) < args.count:
        print(f"Requested {args.count} candidates but only {len(candidates)} distinct template(s) "
              f"exist for family '{args.family}'.", file=sys.stderr)

    accepted: list[dict[str, Any]] = []
    for raw in candidates:
        if not isinstance(raw, dict):
            continue
        code = raw.get("code", "")
        if not isinstance(code, str):
            continue
        errors = validate_code(code)
        fingerprint = canonical_fingerprint(code)
        if fingerprint in known_fingerprints:
            errors.append("duplicate of a previously generated formula (local variable names ignored)")
        fields = raw.get("fields", [])
        if isinstance(fields, str):
            fields = [x.strip() for x in fields.split(",") if x.strip()]
        unknown_fields = [x for x in fields if x not in FIELDS]
        if unknown_fields:
            errors.append("unknown field(s) in declared field list: " + ", ".join(unknown_fields))
        raw["fields"] = fields
        raw["fingerprint"] = fingerprint
        raw["validation_errors"] = list(dict.fromkeys(errors))
        raw["status"] = "needs-fix" if errors else "generated; not simulated"
        if fingerprint not in known_fingerprints:
            known_fingerprints.add(fingerprint)
            accepted.append(raw)

    # If the model returns too few valid-unique formulas, preserve them and report the shortfall.
    if not accepted:
        print("No new candidates passed deduplication. Try a different family or clear/change the ledger path.", file=sys.stderr)
    output_path = Path(args.output)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(render_markdown(accepted or candidates, backend, args.model), encoding="utf-8")
    if not args.no_ledger and accepted:
        save_ledger(ledger_path, accepted)

    valid_count = sum(not a.get("validation_errors") for a in accepted)
    print(f"Wrote {len(accepted)} candidate(s) to: {output_path.resolve()}")
    print(f"Static checks passed: {valid_count}/{len(accepted)}. None have been simulated by this tool.")
    if backend == "templates-fallback" and len(accepted) < args.count:
        print(f"Offline pack provided {len(accepted)} distinct candidates for the selected family (requested {args.count}).")
    print(f"Fields available to generator: {len(FIELDS)}; documented operators available: {len(OPERATORS)}")
    if args.reference_db:
        print(f"Reference alpha examples loaded: {len(reference_alphas)} from {Path(args.reference_db)}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
