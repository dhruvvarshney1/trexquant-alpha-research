"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Info =
  | { available: false }
  | { available: true; names: number; days: number; start: string; end: string; builtAt: string; macroMissing: string[]; maxDays: number };

export function DataBanner() {
  const [info, setInfo] = useState<Info | null>(null);
  useEffect(() => {
    fetch("/api/dataset")
      .then((r) => r.json())
      .then(setInfo)
      .catch(() => undefined);
  }, []);
  if (!info) return null;
  if (!info.available)
    return (
      <div className="rounded-md border border-warn/30 bg-warn/8 px-3 py-2 text-[12px] text-warn">
        Simulated panel — no real dataset is loaded. Run <span className="num">node scripts/ingest.mjs</span> to download real prices, SEC fundamentals and macro series.
      </div>
    );
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md border border-pos/20 bg-pos/6 px-3 py-1.5">
      <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-pos">
        <span className="h-1.5 w-1.5 rounded-full bg-pos pulse-soft" />
        real market data
      </span>
      <span className="num text-[11px] text-mist-300">
        {info.names} US equities · {info.start} → {info.end} · {info.days} trading days
      </span>
      <span className="text-[11px] text-mist-500">Yahoo Finance · SEC EDGAR · FRED — universe is today&apos;s listed names (survivorship bias)</span>
      <Link href="/docs#data" className="ml-auto font-mono text-[10px] text-flare-400 hover:underline">
        how it&apos;s built →
      </Link>
    </div>
  );
}
