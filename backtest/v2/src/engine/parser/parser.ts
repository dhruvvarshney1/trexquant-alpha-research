import { BinaryOp, Expr, FormulaError, Pos, Program, Statement } from "./ast";

/**
 * Restricted expression language (TREXSIM-style):
 *
 *   program   := (statement NEWLINE?)*
 *   statement := IDENT '=' expr | expr
 *   expr      := or
 *   or        := and ('||' and)*
 *   and       := cmp ('&&' cmp)*
 *   cmp       := add (('<'|'>'|'<='|'>='|'=='|'!=') add)*
 *   add       := mul (('+'|'-') mul)*
 *   mul       := unary (('*'|'/') unary)*
 *   unary     := ('-'|'+'|'!') unary | power
 *   power     := primary ('^' | '**') unary)?        (right-assoc)
 *   primary   := NUMBER | IDENT | IDENT '(' args ')' | '(' expr ')'
 *
 * Comments start with '#'. Statements are separated by newlines or ';'.
 * A statement may continue on the next line while parentheses are open.
 * Nothing in this grammar can reach the host language: there are no
 * attribute accesses, indexing, strings, lambdas, or keywords.
 */

type TokType = "num" | "ident" | "op" | "lparen" | "rparen" | "comma" | "assign" | "newline" | "eof";
interface Token {
  type: TokType;
  value: string;
  pos: Pos;
}

export function tokenize(src: string): Token[] {
  const toks: Token[] = [];
  let i = 0;
  let line = 1;
  let lineStart = 0;
  const mk = (type: TokType, value: string, start: number): Token => ({
    type,
    value,
    pos: { line, column: start - lineStart + 1, offset: start, length: Math.max(1, i - start) },
  });
  while (i < src.length) {
    const c = src[i];
    if (c === "#") {
      while (i < src.length && src[i] !== "\n") i++;
      continue;
    }
    if (c === "\n" || c === ";") {
      const s = i;
      i++;
      toks.push(mk("newline", c, s));
      if (c === "\n") {
        line++;
        lineStart = i;
      }
      continue;
    }
    if (c === " " || c === "\t" || c === "\r") {
      i++;
      continue;
    }
    if (/[0-9.]/.test(c)) {
      const s = i;
      while (i < src.length && /[0-9._]/.test(src[i])) i++;
      if (i < src.length && /[eE]/.test(src[i]) && /[0-9+-]/.test(src[i + 1] ?? "")) {
        i++;
        if (/[+-]/.test(src[i])) i++;
        while (i < src.length && /[0-9]/.test(src[i])) i++;
      }
      const text = src.slice(s, i).replace(/_/g, "");
      if (text === "." || !Number.isFinite(Number(text))) throw new FormulaError(`Invalid number '${src.slice(s, i)}'`, "syntax", mk("num", text, s).pos);
      toks.push(mk("num", text, s));
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      const s = i;
      while (i < src.length && /[A-Za-z0-9_]/.test(src[i])) i++;
      toks.push(mk("ident", src.slice(s, i), s));
      continue;
    }
    const two = src.slice(i, i + 2);
    if (["<=", ">=", "==", "!=", "&&", "||", "**"].includes(two)) {
      const s = i;
      i += 2;
      toks.push(mk("op", two === "**" ? "^" : two, s));
      continue;
    }
    if ("+-*/^<>!".includes(c)) {
      const s = i;
      i++;
      toks.push(mk("op", c, s));
      continue;
    }
    if (c === "=") {
      const s = i;
      i++;
      toks.push(mk("assign", "=", s));
      continue;
    }
    if (c === "(") {
      const s = i;
      i++;
      toks.push(mk("lparen", c, s));
      continue;
    }
    if (c === ")") {
      const s = i;
      i++;
      toks.push(mk("rparen", c, s));
      continue;
    }
    if (c === ",") {
      const s = i;
      i++;
      toks.push(mk("comma", c, s));
      continue;
    }
    const s = i;
    i++;
    throw new FormulaError(`Unexpected character '${c}'`, "syntax", mk("op", c, s).pos);
  }
  toks.push({ type: "eof", value: "", pos: { line, column: i - lineStart + 1, offset: i, length: 1 } });
  return toks;
}

class Parser {
  private i = 0;
  private depth = 0;
  constructor(private toks: Token[]) {}

  private peek(): Token {
    // Inside parentheses, newlines are insignificant.
    while (this.depth > 0 && this.toks[this.i].type === "newline") this.i++;
    return this.toks[this.i];
  }
  private next(): Token {
    const t = this.peek();
    this.i++;
    return t;
  }
  private expect(type: TokType, what: string): Token {
    const t = this.peek();
    if (t.type !== type) throw new FormulaError(`Expected ${what} but found ${describe(t)}`, "syntax", t.pos);
    return this.next();
  }

  parseProgram(): Program {
    const statements: Statement[] = [];
    for (;;) {
      while (this.peek().type === "newline") this.next();
      if (this.peek().type === "eof") break;
      statements.push(this.parseStatement());
      const t = this.peek();
      if (t.type !== "newline" && t.type !== "eof") throw new FormulaError(`Unexpected ${describe(t)} after expression`, "syntax", t.pos);
    }
    return { statements };
  }

  private parseStatement(): Statement {
    const t = this.peek();
    if (t.type === "ident" && this.toks[this.i + 1]?.type === "assign") {
      this.next();
      this.next();
      const expr = this.parseExpr();
      return { kind: "assign", target: t.value, targetPos: t.pos, expr, pos: t.pos };
    }
    const expr = this.parseExpr();
    return { kind: "expr", expr, pos: expr.pos };
  }

  parseExpr(): Expr {
    return this.parseOr();
  }
  private parseOr(): Expr {
    let left = this.parseAnd();
    while (this.peek().type === "op" && this.peek().value === "||") {
      const op = this.next();
      const right = this.parseAnd();
      left = { kind: "binary", op: "||", left, right, pos: op.pos };
    }
    return left;
  }
  private parseAnd(): Expr {
    let left = this.parseCmp();
    while (this.peek().type === "op" && this.peek().value === "&&") {
      const op = this.next();
      const right = this.parseCmp();
      left = { kind: "binary", op: "&&", left, right, pos: op.pos };
    }
    return left;
  }
  private parseCmp(): Expr {
    let left = this.parseAdd();
    while (this.peek().type === "op" && ["<", ">", "<=", ">=", "==", "!="].includes(this.peek().value)) {
      const op = this.next();
      const right = this.parseAdd();
      left = { kind: "binary", op: op.value as BinaryOp, left, right, pos: op.pos };
    }
    return left;
  }
  private parseAdd(): Expr {
    let left = this.parseMul();
    while (this.peek().type === "op" && (this.peek().value === "+" || this.peek().value === "-")) {
      const op = this.next();
      const right = this.parseMul();
      left = { kind: "binary", op: op.value as BinaryOp, left, right, pos: op.pos };
    }
    return left;
  }
  private parseMul(): Expr {
    let left = this.parseUnary();
    while (this.peek().type === "op" && (this.peek().value === "*" || this.peek().value === "/")) {
      const op = this.next();
      const right = this.parseUnary();
      left = { kind: "binary", op: op.value as BinaryOp, left, right, pos: op.pos };
    }
    return left;
  }
  private parseUnary(): Expr {
    const t = this.peek();
    if (t.type === "op" && (t.value === "-" || t.value === "+" || t.value === "!")) {
      this.next();
      const arg = this.parseUnary();
      return { kind: "unary", op: t.value as "-" | "+" | "!", arg, pos: t.pos };
    }
    return this.parsePower();
  }
  private parsePower(): Expr {
    const base = this.parsePrimary();
    if (this.peek().type === "op" && this.peek().value === "^") {
      const op = this.next();
      const exp = this.parseUnary();
      return { kind: "binary", op: "^", left: base, right: exp, pos: op.pos };
    }
    return base;
  }
  private parsePrimary(): Expr {
    const t = this.peek();
    if (t.type === "num") {
      this.next();
      return { kind: "number", value: Number(t.value), pos: t.pos };
    }
    if (t.type === "ident") {
      this.next();
      if (this.toks[this.i]?.type === "lparen") {
        this.next();
        this.depth++;
        const args: Expr[] = [];
        if (this.peek().type !== "rparen") {
          for (;;) {
            args.push(this.parseExpr());
            if (this.peek().type === "comma") {
              this.next();
              continue;
            }
            break;
          }
        }
        const close = this.peek();
        if (close.type !== "rparen") throw new FormulaError(`Expected ',' or ')' in call to ${t.value}() but found ${describe(close)}`, "syntax", close.pos);
        this.next();
        this.depth--;
        return { kind: "call", name: t.value, args, pos: t.pos };
      }
      return { kind: "ident", name: t.value, pos: t.pos };
    }
    if (t.type === "lparen") {
      this.next();
      this.depth++;
      const e = this.parseExpr();
      this.expect("rparen", "')'");
      this.depth--;
      return e;
    }
    if (t.type === "eof" || t.type === "newline") throw new FormulaError("Unexpected end of expression", "syntax", t.pos);
    throw new FormulaError(`Unexpected ${describe(t)}`, "syntax", t.pos);
  }
}

function describe(t: Token): string {
  switch (t.type) {
    case "eof":
      return "end of input";
    case "newline":
      return "end of line";
    default:
      return `'${t.value}'`;
  }
}

export function parseFormula(src: string): Program {
  const toks = tokenize(src);
  const program = new Parser(toks).parseProgram();
  if (!program.statements.length) throw new FormulaError("Formula is empty", "syntax");
  return program;
}

/** Collect identifiers referenced (not call names) and names assigned. */
export function collectIdentifiers(program: Program): { referenced: Set<string>; assigned: Set<string>; calls: Set<string> } {
  const referenced = new Set<string>();
  const calls = new Set<string>();
  const assigned = new Set<string>();
  const walk = (e: Expr) => {
    switch (e.kind) {
      case "ident":
        referenced.add(e.name);
        break;
      case "unary":
        walk(e.arg);
        break;
      case "binary":
        walk(e.left);
        walk(e.right);
        break;
      case "call":
        calls.add(e.name);
        e.args.forEach(walk);
        break;
    }
  };
  for (const s of program.statements) {
    walk(s.expr);
    if (s.kind === "assign" && s.target) assigned.add(s.target);
  }
  return { referenced, assigned, calls };
}
