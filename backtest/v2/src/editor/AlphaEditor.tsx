"use client";
import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import type { OnMount } from "@monaco-editor/react";
import type { editor as MEditor, Position } from "monaco-editor";
import type { OperatorDoc, RegistryItem } from "@/api/client";
import type { Diagnostic } from "@/engine/parser/evaluator";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false, loading: () => <div className="h-full w-full animate-pulse bg-slate-900/90" /> });

type Monaco = Parameters<OnMount>[1];
type Editor = Parameters<OnMount>[0];

const LANG = "trexsim";

export interface EditorVariable {
  name: string;
  description: string;
  loaded: boolean;
  category?: string;
  type?: string;
}

interface Props {
  value: string;
  onChange: (v: string) => void;
  operators: OperatorDoc[];
  variables: EditorVariable[];
  diagnostics: Diagnostic[];
  height?: number | string;
  onRun?: () => void;
}

function registerLanguage(monaco: Monaco, operators: OperatorDoc[], variables: EditorVariable[]) {
  const g = globalThis as typeof globalThis & { __trexsimLang?: boolean; __trexsimDisposables?: { dispose(): void }[] };
  if (!g.__trexsimLang) {
    monaco.languages.register({ id: LANG });
    monaco.languages.setLanguageConfiguration(LANG, {
      comments: { lineComment: "#" },
      brackets: [["(", ")"]],
      autoClosingPairs: [{ open: "(", close: ")" }],
    });
    monaco.editor.defineTheme("trexsim-dark", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "keyword.ts", foreground: "7dd3fc" },
        { token: "keyword.cs", foreground: "c4b5fd" },
        { token: "keyword.util", foreground: "fcd34d" },
        { token: "variable.loaded", foreground: "86efac" },
        { token: "variable.registered", foreground: "fda4af", fontStyle: "italic" },
        { token: "identifier", foreground: "e2e8f0" },
        { token: "number", foreground: "fbbf24" },
        { token: "comment", foreground: "64748b", fontStyle: "italic" },
      ],
      colors: { "editor.background": "#0f172a" },
    });
    g.__trexsimLang = true;
  }
  // (Re)register providers with the current symbol tables.
  for (const d of g.__trexsimDisposables ?? []) d.dispose();
  const tsOps = operators.filter((o) => o.category === "time-series").map((o) => o.name);
  const csOps = operators.filter((o) => o.category === "cross-sectional").map((o) => o.name);
  const utilOps = operators.filter((o) => o.category === "utility" || o.category === "arithmetic").map((o) => o.name);
  const loaded = variables.filter((v) => v.loaded).map((v) => v.name);
  const registered = variables.filter((v) => !v.loaded).map((v) => v.name);
  const d1 = monaco.languages.setMonarchTokensProvider(LANG, {
    tsOps,
    csOps,
    utilOps,
    loaded,
    registered,
    tokenizer: {
      root: [
        [/#.*$/, "comment"],
        [/\d+(\.\d+)?([eE][+-]?\d+)?/, "number"],
        [
          /[A-Za-z_]\w*/,
          {
            cases: {
              "@tsOps": "keyword.ts",
              "@csOps": "keyword.cs",
              "@utilOps": "keyword.util",
              "@loaded": "variable.loaded",
              "@registered": "variable.registered",
              "@default": "identifier",
            },
          },
        ],
        [/[()]/, "@brackets"],
        [/[+\-*/^<>=!&|]+/, "operator"],
      ],
    },
  } as never);
  const opMap = new Map(operators.map((o) => [o.name, o]));
  const varMap = new Map(variables.map((v) => [v.name, v]));
  const d2 = monaco.languages.registerCompletionItemProvider(LANG, {
    triggerCharacters: ["_", "("],
    provideCompletionItems(model: MEditor.ITextModel, position: Position) {
      const word = model.getWordUntilPosition(position);
      const range = { startLineNumber: position.lineNumber, endLineNumber: position.lineNumber, startColumn: word.startColumn, endColumn: word.endColumn };
      const text = model.getValue();
      const assigned = Array.from(text.matchAll(/^\s*([A-Za-z_]\w*)\s*=/gm)).map((m: RegExpMatchArray) => m[1]);
      const suggestions = [
        ...operators.map((o) => ({
          label: o.name,
          kind: monaco.languages.CompletionItemKind.Function,
          insertText: `${o.name}(${o.args
            .filter((a) => !a.optional)
            .map((a, i) => `\${${i + 1}:${a.name}}`)
            .join(", ")})`,
          insertTextRules: monaco.languages.CompletionItemSnippetRule.InsertAsSnippet,
          detail: `${o.category} · ${o.name}(${o.args.map((a) => (a.optional ? `[${a.name}]` : a.name)).join(", ")})`,
          documentation: { value: `${o.summary}\n\n**Semantics:** ${o.semantics}${o.example ? `\n\n\`${o.example}\`` : ""}` },
          sortText: "1" + o.name,
          range,
        })),
        ...variables.map((v) => ({
          label: v.name,
          kind: v.loaded ? monaco.languages.CompletionItemKind.Variable : monaco.languages.CompletionItemKind.Constant,
          insertText: v.name,
          detail: v.loaded ? `loaded · ${v.category ?? ""}` : "registered (no data loaded)",
          documentation: { value: v.description },
          sortText: (v.loaded ? "2" : "3") + v.name,
          range,
        })),
        ...assigned.map((a) => ({ label: a, kind: monaco.languages.CompletionItemKind.Field, insertText: a, detail: "intermediate variable", sortText: "0" + a, range })),
      ];
      return { suggestions };
    },
  });
  const d3 = monaco.languages.registerHoverProvider(LANG, {
    provideHover(model: MEditor.ITextModel, position: Position) {
      const w = model.getWordAtPosition(position);
      if (!w) return null;
      const op = opMap.get(w.word);
      if (op) {
        return {
          contents: [
            { value: `**${op.name}**(${op.args.map((a) => `${a.name}: ${a.type}${a.optional ? "?" : ""}`).join(", ")}) — _${op.category}_` },
            { value: op.summary },
            { value: `**Semantics:** ${op.semantics}` },
          ],
        };
      }
      const v = varMap.get(w.word);
      if (v) return { contents: [{ value: `**${v.name}** — ${v.loaded ? "✅ loaded" : "⚠️ registered, data not loaded"}${v.type ? ` · ${v.type}` : ""}` }, { value: v.description }] };
      return null;
    },
  });
  g.__trexsimDisposables = [d1, d2, d3];
}

export default function AlphaEditor({ value, onChange, operators, variables, diagnostics, height = 320, onRun }: Props) {
  const monacoRef = useRef<Monaco | null>(null);
  const editorRef = useRef<Editor | null>(null);
  const onRunRef = useRef(onRun);

  useEffect(() => {
    onRunRef.current = onRun;
  }, [onRun]);

  useEffect(() => {
    if (monacoRef.current) registerLanguage(monacoRef.current, operators, variables);
  }, [operators, variables]);

  useEffect(() => {
    const monaco = monacoRef.current;
    const editor = editorRef.current;
    if (!monaco || !editor) return;
    const model = editor.getModel();
    if (!model) return;
    monaco.editor.setModelMarkers(
      model,
      "trexsim",
      diagnostics.map((d) => ({
        severity: d.severity === "error" ? monaco.MarkerSeverity.Error : monaco.MarkerSeverity.Warning,
        message: d.message,
        startLineNumber: d.pos?.line ?? 1,
        startColumn: d.pos?.column ?? 1,
        endLineNumber: d.pos?.line ?? 1,
        endColumn: (d.pos?.column ?? 1) + (d.pos?.length ?? 1),
      })),
    );
  }, [diagnostics]);

  const handleMount: OnMount = (editor, monaco) => {
    monacoRef.current = monaco;
    editorRef.current = editor;
    registerLanguage(monaco, operators, variables);
    monaco.editor.setTheme("trexsim-dark");
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => onRunRef.current?.());
  };

  return (
    <div className="overflow-hidden rounded-lg border border-slate-700" style={{ height }}>
      <MonacoEditor
        language={LANG}
        theme="trexsim-dark"
        value={value}
        onChange={(v) => onChange(v ?? "")}
        onMount={handleMount}
        options={{
          fontSize: 13,
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
          minimap: { enabled: false },
          lineNumbers: "on",
          scrollBeyondLastLine: false,
          wordWrap: "on",
          automaticLayout: true,
          suggestOnTriggerCharacters: true,
          quickSuggestions: { other: true, comments: false, strings: false },
          tabSize: 2,
          padding: { top: 10 },
        }}
      />
    </div>
  );
}
