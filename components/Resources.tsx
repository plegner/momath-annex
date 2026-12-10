import type { ReactNode } from "react";

export type Resource = {
  title: ReactNode;
  /** Creator and format, e.g. "MoMath · Video · 2 min". */
  by: string;
  description: ReactNode;
  href: string;
  /** Date checked, for research and news items that need periodic review. */
  checked?: string;
};

/** Annotated resource cards. Every resource says what it contributes. */
export function ResourceGrid({ resources }: { resources: Resource[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {resources.map((r) => (
        <a
          key={r.href}
          href={r.href}
          target="_blank"
          rel="noopener noreferrer"
          className="group grid content-start gap-2 rounded-2xl border border-gray-200 bg-white p-5 transition-shadow hover:shadow-card"
        >
          <span className="text-lg leading-snug font-medium group-hover:text-blue">
            {r.title}
          </span>
          <span className="text-sm leading-relaxed text-gray-600">{r.description}</span>
          <span className="text-xs text-gray-500">
            {r.by}
            {r.checked && ` · checked ${r.checked}`}
          </span>
          <span className="text-sm font-medium text-blue">
            Open <span aria-hidden="true">↗</span>
          </span>
        </a>
      ))}
    </div>
  );
}

/** A make-it / take-it-home card. */
export function MakeCard({
  title,
  badge,
  tone = "green",
  children,
  actions,
}: {
  title: ReactNode;
  badge?: ReactNode;
  tone?: "green" | "gold" | "blue";
  children: ReactNode;
  actions?: ReactNode;
}) {
  const tones = { green: "bg-green-50", gold: "bg-gold-50", blue: "bg-blue-50" };
  return (
    <div className={`grid content-start gap-4 rounded-2xl p-6 ${tones[tone]}`}>
      {badge}
      <h3 className="text-2xl leading-tight font-medium tracking-tight">{title}</h3>
      <div className="grid gap-3 text-base leading-relaxed text-gray-600">{children}</div>
      {actions && <div className="flex flex-wrap gap-4">{actions}</div>}
    </div>
  );
}
