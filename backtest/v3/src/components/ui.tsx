import type { ReactNode } from "react";

export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

export const fmt = (x: number | null | undefined, digits = 2) =>
  x === null || x === undefined || !Number.isFinite(x) ? "—" : x.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const fmtPct = (x: number | null | undefined, digits = 2) =>
  x === null || x === undefined || !Number.isFinite(x) ? "—" : `${x > 0 ? "+" : ""}${x.toFixed(digits)}%`;

export const fmtCompact = (x: number | null | undefined) => {
  if (x === null || x === undefined || !Number.isFinite(x)) return "—";
  const a = Math.abs(x);
  if (a >= 1e12) return `${(x / 1e12).toFixed(2)}T`;
  if (a >= 1e9) return `${(x / 1e9).toFixed(2)}B`;
  if (a >= 1e6) return `${(x / 1e6).toFixed(2)}M`;
  if (a >= 1e3) return `${(x / 1e3).toFixed(1)}k`;
  return x.toFixed(a < 10 ? 2 : 0);
};

export const signClass = (x: number | null | undefined) =>
  x === null || x === undefined || !Number.isFinite(x) ? "text-mist-400" : x > 0 ? "text-pos" : x < 0 ? "text-neg" : "text-mist-300";

export function Panel({
  title,
  subtitle,
  right,
  children,
  className,
  pad = true,
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
  pad?: boolean;
}) {
  return (
    <section className={cx("rounded-lg border border-white/7 bg-ink-900/70 shadow-[0_1px_0_rgba(255,255,255,0.03)_inset]", className)}>
      {(title || right) && (
        <header className="flex items-start justify-between gap-3 border-b border-white/6 px-4 py-3">
          <div className="min-w-0">
            {title && <h2 className="truncate text-[13px] font-semibold tracking-wide text-mist-100">{title}</h2>}
            {subtitle && <p className="mt-0.5 truncate font-mono text-[11px] text-mist-500">{subtitle}</p>}
          </div>
          {right && <div className="shrink-0">{right}</div>}
        </header>
      )}
      <div className={pad ? "p-4" : ""}>{children}</div>
    </section>
  );
}

export function Stat({
  label,
  value,
  sub,
  tone = "neutral",
  hint,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  tone?: "neutral" | "pos" | "neg" | "accent";
  hint?: string;
}) {
  const toneClass =
    tone === "pos" ? "text-pos" : tone === "neg" ? "text-neg" : tone === "accent" ? "text-flare-300" : "text-mist-100";
  return (
    <div className="rounded-md border border-white/6 bg-ink-850/80 px-3 py-2.5" title={hint}>
      <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-mist-500">{label}</div>
      <div className={cx("num mt-1 text-xl font-semibold leading-none", toneClass)}>{value}</div>
      {sub && <div className="mt-1 truncate font-mono text-[10px] text-mist-500">{sub}</div>}
    </div>
  );
}

export function Badge({ children, tone = "slate" }: { children: ReactNode; tone?: "slate" | "teal" | "green" | "red" | "amber" | "blue" }) {
  const tones: Record<string, string> = {
    slate: "border-white/10 bg-white/5 text-mist-300",
    teal: "border-flare-500/30 bg-flare-500/10 text-flare-300",
    green: "border-pos/30 bg-pos/10 text-pos",
    red: "border-neg/30 bg-neg/10 text-neg",
    amber: "border-warn/30 bg-warn/10 text-warn",
    blue: "border-info/30 bg-info/10 text-info",
  };
  return (
    <span className={cx("inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em]", tones[tone])}>
      {children}
    </span>
  );
}

export function Button({
  children,
  onClick,
  variant = "ghost",
  size = "md",
  disabled,
  type = "button",
  title,
  className,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "danger" | "subtle";
  size?: "sm" | "md";
  disabled?: boolean;
  type?: "button" | "submit";
  title?: string;
  className?: string;
}) {
  const variants: Record<string, string> = {
    primary: "bg-flare-500 text-ink-950 hover:bg-flare-400 font-semibold shadow-[0_0_20px_-6px_rgba(23,201,168,0.8)]",
    ghost: "border border-white/10 bg-white/4 text-mist-200 hover:border-flare-500/40 hover:text-flare-300",
    subtle: "text-mist-400 hover:text-mist-100",
    danger: "border border-neg/30 bg-neg/10 text-neg hover:bg-neg/20",
  };
  return (
    <button
      type={type}
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={cx(
        "inline-flex items-center justify-center gap-1.5 rounded-md transition disabled:cursor-not-allowed disabled:opacity-40",
        size === "sm" ? "px-2.5 py-1 text-[11px]" : "px-3.5 py-2 text-[12px]",
        variants[variant],
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-mist-500">{label}</span>
        {hint && <span className="font-mono text-[10px] text-mist-600 text-mist-500/70">{hint}</span>}
      </span>
      <span className="mt-1 block">{children}</span>
    </label>
  );
}

export const selectClass =
  "w-full rounded-md border border-white/8 bg-ink-850 px-2.5 py-1.5 font-mono text-[12px] text-mist-100 outline-none transition focus:border-flare-500/50 focus:ring-1 focus:ring-flare-500/25";

export const inputClass = selectClass;

export function Tabs<T extends string>({ tabs, active, onChange }: { tabs: { id: T; label: string; badge?: string }[]; active: T; onChange: (id: T) => void }) {
  return (
    <div className="flex flex-wrap gap-1 border-b border-white/6">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={cx(
            "relative -mb-px rounded-t-md px-3 py-2 text-[12px] transition",
            active === t.id ? "border-b-2 border-flare-400 bg-white/4 text-mist-100" : "border-b-2 border-transparent text-mist-500 hover:text-mist-200",
          )}
        >
          {t.label}
          {t.badge && <span className="ml-1.5 font-mono text-[10px] text-mist-500">{t.badge}</span>}
        </button>
      ))}
    </div>
  );
}

export function Empty({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-white/10 bg-ink-900/40 px-6 py-12 text-center">
      <span className="font-mono text-2xl text-mist-600">∅</span>
      <p className="text-sm font-medium text-mist-200">{title}</p>
      {body && <p className="max-w-md text-xs leading-relaxed text-mist-500">{body}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function KV({ k, v, tone }: { k: string; v: ReactNode; tone?: "pos" | "neg" }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-white/4 py-1.5 last:border-0">
      <span className="font-mono text-[11px] text-mist-500">{k}</span>
      <span className={cx("num text-[12px]", tone === "pos" ? "text-pos" : tone === "neg" ? "text-neg" : "text-mist-100")}>{v}</span>
    </div>
  );
}
