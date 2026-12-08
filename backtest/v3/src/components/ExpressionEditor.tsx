"use client";

import { forwardRef, useImperativeHandle, useMemo, useRef, useState } from "react";
import { cx } from "./ui";

export type Completion = { label: string; kind: "variable" | "operator"; detail: string; insert?: string };

export type EditorHandle = { insert: (text: string) => void; focus: () => void };

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const TOKEN_RE = /(\/\/[^\n]*|#[^\n]*)|(\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)(\s*\()|([A-Za-z_][A-Za-z0-9_]*)|([+\-*/%^><=!?:;,()&|.]+)/g;

const BUILTIN_IDENTS = new Set(["true", "false", "nan", "pi", "e", "market", "and", "or", "not"]);

function highlight(src: string, functions: Set<string>, variables: Set<string>): string {
  const locals = new Set<string>();
  for (const m of src.matchAll(/(?:^|[\n;])[ \t]*([A-Za-z_][A-Za-z0-9_]*)[ \t]*=(?!=)/g)) locals.add(m[1]);
  let out = "";
  let last = 0;
  let m: RegExpExecArray | null;
  TOKEN_RE.lastIndex = 0;
  while ((m = TOKEN_RE.exec(src)) !== null) {
    out += escapeHtml(src.slice(last, m.index));
    const [full, comment, num, fn, _paren, ident, punct] = m;
    if (comment) out += `<span class="text-mist-600 italic">${escapeHtml(comment)}</span>`;
    else if (num) out += `<span class="text-warn">${escapeHtml(num)}</span>`;
    else if (fn) {
      const known = functions.has(fn.toLowerCase());
      out += `<span class="${known ? "text-flare-300" : "text-neg underline decoration-dotted"}">${escapeHtml(fn)}</span>${escapeHtml(_paren ?? "")}`;
    } else if (ident) {
      const known = variables.has(ident) || locals.has(ident) || BUILTIN_IDENTS.has(ident.toLowerCase());
      const kw = ["and", "or", "not"].includes(ident.toLowerCase());
      out += `<span class="${kw ? "text-info" : known ? "text-mist-100" : "text-neg underline decoration-dotted"}">${escapeHtml(ident)}</span>`;
    } else if (punct) out += `<span class="text-info/80">${escapeHtml(punct)}</span>`;
    else out += escapeHtml(full);
    last = m.index + full.length;
  }
  out += escapeHtml(src.slice(last));
  return out.replace(/\n/g, "<br/>") + "<br/>";
}

export const ExpressionEditor = forwardRef<
  EditorHandle,
  {
    value: string;
    onChange: (v: string) => void;
    onSubmit?: () => void;
    completions: Completion[];
    error?: { message: string; pos: number; snippet: string } | null;
    rows?: number;
    busy?: boolean;
  }
>(function ExpressionEditor({ value, onChange, onSubmit, completions, error, rows = 5, busy }, ref) {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState(0);

  const fnSet = useMemo(() => new Set(completions.filter((c) => c.kind === "operator").map((c) => c.label)), [completions]);
  const varSet = useMemo(() => new Set(completions.filter((c) => c.kind === "variable").map((c) => c.label)), [completions]);
  const html = useMemo(() => highlight(value, fnSet, varSet), [value, fnSet, varSet]);

  const caretWord = () => {
    const ta = taRef.current;
    if (!ta) return null;
    const before = value.slice(0, ta.selectionStart);
    const m = /([A-Za-z_][A-Za-z0-9_]*)$/.exec(before);
    if (!m || m[1].length < 1) return null;
    const after = value.slice(ta.selectionStart, ta.selectionStart + 1);
    if (after === "(") return null;
    return { word: m[1], start: ta.selectionStart - m[1].length, end: ta.selectionStart };
  };

  const suggestions = useMemo(() => {
    if (!open) return [];
    const w = caretWord();
    if (!w) return [];
    const q = w.word.toLowerCase();
    const scored = completions
      .filter((c) => c.label.toLowerCase().includes(q))
      .sort((a, b) => {
        const ap = a.label.toLowerCase().startsWith(q) ? 0 : 1;
        const bp = b.label.toLowerCase().startsWith(q) ? 0 : 1;
        return ap - bp || a.label.length - b.label.length;
      })
      .slice(0, 9);
    return scored.length ? scored : [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, value, completions]);

  const apply = (c: Completion) => {
    const w = caretWord();
    const ta = taRef.current;
    if (!ta) return;
    const text = c.insert ?? (c.kind === "operator" ? `${c.label}(` : c.label);
    if (w) {
      const next = value.slice(0, w.start) + text + value.slice(w.end);
      onChange(next);
      requestAnimationFrame(() => {
        ta.focus();
        const pos = w.start + text.length;
        ta.setSelectionRange(pos, pos);
      });
    } else {
      const pos = ta.selectionStart;
      onChange(value.slice(0, pos) + text + value.slice(ta.selectionEnd));
    }
    setOpen(false);
    setSel(0);
  };

  useImperativeHandle(ref, () => ({
    insert(text: string) {
      const ta = taRef.current;
      if (!ta) {
        onChange(`${value}${value && !value.endsWith(" ") ? " " : ""}${text}`);
        return;
      }
      const pos = ta.selectionStart;
      const next = value.slice(0, pos) + text + value.slice(ta.selectionEnd);
      onChange(next);
      requestAnimationFrame(() => {
        ta.focus();
        ta.setSelectionRange(pos + text.length, pos + text.length);
      });
    },
    focus() {
      taRef.current?.focus();
    },
  }));

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      onSubmit?.();
      return;
    }
    if (suggestions.length) {
      if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => (s + 1) % suggestions.length); return; }
      if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => (s - 1 + suggestions.length) % suggestions.length); return; }
      if (e.key === "Tab" || e.key === "Enter") { e.preventDefault(); apply(suggestions[sel]); return; }
      if (e.key === "Escape") { e.preventDefault(); setOpen(false); return; }
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const ta = e.currentTarget;
      const pos = ta.selectionStart;
      onChange(value.slice(0, pos) + "  " + value.slice(ta.selectionEnd));
    }
  };

  return (
    <div className="relative">
      <div
        className={cx(
          "relative overflow-hidden rounded-md border bg-ink-950/70 transition",
          error ? "border-neg/50" : "border-white/8 focus-within:border-flare-500/50 focus-within:ring-1 focus-within:ring-flare-500/20",
        )}
      >
        <div className="flex items-center justify-between border-b border-white/6 bg-white/2 px-3 py-1.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-mist-500">alpha expression</span>
          <span className="font-mono text-[10px] text-mist-500">
            {value.length} chars · ⌘/ctrl + ⏎ to run
          </span>
        </div>
        <div className="relative" style={{ height: rows * 22 + 20 }}>
          <pre
            ref={preRef}
            aria-hidden
            className="num pointer-events-none absolute inset-0 m-0 overflow-hidden whitespace-pre px-3 py-2.5 text-[13px] leading-[22px] text-mist-100"
            dangerouslySetInnerHTML={{ __html: html }}
          />
          <textarea
            ref={taRef}
            value={value}
            rows={rows}
            spellCheck={false}
            wrap="off"
            onScroll={(e) => {
              if (!preRef.current) return;
              preRef.current.scrollTop = e.currentTarget.scrollTop;
              preRef.current.scrollLeft = e.currentTarget.scrollLeft;
            }}
            onChange={(e) => {
              onChange(e.target.value);
              setOpen(true);
              setSel(0);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 120)}
            onKeyDown={onKeyDown}
            className="num absolute inset-0 h-full w-full resize-none overflow-auto whitespace-pre bg-transparent px-3 py-2.5 text-[13px] leading-[22px] text-transparent caret-flare-300 outline-none"
            placeholder="alpha = -cs_rank(ret1)"
          />
        </div>
        {busy && (
          <div className="relative h-0.5 overflow-hidden bg-white/5 sweep" />
        )}
      </div>

      {open && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-64 overflow-auto rounded-md border border-white/10 bg-ink-900/98 p-1 shadow-2xl backdrop-blur">
          {suggestions.map((c, i) => (
            <button
              key={`${c.kind}-${c.label}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => apply(c)}
              onMouseEnter={() => setSel(i)}
              className={cx(
                "flex w-full items-baseline gap-2 rounded px-2 py-1 text-left",
                i === sel ? "bg-flare-500/15" : "hover:bg-white/4",
              )}
            >
              <span className={cx("num shrink-0 text-[12px]", c.kind === "operator" ? "text-flare-300" : "text-mist-100")}>{c.label}</span>
              <span className="truncate font-mono text-[10px] text-mist-500">{c.detail}</span>
              <span className="ml-auto shrink-0 font-mono text-[9px] uppercase tracking-wider text-mist-600 text-mist-500/70">{c.kind}</span>
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="mt-2 rounded-md border border-neg/30 bg-neg/8 px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-neg">parse error</span>
            <span className="font-mono text-[10px] text-mist-500">at char {error.pos}</span>
          </div>
          <p className="mt-1 text-[12px] text-mist-200">{error.message}</p>
          <pre className="num mt-1 overflow-x-auto rounded bg-ink-950/70 px-2 py-1 text-[11px] text-neg/90">{error.snippet}</pre>
        </div>
      )}
    </div>
  );
});
