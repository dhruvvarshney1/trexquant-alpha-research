"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api, fmt, type ExperimentRow } from "@/api/client";
import Dashboard from "./Dashboard";
import { Badge, Card, Spinner } from "./ui";

export default function ExperimentDetail({ id }: { id: number }) {
  const [e, setE] = useState<ExperimentRow | null>(null);
  const [defs, setDefs] = useState<Record<string, { label: string; unit: string; definition: string }>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.experiment(id), api.operators()])
      .then(([r, o]) => {
        setE(r.experiment);
        setDefs(o.metricDefinitions);
      })
      .catch((err) => setError(err.message));
  }, [id]);

  if (error) return <Card title="Experiment">{error}</Card>;
  if (!e) return <Spinner />;
  const cfg = e.config;
  return (
    <div className="space-y-4">
      <Card
        title={
          <span className="flex items-center gap-2">
            Experiment #{e.id} · {e.alphaName} {e.formulaVersion ? <Badge tone="info">v{e.formulaVersion}</Badge> : null} <Badge tone={e.status === "success" ? "good" : "bad"}>{e.status}</Badge>
          </span>
        }
        subtitle={`uid ${e.experimentUid} · dataset ${e.datasetId} · ${e.startDate} → ${e.endDate} · run ${fmt.date(e.createdAt)} in ${e.durationMs} ms`}
        actions={
          <div className="flex gap-3 text-xs">
            {e.alphaId && (
              <Link href={`/?alpha=${e.alphaId}`} className="text-indigo-600 hover:underline">
                open alpha in workspace
              </Link>
            )}
            <Link href="/experiments" className="text-indigo-600 hover:underline">
              all experiments
            </Link>
          </div>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <h4 className="mb-1 text-xs font-semibold text-slate-600">Exact formula</h4>
            <pre className="overflow-auto rounded bg-slate-900 p-3 text-xs text-slate-100">{e.formula}</pre>
          </div>
          <div>
            <h4 className="mb-1 text-xs font-semibold text-slate-600">Portfolio construction settings</h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-xs text-slate-700 md:grid-cols-3">
              {Object.entries(cfg).map(([k, v]) => (
                <span key={k}>
                  <span className="text-slate-500">{k}:</span> <b className="font-mono">{v === null ? "—" : String(v)}</b>
                </span>
              ))}
            </div>
            {e.error && <p className="mt-2 rounded border border-rose-200 bg-rose-50 p-2 text-xs text-rose-800">{e.error}</p>}
          </div>
        </div>
      </Card>
      {e.result && <Dashboard result={e.result} config={cfg} metricDefinitions={defs} />}
    </div>
  );
}
