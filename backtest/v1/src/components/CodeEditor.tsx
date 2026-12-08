import { useEffect, useMemo, useRef } from "react";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { HighlightStyle, bracketMatching, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { Compartment, EditorState, type Range } from "@codemirror/state";
import { Decoration, EditorView, ViewPlugin, keymap, lineNumbers, type DecorationSet } from "@codemirror/view";
import { tags } from "@lezer/highlight";

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  wrap: boolean;
}

const editorHighlight = HighlightStyle.define([
  { tag: tags.keyword, color: "hsl(var(--tk-keyword))" },
  { tag: tags.function(tags.variableName), color: "hsl(var(--tk-function))" },
  { tag: tags.function(tags.propertyName), color: "hsl(var(--tk-function))" },
  { tag: tags.operator, color: "hsl(var(--tk-operator))" },
  { tag: tags.number, color: "hsl(var(--tk-number))" },
  { tag: tags.string, color: "hsl(var(--tk-string))" },
  { tag: tags.comment, color: "hsl(var(--tk-comment))", fontStyle: "normal" },
  { tag: tags.variableName, color: "hsl(var(--tk-variable))" },
  { tag: tags.propertyName, color: "hsl(var(--tk-variable))" },
  { tag: tags.definition(tags.variableName), color: "hsl(var(--tk-variable))" },
  { tag: tags.definition(tags.propertyName), color: "hsl(var(--tk-variable))" },
  { tag: tags.bool, color: "hsl(var(--tk-number))" },
  { tag: tags.null, color: "hsl(var(--tk-number))" },
  { tag: tags.typeName, color: "hsl(var(--tk-function))" },
  { tag: tags.invalid, color: "hsl(var(--tk-error))", textDecoration: "underline wavy hsl(var(--tk-error))" },
]);

const tokenDecorations = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;

    constructor(view: EditorView) {
      this.decorations = this.build(view);
    }

    update(update: { view: EditorView; docChanged: boolean; viewportChanged: boolean }) {
      if (update.docChanged || update.viewportChanged) this.decorations = this.build(update.view);
    }

    build(view: EditorView) {
      const marks: Range<Decoration>[] = [];
      const tokenPattern = /\b(?:alpha|close|volume)\b|\b(?:ts|cs|at)_[A-Za-z_]\w*\b|\bnp\.[A-Za-z_]\w*/g;

      for (const range of view.visibleRanges) {
        const fromLine = view.state.doc.lineAt(range.from).number;
        const toLine = view.state.doc.lineAt(range.to).number;
        for (let lineNumber = fromLine; lineNumber <= toLine; lineNumber += 1) {
          const line = view.state.doc.line(lineNumber);
          for (const match of line.text.matchAll(tokenPattern)) {
            const token = match[0];
            const start = match.index ?? 0;
            let className = "cm-function-token";
            if (token === "alpha") className = "cm-alpha-token";
            else if (token === "close" || token === "volume") className = "cm-data-token";
            else if (token === "np.nan") className = "cm-nan-token";
            marks.push(Decoration.mark({ class: className }).range(line.from + start, line.from + start + token.length));
          }
        }
      }
      return Decoration.set(marks, true);
    }
  },
  { decorations: (plugin) => plugin.decorations }
);

const editorTheme = EditorView.theme({
  "&": {
    backgroundColor: "hsl(var(--muted))",
    color: "hsl(var(--foreground))",
    fontFamily: "monospace",
    fontSize: "14px",
    lineHeight: "19.6px",
    maxHeight: "400px",
  },
  ".cm-scroller": { overflowY: "auto", maxHeight: "400px" },
  ".cm-content": { padding: "5px 0", caretColor: "hsl(var(--foreground))" },
  ".cm-line": { padding: "0 2px 0 6px" },
  ".cm-gutters": {
    backgroundColor: "hsl(var(--muted))",
    color: "hsl(var(--foreground) / 0.4)",
    border: "none",
    paddingRight: "6px",
  },
  ".cm-gutterElement": { minWidth: "28px", padding: "0 5px 0 8px" },
  ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "transparent" },
  ".cm-cursor, .cm-dropCursor": { borderLeftColor: "hsl(var(--foreground))" },
  "&.cm-focused": { outline: "none" },
  ".cm-selectionBackground, &.cm-focused .cm-selectionBackground": { backgroundColor: "hsl(var(--accent-light)) !important" },
  ".cm-matchingBracket": { backgroundColor: "hsl(var(--accent-light))", outline: "1px solid hsl(var(--accent) / 0.35)" },
});

export function CodeEditor({ value, onChange, wrap }: CodeEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const wrapCompartment = useMemo(() => new Compartment(), []);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!hostRef.current) return;

    const state = EditorState.create({
      doc: value,
      selection: { anchor: value.length },
      extensions: [
        lineNumbers(),
        python(),
        indentUnit.of("    "),
        history(),
        keymap.of([indentWithTab, ...defaultKeymap, ...historyKeymap]),
        bracketMatching(),
        syntaxHighlighting(editorHighlight),
        tokenDecorations,
        editorTheme,
        wrapCompartment.of(wrap ? EditorView.lineWrapping : []),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) onChangeRef.current(update.state.doc.toString());
        }),
      ],
    });

    const view = new EditorView({ state, parent: hostRef.current });
    viewRef.current = view;
    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // The editor is created once per mounted alpha; content and wrapping sync below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view || view.state.doc.toString() === value) return;
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value } });
  }, [value]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({ effects: wrapCompartment.reconfigure(wrap ? EditorView.lineWrapping : []) });
  }, [wrap, wrapCompartment]);

  return <div className="code-editor-host" ref={hostRef} aria-label="Alpha code editor" />;
}