/**
 * T-RexSim style alpha expression parser.
 *
 * Supports:
 *   - numbers, identifiers (data variables), parentheses, list literals  [a, b]
 *   - arithmetic  + - * / % ^  and unary -
 *   - comparison  > >= < <= == != =  and logic && || & | ! (and/or/not)
 *   - ternary     cond ? a : b
 *   - function calls  cs_rank(x), ts_mean(x, 20), cs_factorneut(x, [f1, f2], int_factors=[g])
 *   - python-isms  True/False, np.abs(...), `#` comments, wrapped lines ending in "->"
 *   - statements  `a = cs_rank(ret5); b = ts_rank(volume, 20); a * b`  (an `alpha` variable wins)
 */

export type Node =
  | { k: "num"; v: number; pos: number }
  | { k: "var"; name: string; pos: number }
  | { k: "call"; name: string; args: Node[]; pos: number }
  | { k: "bin"; op: string; a: Node; b: Node; pos: number }
  | { k: "un"; op: string; a: Node; pos: number }
  | { k: "tern"; c: Node; a: Node; b: Node; pos: number }
  | { k: "list"; items: Node[]; pos: number }
  | { k: "kw"; name: string; value: Node; pos: number };

export type Statement =
  | { k: "assign"; name: string; value: Node; pos: number }
  | { k: "expr"; value: Node; pos: number };

export type Program = { statements: Statement[] };

export type Tok =
  | { t: "num"; v: number; pos: number }
  | { t: "ident"; v: string; pos: number }
  | { t: "op"; v: string; pos: number }
  | { t: "eof"; pos: number };

export class ExpressionError extends Error {
  pos: number;
  snippet: string;
  constructor(message: string, source: string, pos: number) {
    super(message);
    this.name = "ExpressionError";
    this.pos = pos;
    const start = Math.max(0, pos - 28);
    const end = Math.min(source.length, pos + 28);
    this.snippet = `${start > 0 ? "…" : ""}${source.slice(start, end).replace(/\n/g, " ⏎ ")}${end < source.length ? "…" : ""}`;
  }
}

/**
 * Code copied from the T-RexSim UI is hard-wrapped: a physical line that is too long ends with
 * " ->" and continues, mid-token, on the next indented line. Re-join those before parsing.
 */
export function normalizeSource(src: string): string {
  return src.replace(/\r/g, "").replace(/[ \t]*->[ \t]*\n[ \t]*/g, "");
}

const OPS = [
  "&&", "||", "==", "!=", ">=", "<=", "?", ":", "+", "-", "*", "/", "%", "^", ">", "<", "=", "!", "(", ")", "[", "]", ",", ";", "&", "|",
];

const MODULE_PREFIXES = new Set(["np", "numpy", "math", "pd"]);

export function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === " " || c === "\t" || c === "\n" || c === "\r") { i++; continue; }
    if ((c === "/" && src[i + 1] === "/") || c === "#") {
      while (i < src.length && src[i] !== "\n") i++;
      continue;
    }
    if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(src[i + 1] ?? ""))) {
      let j = i;
      while (j < src.length && /[0-9._]/.test(src[j])) j++;
      if (/[eE]/.test(src[j] ?? "") && /[0-9+-]/.test(src[j + 1] ?? "")) {
        j++;
        if (/[+-]/.test(src[j])) j++;
        while (j < src.length && /[0-9]/.test(src[j])) j++;
      }
      const raw = src.slice(i, j).replace(/_/g, "");
      const v = Number(raw);
      if (!Number.isFinite(v)) throw new ExpressionError(`invalid number "${raw}"`, src, i);
      out.push({ t: "num", v, pos: i });
      i = j;
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i;
      while (j < src.length && /[A-Za-z0-9_]/.test(src[j])) j++;
      let word = src.slice(i, j);
      // np.abs → abs
      while (MODULE_PREFIXES.has(word) && src[j] === "." && /[A-Za-z_]/.test(src[j + 1] ?? "")) {
        let k = j + 1;
        while (k < src.length && /[A-Za-z0-9_]/.test(src[k])) k++;
        word = src.slice(j + 1, k);
        j = k;
      }
      out.push({ t: "ident", v: word, pos: i });
      i = j;
      continue;
    }
    const op = OPS.find((o) => src.startsWith(o, i));
    if (!op) throw new ExpressionError(`unexpected character "${c}"`, src, i);
    out.push({ t: "op", v: op, pos: i });
    i += op.length;
  }
  out.push({ t: "eof", pos: src.length });
  return out;
}

type ParserState = { src: string; toks: Tok[]; i: number; functions: Set<string> };

function peek(s: ParserState, k = 0): Tok {
  return s.toks[Math.min(s.i + k, s.toks.length - 1)];
}

function isOp(s: ParserState, v: string): boolean {
  const t = peek(s);
  return t.t === "op" && t.v === v;
}

function eatOp(s: ParserState, v: string): boolean {
  if (isOp(s, v)) { s.i++; return true; }
  return false;
}

function fail(s: ParserState, msg: string): never {
  throw new ExpressionError(msg, s.src, peek(s).pos);
}

function describe(t: Tok): string {
  if (t.t === "eof") return "end of expression";
  if (t.t === "num") return String(t.v);
  return t.v;
}

function parseProgram(src: string, functions: Set<string>): Program {
  const s: ParserState = { src, toks: tokenize(src), i: 0, functions };
  const statements: Statement[] = [];
  while (peek(s).t !== "eof") {
    if (isOp(s, ";")) { s.i++; continue; }
    const head = peek(s);
    const nxt = peek(s, 1);
    const pos = head.pos;
    if (head.t === "ident" && nxt.t === "op" && nxt.v === "=" && !functions.has(head.v.toLowerCase())) {
      s.i += 2;
      statements.push({ k: "assign", name: head.v, value: parseExpr(s), pos });
    } else {
      statements.push({ k: "expr", value: parseExpr(s), pos });
    }
    // statements are separated by `;` or by a line break (python style)
    if (!eatOp(s, ";") && peek(s).t !== "eof") {
      const prevEnd = s.toks[s.i - 1].pos;
      const between = src.slice(prevEnd, peek(s).pos);
      if (!between.includes("\n")) fail(s, `expected ";" or end of line, found "${describe(peek(s))}"`);
    }
  }
  if (!statements.length) throw new ExpressionError("expression is empty", src, 0);
  return { statements };
}

function parseExpr(s: ParserState): Node {
  const base = parseBinary(s, 0);
  if (isOp(s, "?")) {
    s.i++;
    const a = parseExpr(s);
    if (!eatOp(s, ":")) fail(s, 'expected ":" in ternary expression');
    const b = parseExpr(s);
    return { k: "tern", c: base, a, b, pos: base.pos };
  }
  return base;
}

const PRECEDENCE: Record<string, number> = {
  "||": 1, "|": 1, or: 1,
  "&&": 2, "&": 2, and: 2,
  "==": 3, "!=": 3, ">": 3, "<": 3, ">=": 3, "<=": 3, "=": 3,
  "+": 4, "-": 4,
  "*": 5, "/": 5, "%": 5,
  "^": 6,
};

function currentOp(s: ParserState): { op: string; prec: number } | null {
  const t = peek(s);
  if (t.t === "op") {
    const p = PRECEDENCE[t.v];
    return p ? { op: t.v, prec: p } : null;
  }
  if (t.t === "ident") {
    const w = t.v.toLowerCase();
    if (w === "and" || w === "or") return { op: w, prec: PRECEDENCE[w] };
  }
  return null;
}

function parseBinary(s: ParserState, minPrec: number): Node {
  let left = parseUnary(s);
  for (;;) {
    const cur = currentOp(s);
    if (!cur || cur.prec < minPrec) break;
    s.i++;
    const right = parseBinary(s, cur.op === "^" ? cur.prec : cur.prec + 1);
    left = { k: "bin", op: cur.op, a: left, b: right, pos: left.pos };
  }
  return left;
}

function parseUnary(s: ParserState): Node {
  const t = peek(s);
  if (t.t === "op" && (t.v === "-" || t.v === "+" || t.v === "!")) {
    s.i++;
    const a = parseUnary(s);
    if (t.v === "+") return a;
    return { k: "un", op: t.v, a, pos: t.pos };
  }
  if (t.t === "ident" && t.v.toLowerCase() === "not") {
    s.i++;
    return { k: "un", op: "!", a: parseUnary(s), pos: t.pos };
  }
  return parsePrimary(s);
}

function parsePrimary(s: ParserState): Node {
  const t = peek(s);
  if (t.t === "num") { s.i++; return { k: "num", v: t.v, pos: t.pos }; }
  if (t.t === "ident") {
    s.i++;
    if (isOp(s, "(")) {
      s.i++;
      const args: Node[] = [];
      if (!isOp(s, ")")) {
        for (;;) {
          const h = peek(s);
          const n = peek(s, 1);
          if (h.t === "ident" && n.t === "op" && n.v === "=") {
            s.i += 2;
            args.push({ k: "kw", name: h.v, value: parseExpr(s), pos: h.pos });
          } else args.push(parseExpr(s));
          if (eatOp(s, ",")) {
            if (isOp(s, ")")) break; // trailing comma
            continue;
          }
          break;
        }
      }
      if (!eatOp(s, ")")) fail(s, `expected ")" to close ${t.v}(`);
      return { k: "call", name: t.v.toLowerCase(), args, pos: t.pos };
    }
    const lower = t.v.toLowerCase();
    if (lower === "and" || lower === "or" || lower === "not") fail(s, `"${t.v}" is a reserved keyword`);
    return { k: "var", name: t.v, pos: t.pos };
  }
  if (t.t === "op" && t.v === "(") {
    s.i++;
    const inner = parseExpr(s);
    if (!eatOp(s, ")")) fail(s, 'expected ")"');
    return inner;
  }
  if (t.t === "op" && t.v === "[") {
    s.i++;
    const items: Node[] = [];
    if (!isOp(s, "]")) {
      for (;;) {
        items.push(parseExpr(s));
        if (eatOp(s, ",")) {
          if (isOp(s, "]")) break;
          continue;
        }
        break;
      }
    }
    if (!eatOp(s, "]")) fail(s, 'expected "]" to close the list');
    return { k: "list", items, pos: t.pos };
  }
  return fail(s, `unexpected token "${describe(t)}"`);
}

export type ParseResult = { program: Program; variables: string[] };

/** Parse and return the AST plus every free data variable it references. */
export function parseExpression(src: string, functions: Set<string>, known: Set<string>): ParseResult {
  const program = parseProgram(src, functions);
  const variables = new Set<string>();
  const walk = (node: Node, scope: Set<string>): void => {
    switch (node.k) {
      case "num": return;
      case "var":
        if (!scope.has(node.name) && !known.has(node.name.toLowerCase())) variables.add(node.name);
        return;
      case "un": return walk(node.a, scope);
      case "bin": walk(node.a, scope); walk(node.b, scope); return;
      case "tern": walk(node.c, scope); walk(node.a, scope); walk(node.b, scope); return;
      case "kw": return walk(node.value, scope);
      case "list": for (const it of node.items) walk(it, scope); return;
      case "call": for (const a of node.args) walk(a, scope); return;
    }
  };
  const scope = new Set<string>();
  for (const st of program.statements) {
    walk(st.value, scope);
    if (st.k === "assign") scope.add(st.name);
  }
  return { program, variables: [...variables] };
}

/** Pretty-print an AST back to a canonical expression string. */
export function stringify(node: Node): string {
  switch (node.k) {
    case "num": return String(node.v);
    case "var": return node.name;
    case "un": return `${node.op}${stringify(node.a)}`;
    case "bin": return `(${stringify(node.a)} ${node.op} ${stringify(node.b)})`;
    case "tern": return `(${stringify(node.c)} ? ${stringify(node.a)} : ${stringify(node.b)})`;
    case "kw": return `${node.name}=${stringify(node.value)}`;
    case "list": return `[${node.items.map(stringify).join(", ")}]`;
    case "call": return `${node.name}(${node.args.map(stringify).join(", ")})`;
  }
}
