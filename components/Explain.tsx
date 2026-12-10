import type { ReactNode } from "react";

/**
 * "Why it works" in three connected levels: the intuitive idea, the
 * mechanism or calculation, and a deeper, more general view.
 */
export function WhyItWorks({
  intuition,
  mechanism,
  deeper,
  aside,
}: {
  intuition: ReactNode;
  mechanism: ReactNode;
  deeper: ReactNode;
  aside?: ReactNode;
}) {
  const levels: [string, string, ReactNode][] = [
    ["1", "The big idea", intuition],
    ["2", "How it works", mechanism],
    ["3", "A deeper view", deeper],
  ];
  return (
    <div className={`grid gap-8 ${aside ? "lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]" : ""}`}>
      <div className="grid content-start gap-4">
        {levels.map(([n, label, body]) => (
          <details
            key={n}
            open={n === "1"}
            className="group rounded-2xl border border-line bg-paper p-5 open:shadow-[var(--shadow-card)]"
          >
            <summary className="flex cursor-pointer list-none items-center gap-3 text-lg font-medium text-ink">
              <span className="inline-grid size-7 place-items-center rounded-full bg-green-50 text-sm text-green">
                {n}
              </span>
              {label}
              <span className="ml-auto text-ink-3 transition-transform group-open:rotate-45" aria-hidden="true">
                +
              </span>
            </summary>
            <div className="mt-4 grid gap-3 leading-relaxed text-ink-2">{body}</div>
          </details>
        ))}
      </div>
      {aside && <div className="grid content-start gap-4">{aside}</div>}
    </div>
  );
}

/** A pale panel for a diagram, proof or side note. */
export function Panel({
  label,
  tone = "green",
  children,
}: {
  label?: ReactNode;
  tone?: "green" | "blue" | "gold" | "burgundy";
  children: ReactNode;
}) {
  const tones = {
    green: "bg-green-50 text-green",
    blue: "bg-blue-50 text-blue",
    gold: "bg-gold-50 text-gold-700",
    burgundy: "bg-burgundy-50 text-burgundy",
  };
  return (
    <div className={`grid gap-3 rounded-2xl p-5 ${tones[tone]}`}>
      {label && <p className="m-0 font-medium">{label}</p>}
      <div className="grid gap-3 text-[0.93rem] leading-relaxed text-ink-2">{children}</div>
    </div>
  );
}

/** A short history: dated milestones with people linked to biographies. */
export function Timeline({ items }: { items: { when: string; who: ReactNode; what: ReactNode }[] }) {
  return (
    <ol className="m-0 grid list-none gap-4 border-l-2 border-line p-0 pl-5">
      {items.map((item, i) => (
        <li key={i} className="relative">
          <span className="absolute top-1.5 -left-[27px] size-3 rounded-full border-2 border-paper bg-blue" />
          <p className="m-0 text-xs font-medium tracking-wide text-blue">{item.when}</p>
          <p className="m-0 text-[0.93rem] text-ink-2">
            <strong className="font-medium text-ink">{item.who}</strong> {item.what}
          </p>
        </li>
      ))}
    </ol>
  );
}

export type PonderItem = {
  question: ReactNode;
  tryIt?: ReactNode;
  hint?: ReactNode;
  answer: ReactNode;
  extension?: ReactNode;
};

/** Questions to Ponder, with progressive disclosure: try it → hint → answer. */
export function Ponder({ items }: { items: PonderItem[] }) {
  return (
    <ol className="m-0 grid list-none gap-4 p-0 md:grid-cols-2">
      {items.map((item, i) => (
        <li key={i} className="grid content-start gap-3 rounded-2xl border border-line bg-paper p-5">
          <p className="m-0 flex gap-3 text-lg leading-snug font-medium text-ink">
            <span className="text-gold" aria-hidden="true">
              ?
            </span>
            <span>{item.question}</span>
          </p>
          {item.tryIt && (
            <p className="m-0 text-sm text-ink-2">
              <strong className="font-medium text-blue">Try it: </strong>
              {item.tryIt}
            </p>
          )}
          {item.hint && <Reveal label="Hint">{item.hint}</Reveal>}
          <Reveal label="Answer and reason">{item.answer}</Reveal>
          {item.extension && (
            <p className="m-0 border-t border-line pt-3 text-sm text-ink-2">
              <strong className="font-medium text-green">Going further: </strong>
              {item.extension}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}

function Reveal({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="group text-sm text-ink-2">
      <summary className="cursor-pointer font-medium text-blue">
        <span className="group-open:hidden">Show {label.toLowerCase()}</span>
        <span className="hidden group-open:inline">{label}</span>
      </summary>
      <div className="mt-2 grid gap-2 leading-relaxed">{children}</div>
    </details>
  );
}
