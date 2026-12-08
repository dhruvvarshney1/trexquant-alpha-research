"""Conservative static validation using the project's curated Trexsim allowlists."""
import ast
import math

from alpha_forge import FIELDS, OPERATORS, canonical_fingerprint, validate_code as _validate


def validate(code: str, declared_fields: list[str] | None = None, config=None) -> list[str]:
    max_chars = getattr(config, "max_formula_chars", 4000)
    max_lines = getattr(config, "max_formula_lines", 40)
    max_nodes = getattr(config, "max_ast_nodes", 300)
    max_depth = getattr(config, "max_ast_depth", 24)
    if min(max_chars, max_lines, max_nodes, max_depth) < 1:
        raise ValueError("formula length and complexity limits must be positive")
    if len(code) > max_chars:
        return [f"formula exceeds maximum length ({len(code)} > {max_chars} characters)"]
    lines = len(code.splitlines())
    if lines > max_lines:
        return [f"formula exceeds maximum length ({lines} > {max_lines} lines)"]
    errors = _validate(code)
    try:
        tree = ast.parse(code)
    except SyntaxError:
        tree = None
    if tree is not None:
        nodes = list(ast.walk(tree))
        if len(nodes) > max_nodes:
            errors.append(f"formula exceeds maximum complexity ({len(nodes)} > {max_nodes} syntax nodes)")
        pending = [(tree, 1)]
        deepest = 0
        while pending:
            node, depth = pending.pop()
            deepest = max(deepest, depth)
            pending.extend((child, depth + 1) for child in ast.iter_child_nodes(node))
        if deepest > max_depth:
            errors.append(f"formula exceeds maximum nesting depth ({deepest} > {max_depth})")
    if declared_fields is not None and tree is not None:
        names = {node.id for node in ast.walk(tree) if isinstance(node, ast.Name)}
        errors.extend(f"undeclared field used: {field}" for field in names & FIELDS.keys() if field not in declared_fields)
        errors.extend(f"unknown declared field: {field}" for field in declared_fields if field not in FIELDS)
    return list(dict.fromkeys(errors))


def reconcile_fields(code: str, declared: list[str] | None) -> tuple[list[str], list[str]]:
    """Complete declarations with fields actually used in the formula and drop names outside the allowlist.

    Returns (corrected declarations, human-readable notes).
    """
    declared = list(declared or [])
    try:
        tree = ast.parse(code)
    except SyntaxError:
        tree = None
    names = ({node.id for node in ast.walk(tree) if isinstance(node, ast.Name)}
             if tree is not None else set())
    used = names & FIELDS.keys()
    seen = list(dict.fromkeys(declared))
    known = [field for field in seen if field in FIELDS]
    unknown = [field for field in seen if field not in FIELDS]
    corrected = sorted(set(known) | used)
    notes = []
    missing = sorted(used - set(known))
    if missing:
        notes.append(f"declared fields completed with used fields: {', '.join(missing)}")
    if unknown:
        notes.append(f"unknown declared fields dropped: {', '.join(unknown)}")
    return corrected, notes


def lookback(code: str) -> int:
    tree = ast.parse(code)
    windows = []
    for node in ast.walk(tree):
        if not (isinstance(node, ast.Call) and isinstance(node.func, ast.Name)
                and node.func.id.startswith("ts_") and len(node.args) > 1):
            continue
        arg = node.args[1]
        if not (isinstance(arg, ast.Constant) and isinstance(arg.value, (int, float))
                and not isinstance(arg.value, bool)):
            continue
        windows.append(math.ceil(arg.value))
    return max(windows, default=1)


def duplicate_match(code: str, experiments: list[dict], *, exclude_id: int | None = None) -> dict | None:
    """Return an earlier formula-equivalent experiment, ignoring local variable names."""
    fingerprint = canonical_fingerprint(code)
    for experiment in experiments:
        if experiment.get("id") == exclude_id:
            continue
        other = experiment.get("fingerprint") or canonical_fingerprint(experiment.get("code", ""))
        if other == fingerprint:
            return experiment
    return None


def parameter_family_fingerprint(code: str) -> str:
    """Fingerprint formula structure while ignoring numeric parameter values."""
    class ReplaceNumbers(ast.NodeTransformer):
        def visit_Constant(self, node):
            if isinstance(node.value, (int, float)) and not isinstance(node.value, bool):
                return ast.copy_location(ast.Constant(value=0), node)
            return node

    try:
        tree = ReplaceNumbers().visit(ast.parse(code))
    except SyntaxError:
        # Legacy/truncated rows must not crash post-simulation analysis of other alphas.
        return canonical_fingerprint(code)
    return canonical_fingerprint(ast.unparse(ast.fix_missing_locations(tree)))


def timing_warnings(code: str) -> list[str]:
    """Flag timing choices needing review without claiming they are definitively biased."""
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return []
    warnings = []
    if any(isinstance(node, ast.Name) and node.id == "trading_days_until_next_earnings_announcement"
           for node in ast.walk(tree)):
        warnings.append("earnings countdown depends on point-in-time event schedule availability; verify it was known on each simulated date")
    for node in ast.walk(tree):
        if not (isinstance(node, ast.Call) and isinstance(node.func, ast.Name)
                and node.func.id == "ts_delay" and len(node.args) > 1):
            continue
        offset = node.args[1]
        if isinstance(offset, ast.Constant) and isinstance(offset.value, (int, float)):
            if offset.value == 0:
                warnings.append(f"line {node.lineno}: ts_delay offset is zero; verify the input is available before the simulated return")
        else:
            warnings.append(f"line {node.lineno}: ts_delay offset is not a numeric literal; timing could not be statically verified")
    return list(dict.fromkeys(warnings))
