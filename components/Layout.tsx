import type { ReactNode } from "react";
import Image from "next/image";
import { ExhibitName } from "./Typography";
import { accentClasses } from "./brand";
import type { ExhibitInfo } from "./exhibit";

/** Italicise every mention of the exhibit name in a plain-text string. */
export function withExhibitName(text: string, name: string): ReactNode {
  const parts = text.split(name);
  return parts.flatMap((part, i) => (i === 0 ? [part] : [<ExhibitName key={i}>{name}</ExhibitName>, part]));
}

/**
 * The exhibit opener, rendered entirely from the exhibit's exhibit.json:
 * `<ExhibitHero exhibit={info} />` with `import info from "./exhibit.json"`.
 */
export function ExhibitHero({ exhibit }: { exhibit: ExhibitInfo }) {
  const accent = accentClasses[exhibit.accent];
  return (
    <section className="wrap grid items-center gap-10 pt-6 pb-14 md:grid-cols-2 md:pb-20">
      <div className="grid gap-5">
        <h1>{exhibit.title}</h1>
        <p
          className={`m-0 text-[clamp(1.35rem,2.6vw,1.8rem)] leading-snug font-medium tracking-tight text-balance ${accent.text}`}
        >
          {exhibit.tagline}
        </p>
        <p className="m-0 max-w-[46ch] text-[1.07rem] leading-relaxed text-ink-2">
          {withExhibitName(exhibit.description, exhibit.title)}
        </p>
      </div>
      <div className={`relative aspect-[5/4] overflow-hidden rounded-[120px_18px_18px_18px] ${accent.tint}`}>
        <Image
          src={exhibit.image}
          alt={exhibit.imageAlt}
          fill
          priority
          sizes="(min-width: 768px) 560px, 100vw"
          className="object-cover"
        />
        {exhibit.note && (
          <div className="absolute top-4 right-4 max-w-[14rem] rotate-3 rounded bg-note px-4 py-3 text-sm leading-snug text-[#523d0b] shadow-[0_8px_20px_rgb(66_53_11_/_0.08)]">
            {exhibit.note[0]}
            <strong className="block font-medium">{exhibit.note[1]}</strong>
          </div>
        )}
      </div>
    </section>
  );
}

const tones = {
  white: "bg-paper",
  blue: "bg-blue-50",
  mist: "bg-mist",
} as const;

/** A page section: a heading, an optional short intro on the right, then content. */
export function Section({
  id,
  title,
  intro,
  tone = "white",
  children,
}: {
  id: string;
  title: ReactNode;
  intro?: ReactNode;
  tone?: keyof typeof tones;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`${tones[tone]} py-16 md:py-20`} aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <div className="mb-8 grid items-end gap-x-10 gap-y-4 md:grid-cols-[minmax(0,1fr)_auto]">
          <h2 id={`${id}-title`}>{title}</h2>
          {intro && <div className="max-w-[36ch] text-[0.95rem] text-ink-2">{intro}</div>}
        </div>
        {children}
      </div>
    </section>
  );
}
