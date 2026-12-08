import { OperatorSpec } from "./types";
import { TS_OPERATORS } from "./timeseries";
import { CS_OPERATORS } from "./crosssection";
import { UTIL_OPERATORS } from "./utility";

/**
 * Allowlisted operator registry. The evaluator can only call operators
 * registered here; anything else is a validation error. New TREXSIM
 * operators are added by exporting an OperatorSpec and listing it below.
 */
const ALL: OperatorSpec[] = [...TS_OPERATORS, ...CS_OPERATORS, ...UTIL_OPERATORS];

const byName = new Map<string, OperatorSpec>();
for (const op of ALL) {
  if (byName.has(op.name)) throw new Error(`Duplicate operator registration: ${op.name}`);
  byName.set(op.name, op);
}

export function getOperator(name: string): OperatorSpec | undefined {
  return byName.get(name);
}

export function listOperators(): OperatorSpec[] {
  return ALL;
}

/** Serializable operator documentation (no impl). */
export function operatorDocs() {
  return ALL.map(({ impl: _impl, ...rest }) => rest);
}

export function registerOperator(op: OperatorSpec) {
  if (byName.has(op.name)) throw new Error(`Operator already registered: ${op.name}`);
  byName.set(op.name, op);
  ALL.push(op);
}
