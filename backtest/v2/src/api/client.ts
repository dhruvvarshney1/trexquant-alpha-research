import type { BacktestConfig } from "@/engine/backtest/config";
import type { BacktestResult } from "@/engine/backtest/engine";
import type { RunResponse } from "@/engine/backtest/run";
import type { ValidationResult } from "@/engine/parser/evaluator";
import type { VariableDescriptor } from "@/engine/data/registry";

export type { BacktestConfig, BacktestResult, RunResponse, ValidationResult, VariableDescriptor };

export interface OperatorDoc {
  name: string;
  category: string;
  args: { name: string; type: string; optional?: boolean; default?: number; doc?: string }[];
  summary: string;
  semantics: string;
  example?: string;
}

export interface DatasetRow {
  id: string;
  name: string;
  source: string;
  format: string;
  startDate: string | null;
  endDate: string | null;
  numSecurities: number | null;
  numDates: number | null;
  fields: string[] | null;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface AlphaRow {
  id: number;
  name: string;
  description: string | null;
  currentVersion: number;
  formula: string;
  tags: string[] | null;
  createdAt: string;
  updatedAt: string;
  experimentCount?: number;
  bestIr?: number | null;
  versions?: { id: number; version: number; formula: string; note: string | null; createdAt: string }[];
}

export interface ExperimentRow {
  id: number;
  experimentUid: string;
  alphaId: number | null;
  alphaName: string;
  formula: string;
  formulaVersion: number | null;
  datasetId: string;
  startDate: string | null;
  endDate: string | null;
  config: BacktestConfig;
  metrics: Record<string, number | null> | null;
  result?: BacktestResult | null;
  status: string;
  error: string | null;
  durationMs: number | null;
  ir: number | null;
  irOverSqrtTvr: number | null;
  maxDrawdown: number | null;
  sharpe: number | null;
  turnover: number | null;
  netAnnualizedReturn: number | null;
  archived: boolean;
  createdAt: string;
}

export interface RegistryItem extends VariableDescriptor {
  loaded: boolean;
  loadedStats: { coverage: number; min: number | null; max: number | null } | null;
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok && !(url.includes("/backtest/run") && res.status === 422)) {
    throw new Error((data as { error?: string }).error ?? `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  operators: () => request<{ operators: OperatorDoc[]; metricDefinitions: Record<string, { label: string; unit: string; definition: string }> }>("/api/operators"),
  config: () => request<{ defaults: BacktestConfig }>("/api/config"),
  registry: (params: { q?: string; category?: string; datasetId?: string }) => {
    const sp = new URLSearchParams();
    if (params.q) sp.set("q", params.q);
    if (params.category) sp.set("category", params.category);
    if (params.datasetId) sp.set("datasetId", params.datasetId);
    return request<{ total: number; duplicates: string[]; categories: string[]; unregisteredLoaded: string[]; items: RegistryItem[] }>(`/api/registry?${sp}`);
  },
  datasets: () => request<{ datasets: DatasetRow[] }>("/api/datasets"),
  dataset: (id: string) =>
    request<{
      id: string;
      startDate: string;
      endDate: string;
      numDates: number;
      numSecurities: number;
      securities: string[];
      stats: { rows: number; duplicatesDropped: number; invalidNumbersCoerced: number; rowsMissingKey: number; fields: { name: string; coverage: number; nonNull: number; min: number | null; max: number | null; mean: number | null; isBroadcast: boolean; registered: boolean }[] };
    }>(`/api/datasets/${id}`),
  registerDataset: (body: { id: string; name: string; file: string; dateColumn?: string; securityColumn?: string }) => request<{ dataset: DatasetRow }>("/api/datasets", { method: "POST", body: JSON.stringify(body) }),
  deleteDataset: (id: string) => request<{ ok: boolean }>(`/api/datasets/${id}`, { method: "DELETE" }),
  marketFiles: () => request<{ files: { name: string; sizeBytes: number; format: string }[] }>("/api/datasets/files"),
  upload: async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/datasets/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Upload failed");
    return data as { file: string; sizeBytes: number };
  },
  run: (body: { formula: string; datasetId: string; config: Partial<BacktestConfig>; alphaId?: number | null; alphaName?: string; formulaVersion?: number | null; save?: boolean }) =>
    request<RunResponse>("/api/backtest/run", { method: "POST", body: JSON.stringify(body) }),
  validate: (formula: string, datasetId: string) => request<ValidationResult>("/api/backtest/validate", { method: "POST", body: JSON.stringify({ formula, datasetId }) }),
  alphas: () => request<{ alphas: AlphaRow[] }>("/api/alphas"),
  alpha: (id: number) => request<{ alpha: AlphaRow }>(`/api/alphas/${id}`),
  createAlpha: (body: { name: string; formula: string; description?: string; tags?: string[] }) => request<{ alpha: AlphaRow }>("/api/alphas", { method: "POST", body: JSON.stringify(body) }),
  updateAlpha: (id: number, body: { name?: string; formula?: string; description?: string; tags?: string[]; note?: string }) => request<{ alpha: AlphaRow }>(`/api/alphas/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  duplicateAlpha: (id: number) => request<{ alpha: AlphaRow }>(`/api/alphas/${id}/duplicate`, { method: "POST" }),
  deleteAlpha: (id: number) => request<{ ok: boolean }>(`/api/alphas/${id}`, { method: "DELETE" }),
  experiments: (includeArchived = false) => request<{ experiments: ExperimentRow[] }>(`/api/experiments${includeArchived ? "?archived=1" : ""}`),
  experiment: (id: number) => request<{ experiment: ExperimentRow }>(`/api/experiments/${id}`),
  archiveExperiment: (id: number, archived: boolean) => request<{ experiment: ExperimentRow }>(`/api/experiments/${id}`, { method: "PATCH", body: JSON.stringify({ archived }) }),
  compare: (ids: number[]) =>
    request<{ experiments: Omit<ExperimentRow, "result">[]; correlation: (number | null)[][]; commonDates: number; dates: string[]; cumulative: number[][] }>(`/api/experiments/compare?ids=${ids.join(",")}`),
};

export const fmt = {
  num: (v: number | null | undefined, d = 2) => (v === null || v === undefined || !Number.isFinite(v) ? "—" : v.toFixed(d)),
  pct: (v: number | null | undefined, d = 2) => (v === null || v === undefined || !Number.isFinite(v) ? "—" : `${(v * 100).toFixed(d)}%`),
  int: (v: number | null | undefined) => (v === null || v === undefined || !Number.isFinite(v) ? "—" : Math.round(v).toLocaleString()),
  date: (s: string | null | undefined) => (s ? new Date(s).toLocaleString() : "—"),
};
