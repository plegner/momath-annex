import type { ReactNode } from "react";

/**
 * An exhibit's name. MoMath always italicises exhibit names, including a
 * leading "The": <ExhibitName>The Wall of Fire</ExhibitName>.
 */
export function ExhibitName({ children }: { children: ReactNode }) {
  return <i>{children}</i>;
}

/** Inline formula. Keep formulas short; put derivations in prose. */
export function Eq({ children }: { children: ReactNode }) {
  return (
    <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[0.92em] whitespace-nowrap text-blue">
      {children}
    </span>
  );
}

/** Marks product concepts, illustrations and other not-real-yet material. */
export function ConceptBadge({ children = "Concept" }: { children?: ReactNode }) {
  return (
    <span className="w-fit rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium tracking-wide text-gold-700 uppercase">
      {children}
    </span>
  );
}
