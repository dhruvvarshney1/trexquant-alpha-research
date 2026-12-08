"""Correlation of daily PnL series embedded in visible Trexsim result context."""
import json
import math


def pnl_series(raw):
    if isinstance(raw, str):
        raw = json.loads(raw)
    if isinstance(raw, dict):
        raw = raw.get("data", raw.get("simresdata", []))
    if isinstance(raw, list) and raw and isinstance(raw[0], dict) and "data" in raw[0]:
        raw = raw[0]["data"]
    series: dict[str, float] = {}
    for row in raw or []:
        if not isinstance(row, dict) or row.get("dailypnl") is None:
            continue
        try:
            series[str(row.get("timestamps"))] = float(row["dailypnl"])
        except (TypeError, ValueError):
            continue
    return series


def pearson(left: dict, right: dict) -> float | None:
    keys = sorted(left.keys() & right.keys())
    if len(keys) < 3:
        return None
    x, y = [left[k] for k in keys], [right[k] for k in keys]
    mx, my = sum(x) / len(x), sum(y) / len(y)
    dx, dy = [v - mx for v in x], [v - my for v in y]
    denom = math.sqrt(sum(v*v for v in dx) * sum(v*v for v in dy))
    return sum(a*b for a, b in zip(dx, dy)) / denom if denom else None


def highest_correlation(candidate, histories):
    series = pnl_series(candidate) if candidate else {}
    values = [pearson(series, pnl_series(item)) for item in histories if item]
    values = [abs(value) for value in values if value is not None]
    return max(values, default=None)
