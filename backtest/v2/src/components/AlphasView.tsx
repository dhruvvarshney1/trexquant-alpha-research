"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api, fmt, type AlphaRow } from "@/api/client";
import { Badge, Button, Card, Empty, Spinner } from "./ui";

export default function AlphasView() {
  const search = useSearchParams();
  const [alphas, setAlphas] = useState<AlphaRow[] | null>(null);
  const [open, setOpen] = useState<AlphaRow | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const r = await api.alphas();
    setAlphas(r.alphas);
    const id = search.get("open");
    if (id && !open) api.alpha(Number(id)).then((a) => setOpen(a.alpha)).catch(() => {});
  };
  useEffect(() => {
    load().catch((e) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const act = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_480px]">
      <Card title="Alpha library" subtitle="Saved formulas with immutable version history. Open one in the research workspace to edit, run or duplicate it.">
        {error && <p className="mb-2 text-xs text-rose-700">{error}</p>}
        {!alphas ? (
          <Spinner />
        ) : alphas.length === 0 ? (
          <Empty>No alphas saved yet. Save one from the Research workspace.</Empty>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-slate-500">
              <tr>
                <th className="py-1">Name</th>
                <th>Version</th>
                <th>Runs</th>
                <th>Best IR</th>
                <th>Updated</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {alphas.map((a) => (
                <tr key={a.id} className={`border-t border-slate-100 ${open?.id === a.id ? "bg-indigo-50/50" : ""}`}>
                  <td className="py-2">
                    <button className="font-medium text-slate-800 hover:text-indigo-700" onClick={() => api.alpha(a.id).then((r) => setOpen(r.alpha))}>
                      {a.name}
                    </button>
                    <div className="max-w-md truncate font-mono text-[11px] text-slate-500">{a.formula.split("\n").filter((l) => l.trim() && !l.trim().startsWith("#")).join(" ; ")}</div>
                  </td>
                  <td>
                    <Badge tone="info">v{a.currentVersion}</Badge>
                  </td>
                  <td className="font-mono">{a.experimentCount ?? 0}</td>
                  <td className="font-mono">{fmt.num(a.bestIr ?? null)}</td>
                  <td className="text-xs text-slate-500">{fmt.date(a.updatedAt)}</td>
                  <td className="text-right">
                    <div className="flex justify-end gap-1">
                      <Link href={`/?alpha=${a.id}`} className="rounded-md bg-indigo-600 px-2 py-1 text-xs text-white hover:bg-indigo-700">
                        Open
                      </Link>
                      <Button variant="secondary" className="!px-2 !py-1 !text-xs" onClick={() => act(() => api.duplicateAlpha(a.id))}>
                        Duplicate
                      </Button>
                      <Button variant="ghost" className="!px-2 !py-1 !text-xs text-rose-700" onClick={() => { if (confirm(`Delete alpha "${a.name}"? Experiments are kept (alpha link cleared).`)) act(() => api.deleteAlpha(a.id)); }}>
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      <Card title={open ? `${open.name} — versions` : "Version history"} subtitle={open ? `${open.versions?.length ?? 0} immutable version(s)` : "Select an alpha to see its versions"}>
        {!open ? (
          <Empty>Nothing selected</Empty>
        ) : (
          <div className="space-y-3">
            {(open.versions ?? []).map((v) => (
              <div key={v.id} className="rounded-lg border border-slate-200 p-3">
                <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    <Badge tone={v.version === open.currentVersion ? "good" : "neutral"}>v{v.version}</Badge> {v.note ? `· ${v.note}` : ""}
                  </span>
                  <span>{fmt.date(v.createdAt)}</span>
                </div>
                <pre className="overflow-auto rounded bg-slate-900 p-2 text-[11px] text-slate-100">{v.formula}</pre>
                <div className="mt-2 flex gap-2">
                  <Button variant="secondary" className="!px-2 !py-1 !text-xs" onClick={() => act(() => api.updateAlpha(open.id, { formula: v.formula, note: `restored from v${v.version}` }).then((r) => setOpen(r.alpha)))} disabled={v.version === open.currentVersion}>
                    Restore as new version
                  </Button>
                  <Link href={`/experiments`} className="text-xs text-indigo-600 hover:underline">
                    runs →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
