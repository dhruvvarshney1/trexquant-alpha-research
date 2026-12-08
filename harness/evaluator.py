"""Normalize Trexsim snapshots and apply configurable qualification filters."""
import json
import math


def _number(value):
    if value is None or isinstance(value, bool):
        return None
    try:
        number = float(str(value).replace("%", "").replace(",", "").replace("$", "").strip())
        return number if math.isfinite(number) else None
    except (TypeError, ValueError):
        return None


def normalize_result(result: dict) -> dict:
    """Keep the original snapshot while standardizing fields used by evaluation."""
    if not isinstance(result, dict):
        raise TypeError("simulation result must be an object")
    normalized = dict(result)
    source = result.get("metrics") if isinstance(result.get("metrics"), dict) else result
    aliases = {"ir": ("ir", "IR"), "ret": ("ret", "return", "Return"),
               "tvr": ("tvr", "TVR"), "dd": ("dd", "drawdown", "Drawdown"),
               "irTvr": ("irTvr", "ir_tvr", "IR/TVR"),
               "fitness": ("fitness", "Fitness"), "cs": ("cs", "CS"),
               "maxCorrelation": ("maxCorrelation", "max_correlation")}
    metrics = dict(source)
    for key, value in tuple(metrics.items()):
        numeric = _number(value)
        if numeric is not None:
            metrics[key] = numeric
    for key, names in aliases.items():
        metrics[key] = _number(next((source[name] for name in names if source.get(name) is not None), None))
        for name in names:
            if name != key:
                metrics.pop(name, None)
    metrics["booksize"] = source.get("booksize", source.get("book_size"))
    if metrics["booksize"] is not None:
        metrics.pop("book_size", None)
    metrics["numStocks"] = source.get("numStocks", source.get("num_stocks", source.get("numstks")))
    for alias in ("num_stocks", "numstks"):
        if alias != "numStocks" and metrics["numStocks"] is not None:
            metrics.pop(alias, None)
    metrics["liq"] = _number(source.get("liq", source.get("liquidity")))
    metrics["liqn"] = _number(source.get("liqn", source.get("liquidity_n")))
    for key, alias in (("liq", "liquidity"), ("liqn", "liquidity_n")):
        if metrics[key] is not None:
            metrics.pop(alias, None)
    normalized["metrics"] = metrics
    settings = result.get("settings") if isinstance(result.get("settings"), dict) else {}
    normalized["mode"] = str(result.get("mode") or settings.get("mode") or "").lower().removeprefix("os_") or None
    normalized["status"] = str(result.get("status") or "").lower() or None
    return normalized


def compare_with_history(result: dict, rows: list[dict], parent_id=None) -> list[dict]:
    """Compare actual result metrics and P&L series with prior completed runs."""
    from correlation import pearson, pnl_series

    current = normalize_result(result)
    current_metrics = current["metrics"]
    comparisons = []
    for row in rows:
        raw = row.get("result")
        if not raw:
            continue
        prior_result = json.loads(raw) if isinstance(raw, str) else raw
        prior = normalize_result(prior_result)
        if prior.get("status") not in {"success", "complete", "completed", "done"}:
            continue
        prior_metrics = prior["metrics"]
        setting_keys = ("region", "universe", "neutralization", "delay")
        settings_match = (current.get("mode") is not None and current.get("mode") == prior.get("mode")
                          and all(current.get("settings", {}).get(key) is not None
                                  and current.get("settings", {}).get(key) == prior.get("settings", {}).get(key)
                                  for key in setting_keys))
        deltas = {key: current_metrics[key] - prior_metrics[key]
                  for key in current_metrics.keys() & prior_metrics.keys()
                  if settings_match
                  and isinstance(current_metrics[key], (int, float)) and not isinstance(current_metrics[key], bool)
                  and isinstance(prior_metrics[key], (int, float)) and not isinstance(prior_metrics[key], bool)
                  and key not in {"maxCorrelation", "researchScore", "parameter_variant_count", "parameter_ir_range"}}
        left, right = pnl_series(current.get("simresdata")), pnl_series(prior.get("simresdata"))
        comparisons.append({"id": row["id"], "alpha_id": row.get("alpha_id"), "is_parent": row["id"] == parent_id,
                            "settings_match": settings_match,
                            "metric_deltas": deltas, "daily_pnl_correlation": pearson(left, right) if left and right else None})
    return comparisons


def evaluate(result: dict, config, *, require_slow: bool = True) -> tuple[bool, list[str]]:
    result = normalize_result(result)
    metrics = result["metrics"]
    limits = {"ir": (config.min_ir, "min"), "fitness": (config.min_fitness, "min"),
              "dd": (config.max_drawdown, "max"),
              "tvr": (config.max_turnover, "max"), "irTvr": (config.min_ir_tvr, "min")}
    errors = []
    if metrics.get("ret") is None:
        errors.append("missing ret")
    if metrics.get("ir") is None:
        errors.append("missing ir")
    for key, (limit, direction) in limits.items():
        if limit is None:
            continue
        value = metrics.get(key)
        if value is None:
            errors.append(f"missing {key}")
        elif direction == "min" and value < limit:
            errors.append(f"{key} {value} below {limit}")
        elif direction == "max" and value > limit:
            errors.append(f"{key} {value} above {limit}")
    for key, limit in config.metric_minimums.items():
        value = metrics.get(key)
        if value is None:
            errors.append(f"missing configured metric {key}")
        elif value < limit:
            errors.append(f"{key} {value} below {limit}")
    for key, limit in config.metric_maximums.items():
        value = metrics.get(key)
        if value is None:
            errors.append(f"missing configured metric {key}")
        elif value > limit:
            errors.append(f"{key} {value} above {limit}")
    if result.get("status") not in {"success", "complete", "completed", "done"}:
        errors.append("simulation has not completed successfully")
    if result.get("error"):
        errors.append(f"simulation error: {result['error']}")
    if require_slow and result.get("mode") != "slow":
        errors.append("qualification requires a slow simulation")
    correlation = metrics.get("maxCorrelation")
    if correlation is not None and config.max_correlation is not None and correlation > config.max_correlation:
        errors.append(f"candidate correlation {correlation:.3f} exceeds {config.max_correlation}")
    return not errors, errors


def candidate_score(metrics: dict, config) -> float | None:
    """Weighted score using only configured, present Trexsim metrics."""
    weights = config.score_weights
    if any(metrics.get(key) is None for key in weights):
        return None
    return sum(float(metrics[key]) * weight for key, weight in weights.items())
