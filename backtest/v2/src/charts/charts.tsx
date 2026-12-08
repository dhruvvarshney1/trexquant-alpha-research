"use client";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const COLORS = ["#4f46e5", "#0891b2", "#e11d48", "#16a34a", "#d97706", "#7c3aed", "#0f766e", "#be185d", "#475569", "#ca8a04"];

export interface SeriesDef {
  key: string;
  label: string;
  color?: string;
  dashed?: boolean;
}

/** Downsample long time series for rendering while preserving extremes. */
export function downsample<T>(rows: T[], maxPoints = 1200): T[] {
  if (rows.length <= maxPoints) return rows;
  const step = rows.length / maxPoints;
  const out: T[] = [];
  for (let i = 0; i < maxPoints; i++) out.push(rows[Math.floor(i * step)]);
  out.push(rows[rows.length - 1]);
  return out;
}

const tickDate = (d: string) => (typeof d === "string" ? d.slice(0, 7) : String(d));
const fmtPct = (v: number) => `${(v * 100).toFixed(1)}%`;
const fmtNum = (v: number) => (Math.abs(v) >= 100 ? v.toFixed(0) : v.toFixed(2));

export function TimeSeriesChart({
  data,
  series,
  height = 260,
  percent = false,
  zeroLine = false,
  area = false,
}: {
  data: Record<string, number | string | null>[];
  series: SeriesDef[];
  height?: number;
  percent?: boolean;
  zeroLine?: boolean;
  area?: boolean;
}) {
  const rows = downsample(data);
  const fmt = percent ? fmtPct : fmtNum;
  const Chart = area ? AreaChart : LineChart;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <Chart data={rows} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="date" tickFormatter={tickDate} minTickGap={48} tick={{ fontSize: 11 }} />
        <YAxis tickFormatter={fmt} tick={{ fontSize: 11 }} width={64} domain={["auto", "auto"]} />
        <Tooltip formatter={(v) => (typeof v === "number" ? fmt(v) : String(v))} labelStyle={{ fontSize: 12 }} contentStyle={{ fontSize: 12 }} />
        {series.length > 1 && <Legend wrapperStyle={{ fontSize: 12 }} />}
        {zeroLine && <ReferenceLine y={0} stroke="#94a3b8" />}
        {series.map((s, i) =>
          area ? (
            <Area key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color ?? COLORS[i % COLORS.length]} fill={s.color ?? COLORS[i % COLORS.length]} fillOpacity={0.15} dot={false} isAnimationActive={false} connectNulls />
          ) : (
            <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color ?? COLORS[i % COLORS.length]} strokeDasharray={s.dashed ? "4 3" : undefined} dot={false} strokeWidth={1.5} isAnimationActive={false} connectNulls />
          ),
        )}
      </Chart>
    </ResponsiveContainer>
  );
}

export function Histogram({ edges, counts, height = 220, percent = false, color = "#4f46e5" }: { edges: number[]; counts: number[]; height?: number; percent?: boolean; color?: string }) {
  const data = counts.map((c, i) => ({ x: (edges[i] + edges[i + 1]) / 2, label: percent ? fmtPct((edges[i] + edges[i + 1]) / 2) : fmtNum((edges[i] + edges[i + 1]) / 2), count: c }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="label" tick={{ fontSize: 10 }} minTickGap={24} />
        <YAxis tick={{ fontSize: 11 }} width={48} />
        <Tooltip contentStyle={{ fontSize: 12 }} />
        <Bar dataKey="count" fill={color} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function BarList({ rows, valueKey, labelKey, height = 220, percent = true, color = "#0891b2" }: { rows: Record<string, number | string | null>[]; valueKey: string; labelKey: string; height?: number; percent?: boolean; color?: string }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={rows} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey={labelKey} tick={{ fontSize: 11 }} />
        <YAxis tickFormatter={percent ? fmtPct : fmtNum} tick={{ fontSize: 11 }} width={60} />
        <Tooltip formatter={(v) => (typeof v === "number" ? (percent ? fmtPct(v) : fmtNum(v)) : String(v))} contentStyle={{ fontSize: 12 }} />
        <ReferenceLine y={0} stroke="#94a3b8" />
        <Bar dataKey={valueKey} fill={color} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function Heatmap({ labels, matrix }: { labels: string[]; matrix: (number | null)[][] }) {
  const color = (v: number | null) => {
    if (v === null) return "#f1f5f9";
    const a = Math.min(1, Math.abs(v));
    return v >= 0 ? `rgba(79,70,229,${0.08 + a * 0.85})` : `rgba(225,29,72,${0.08 + a * 0.85})`;
  };
  return (
    <div className="overflow-auto">
      <table className="border-collapse text-xs">
        <thead>
          <tr>
            <th className="p-1" />
            {labels.map((l, i) => (
              <th key={i} className="max-w-[90px] truncate p-1 text-left font-medium text-slate-600" title={l}>
                {l}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, i) => (
            <tr key={i}>
              <th className="max-w-[140px] truncate p-1 text-left font-medium text-slate-600" title={labels[i]}>
                {labels[i]}
              </th>
              {row.map((v, j) => (
                <td key={j} className="h-10 w-16 border border-white text-center font-mono" style={{ background: color(v), color: v !== null && Math.abs(v) > 0.55 ? "white" : "#0f172a" }}>
                  {v === null ? "—" : v.toFixed(2)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export { COLORS };
