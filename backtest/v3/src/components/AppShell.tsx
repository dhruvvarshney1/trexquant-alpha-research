"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const NAV = [
  { href: "/", label: "Overview", hint: "workspace pulse", icon: "◧" },
  { href: "/lab", label: "Alpha Lab", hint: "write & simulate", icon: "⌁" },
  { href: "/alphas", label: "Alpha Library", hint: "saved & compared", icon: "▤" },
  { href: "/catalog", label: "Data Catalogue", hint: "252 descriptors", icon: "⛃" },
  { href: "/docs", label: "Operators", hint: "language reference", icon: "ƒ" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-white/6 bg-ink-900/80 px-4 py-6 backdrop-blur lg:flex">
        <Link href="/" className="mb-8 flex items-center gap-2.5 px-2">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-flare-500/15 font-mono text-sm font-bold text-flare-300 ring-1 ring-flare-500/30">
            vx
          </span>
          <span className="leading-tight">
            <span className="block text-[13px] font-semibold tracking-wide text-mist-100">VECTOR LAB</span>
            <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-mist-500">trexsim bench</span>
          </span>
        </Link>
        <nav className="flex flex-col gap-1">
          {NAV.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center gap-3 rounded-md px-2.5 py-2 text-[13px] transition ${
                  active
                    ? "bg-flare-500/10 text-flare-300 ring-1 ring-flare-500/20"
                    : "text-mist-400 hover:bg-white/4 hover:text-mist-100"
                }`}
              >
                <span className={`w-4 text-center font-mono text-sm ${active ? "text-flare-400" : "text-mist-500 group-hover:text-mist-300"}`}>
                  {item.icon}
                </span>
                <span className="leading-tight">
                  <span className="block font-medium">{item.label}</span>
                  <span className="block font-mono text-[10px] text-mist-500">{item.hint}</span>
                </span>
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto space-y-3 px-2">
          <div className="rounded-md border border-white/6 bg-ink-850 p-3">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-pos pulse-soft" />
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-mist-400">engine online</span>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-mist-500">
              Real data: Yahoo Finance prices, SEC EDGAR fundamentals (dated by the 8-K release), SIC classification and FRED macro — mapped onto your T-RexSim descriptor names.
            </p>
          </div>
          <p className="font-mono text-[10px] text-mist-500">v1.0 · delay-1 execution</p>
        </div>
      </aside>
      <main className="min-w-0 flex-1">
        <div className="border-b border-white/6 bg-ink-900/60 px-4 py-2 lg:hidden">
          <div className="flex gap-1 overflow-x-auto">
            {NAV.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap rounded px-2.5 py-1.5 text-xs ${active ? "bg-flare-500/12 text-flare-300" : "text-mist-400"}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
        <div className="mx-auto max-w-[1500px] p-4 sm:p-6">{children}</div>
      </main>
    </div>
  );
}
