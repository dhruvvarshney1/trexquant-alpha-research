"use client";

import { useMemo, useRef, useState } from "react";
import { cx, fmt } from "./ui";

export type Series = {
  name: string;
  color: string;
  values: (number | null)[];
  dashed?: boolean;
  fill?: boolean;
  width?: number;
};

const VB_W = 1000;
const VB_H = 100;

function niceTicks(min: number, max: number, count = 4): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max) || min === max) return [min || 0, (min || 0) + 1];
  const span = max - min;
  const step = Math.pow(10, Math.floor(Math.log10(span / count)));
  const err = span / count / step;
  const mult = err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1;
  const s = step * mult;
  const out: number[] = [];
  for (let v = Math.ceil(min / s) * s; v <= max + s * 1e-6; v += s) out.push(Math.round(v * 1e9) / 1e9);
  return out.length ? out : [min, max];
}

export function LineChart({
  labels,
  series,
  height = 240,
  yDigits = 2,
  ySuffix = "",
  showLegend = true,
  zeroLine = false,
}: {
  labels: string[];
  series: Series[];
  height?: number;
  yDigits?: number;
  ySuffix?: string;
  showLegend?: boolean;
  zeroLine?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const count = Math.max(...series.map((s) => s.values.length), 1);

  const { min, max, ticks } = useMemo(() => {
    let lo = Infinity;
    let hi = -Infinity;
    for (const s of series)
      for (const v of s.values) {
        if (v === null || !Number.isFinite(v)) continue;
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }
    if (!Number.isFinite(lo)) { lo = 0; hi = 1; }
    const pad = (hi - lo) * 0.08 || Math.abs(hi) * 0.05 || 1;
    const t = niceTicks(lo - pad, hi + pad);
    return { min: t[0], max: t[t.length - 1], ticks: t };
  }, [series]);

  const y = (v: number) => VB_H - ((v - min) / (max - min || 1)) * VB_H;
  const x = (i: number) => (count <= 1 ? 0 : (i / (count - 1)) * VB_W);

  const paths = series.map((s) => {
    let d = "";
    let started = false;
    for (let i = 0; i < s.values.length; i++) {
      const v = s.values[i];
      if (v === null || !Number.isFinite(v)) {
        started = false;
        continue;
      }
      d += `${started ? "L" : "M"}${x(i).toFixed(2)},${y(v).toFixed(3)} `;
      started = true;
    }
    return d.trim();
  });

  const onMove = (e: React.MouseEvent) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const ratio = (e.clientX - rect.left) / rect.width;
    setHover(Math.max(0, Math.min(count - 1, Math.round(ratio * (count - 1)))));
  };

  return (
    <div>
      {showLegend && (
        <div className="mb-2 flex flex-wrap gap-x-4 gap-y-1">
          {series.map((s) => (
            <span key={s.name} className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-mist-400">
              <span className="inline-block h-[2px] w-4 rounded" style={{ background: s.color, opacity: s.dashed ? 0.6 : 1 }} />
              {s.name}
              {hover !== null && s.values[hover] !== null && Number.isFinite(s.values[hover] as number) && (
                <span className="num text-mist-100">{fmt(s.values[hover] as number, yDigits)}{ySuffix}</span>
              )}
            </span>
          ))}
        </div>
      )}
      <div className="relative" style={{ height }} ref={wrapRef} onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none" className="h-full w-full overflow-visible">
          {ticks.map((t) => (
            <line key={t} x1={0} x2={VB_W} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,0.055)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
          ))}
          {zeroLine && min < 0 && max > 0 && (
            <line x1={0} x2={VB_W} y1={y(0)} y2={y(0)} stroke="rgba(255,255,255,0.22)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
          )}
          {series.map((s, si) =>
            s.fill ? (
              <path
                key={`f-${s.name}`}
                d={`${paths[si]} L${x(s.values.length - 1)},${y(Math.max(min, 0))} L${x(0)},${y(Math.max(min, 0))} Z`}
                fill={s.color}
                opacity={0.12}
                stroke="none"
              />
            ) : null,
          )}
          {series.map((s, si) => (
            <path
              key={s.name}
              d={paths[si]}
              fill="none"
              stroke={s.color}
              strokeWidth={s.width ?? 1.6}
              strokeDasharray={s.dashed ? "4 3" : undefined}
              vectorEffect="non-scaling-stroke"
              strokeLinejoin="round"
            />
          ))}
          {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={0} y2={VB_H} stroke="rgba(125,243,221,0.5)" strokeWidth={1} vectorEffect="non-scaling-stroke" />}
        </svg>
        <div className="pointer-events-none absolute inset-y-0 left-0 flex flex-col justify-between py-0.5">
          {[...ticks].reverse().map((t) => (
            <span key={t} className="num -ml-1 translate-y-[-50%] bg-ink-950/70 px-1 text-[9px] text-mist-500">
              {fmt(t, Math.abs(t) >= 100 ? 0 : yDigits)}
              {ySuffix}
            </span>
          ))}
        </div>
        {hover !== null && (
          <div
            className="pointer-events-none absolute top-1 z-10 -translate-x-1/2 rounded border border-white/10 bg-ink-950/95 px-2 py-1 font-mono text-[10px] text-mist-200 shadow-lg"
            style={{ left: `${(hover / Math.max(1, count - 1)) * 100}%` }}
          >
            {labels[hover] ?? `#${hover}`}
          </div>
        )}
      </div>
      <div className="mt-1 flex justify-between font-mono text-[10px] text-mist-600 text-mist-500">
        <span>{labels[0]}</span>
        <span>{labels[Math.floor(labels.length / 2)]}</span>
        <span>{labels[labels.length - 1]}</span>
      </div>
    </div>
  );
}

export function BarChart({
  labels,
  values,
  height = 200,
  yDigits = 2,
  ySuffix = "%",
  colorFor,
  showValues = true,
}: {
  labels: string[];
  values: (number | null)[];
  height?: number;
  yDigits?: number;
  ySuffix?: string;
  colorFor?: (v: number, i: number) => string;
  showValues?: boolean;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const finite = values.filter((v): v is number => v !== null && Number.isFinite(v));
  const lo = Math.min(0, ...(finite.length ? finite : [0]));
  const hi = Math.max(0, ...(finite.length ? finite : [1]));
  const span = hi - lo || 1;
  const zeroY = ((hi - 0) / span) * 100;
  return (
    <div>
      <div className="relative" style={{ height }}>
        <div className="absolute inset-0 flex items-end gap-[3px]">
          {values.map((v, i) => {
            const val = v === null || !Number.isFinite(v) ? 0 : v;
            const h = (Math.abs(val) / span) * 100;
            const positive = val >= 0;
            const color = colorFor ? colorFor(val, i) : positive ? "var(--color-pos)" : "var(--color-neg)";
            return (
              <div
                key={i}
                className="group relative flex-1"
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                style={{ height: "100%" }}
              >
                <div
                  className="absolute left-0 right-0 rounded-[2px] transition-opacity"
                  style={{
                    bottom: positive ? `${zeroY}%` : `${zeroY - h}%`,
                    height: `${Math.max(h, 0.4)}%`,
                    background: color,
                    opacity: hover === null || hover === i ? 0.9 : 0.4,
                  }}
                />
                {hover === i && (
                  <div className="pointer-events-none absolute -top-1 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded border border-white/10 bg-ink-950/95 px-1.5 py-0.5 font-mono text-[10px] text-mist-100">
                    {labels[i]}: {fmt(val, yDigits)}
                    {ySuffix}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="pointer-events-none absolute inset-x-0 border-t border-white/20" style={{ top: `${zeroY}%` }} />
      </div>
      <div className="mt-1.5 flex gap-[3px]">
        {labels.map((l, i) => (
          <div key={i} className="flex-1 text-center">
            <div className="truncate font-mono text-[9px] text-mist-500">{l}</div>
            {showValues && (
              <div className={cx("num text-[9px]", (values[i] ?? 0) >= 0 ? "text-pos/80" : "text-neg/80")}>
                {values[i] === null ? "—" : fmt(values[i] as number, 1)}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Sparkline({ values, color = "var(--color-flare-400)", height = 30 }: { values: number[]; color?: string; height?: number }) {
  if (!values.length) return <div style={{ height }} />;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => `${(i / Math.max(1, values.length - 1)) * 100},${28 - ((v - min) / span) * 26}`).join(" ");
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" style={{ height }} className="w-full">
      <polyline points={pts} fill="none" stroke={color} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function Heatmap({ years, values, monthLabels }: { years: number[]; values: (number | null)[][]; monthLabels: string[] }) {
  const maxAbs = Math.max(0.01, ...values.flat().map((v) => Math.abs(v ?? 0)));
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-separate border-spacing-[2px]">
        <thead>
          <tr>
            <th className="w-12 text-left font-mono text-[10px] font-normal text-mist-500">year</th>
            {monthLabels.map((m) => (
              <th key={m} className="font-mono text-[10px] font-normal text-mist-500">
                {m}
              </th>
            ))}
            <th className="font-mono text-[10px] font-normal text-mist-400">Σ</th>
          </tr>
        </thead>
        <tbody>
          {years.map((y, ri) => {
            const row = values[ri] ?? [];
            const total = row.reduce((a: number, b) => a + (b ?? 0), 0);
            return (
              <tr key={y}>
                <td className="num rounded-sm bg-white/4 px-2 py-1 text-[11px] text-mist-300">{y}</td>
                {row.map((v, ci) => {
                  const intensity = v === null ? 0 : Math.min(1, Math.abs(v) / maxAbs);
                  const bg =
                    v === null
                      ? "rgba(255,255,255,0.02)"
                      : v >= 0
                        ? `rgba(61,220,151,${0.1 + intensity * 0.65})`
                        : `rgba(255,107,129,${0.1 + intensity * 0.65})`;
                  return (
                    <td key={ci} className="num rounded-sm px-1 py-1 text-center text-[10px]" style={{ background: bg, color: v === null ? "#5a6779" : intensity > 0.5 ? "#04120c" : undefined }}>
                      {v === null ? "·" : v.toFixed(1)}
                    </td>
                  );
                })}
                <td className={cx("num rounded-sm px-2 py-1 text-[11px]", total >= 0 ? "text-pos" : "text-neg")}>{total.toFixed(1)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-2 font-mono text-[10px] text-mist-500">monthly net returns in % · compounded within month</p>
    </div>
  );
}

export function Donut({ value, label, size = 92 }: { value: number; label: string; size?: number }) {
  const pct = Math.max(0, Math.min(100, value));
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
        <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="8" />
        <circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke={pct >= 50 ? "var(--color-flare-400)" : "var(--color-warn)"}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${(pct / 100) * c} ${c}`}
        />
      </svg>
      <div className="absolute text-center">
        <div className="num text-base font-semibold text-mist-100">{pct.toFixed(0)}%</div>
        <div className="font-mono text-[9px] uppercase tracking-[0.12em] text-mist-500">{label}</div>
      </div>
    </div>
  );
}
