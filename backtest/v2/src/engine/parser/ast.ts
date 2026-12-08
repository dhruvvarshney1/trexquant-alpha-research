export interface Pos {
  line: number; // 1-based
  column: number; // 1-based
  offset: number;
  length: number;
}

export type Expr =
  | { kind: "number"; value: number; pos: Pos }
  | { kind: "ident"; name: string; pos: Pos }
  | { kind: "unary"; op: "-" | "+" | "!"; arg: Expr; pos: Pos }
  | { kind: "binary"; op: BinaryOp; left: Expr; right: Expr; pos: Pos }
  | { kind: "call"; name: string; args: Expr[]; pos: Pos };

export type BinaryOp = "+" | "-" | "*" | "/" | "^" | "<" | ">" | "<=" | ">=" | "==" | "!=" | "&&" | "||";

export interface Statement {
  kind: "assign" | "expr";
  target?: string;
  targetPos?: Pos;
  expr: Expr;
  pos: Pos;
}

export interface Program {
  statements: Statement[];
}

export class FormulaError extends Error {
  pos?: Pos;
  phase: "syntax" | "validation" | "execution";
  constructor(message: string, phase: "syntax" | "validation" | "execution", pos?: Pos) {
    super(message);
    this.phase = phase;
    this.pos = pos;
  }
  toJSON() {
    return { message: this.message, phase: this.phase, pos: this.pos ?? null };
  }
}
