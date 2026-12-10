import type { ReactNode } from "react";

/**
 * The central interactive card: the stage (canvas, controls) on the left,
 * live findings on the right. Stacks on phones.
 */
export function LabCard({ stage, findings }: { stage: ReactNode; findings: ReactNode }) {
  return (
    <div className="grid overflow-hidden rounded-[var(--radius-card)] border border-line bg-paper shadow-[var(--shadow-card)] lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="grid min-w-0 content-start gap-4 border-b border-line p-4 sm:p-5 lg:border-r lg:border-b-0">
        {stage}
      </div>
      <aside className="grid min-w-0 content-start gap-4 p-4 sm:p-6">{findings}</aside>
    </div>
  );
}

/** A labelled readout, e.g. <Stat label="Gap" value="40.00 mm" note="constant" />. */
export function Stat({
  label,
  value,
  note,
  warn = false,
}: {
  label: ReactNode;
  value: ReactNode;
  note?: ReactNode;
  warn?: boolean;
}) {
  return (
    <div className="grid min-w-0 gap-px">
      <span className="text-[0.58rem] font-medium tracking-[0.1em] text-ink-3 uppercase">{label}</span>
      <span className={`text-lg font-medium tabular-nums ${warn ? "text-burgundy" : "text-ink"}`}>{value}</span>
      {note && <span className="text-[0.7rem] text-ink-3">{note}</span>}
    </div>
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-x-4 gap-y-3.5 border-t border-line pt-4">{children}</div>;
}

/** Status pill: "ok" (green) or "warn" (burgundy). */
export function Pill({ children, tone = "ok" }: { children: ReactNode; tone?: "ok" | "warn" }) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        tone === "ok" ? "bg-green-50 text-green" : "bg-burgundy-50 text-burgundy"
      }`}
    >
      {children}
    </span>
  );
}

/** A segmented group of toggle buttons. */
export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: ReactNode }[];
  /** The selected value, or null when nothing is chosen yet. */
  value: T | null;
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex flex-wrap gap-1 rounded-[9px] border border-line bg-paper p-1"
    >
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={`min-h-9 min-w-9 cursor-pointer rounded-md px-3 text-[0.8rem] font-medium transition-colors ${
            o.value === value ? "bg-blue text-white" : "text-ink-2 hover:text-blue"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** A labelled range slider with a live value. */
export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  display?: ReactNode;
  onChange: (value: number) => void;
}) {
  return (
    <label className="grid min-w-0 flex-1 basis-48 gap-1">
      <span className="text-[0.62rem] font-medium tracking-[0.08em] text-ink-3 uppercase">{label}</span>
      <span className="flex items-center gap-3">
        <input
          type="range"
          className="min-w-0 flex-1"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        {display !== undefined && (
          <b className="text-sm font-medium whitespace-nowrap text-ink tabular-nums">{display}</b>
        )}
      </span>
    </label>
  );
}
