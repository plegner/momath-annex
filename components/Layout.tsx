import type { ReactNode } from "react";
import Image from "next/image";
import { accentClasses } from "./brand";
import type { ExhibitInfo } from "./exhibit";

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
        <p className={`text-2xl font-medium tracking-tight text-balance lg:text-3xl ${accent.text}`}>
          {exhibit.tagline}
        </p>
        <p className="max-w-lg text-lg leading-relaxed text-gray-600">{exhibit.description}</p>
      </div>
      <div className={`relative aspect-[5/4] overflow-hidden rounded-2xl rounded-tl-[120px] ${accent.tint}`}>
        <Image
          src={exhibit.image}
          alt={exhibit.imageAlt}
          fill
          priority
          sizes="(min-width: 768px) 560px, 100vw"
          className="object-cover"
        />
        {exhibit.note && (
          <div className="absolute top-4 right-4 max-w-56 rotate-3 rounded bg-amber-100 px-4 py-3 text-sm leading-snug text-yellow-700 shadow-sm">
            {exhibit.note[0]}
            <span className="block font-medium">{exhibit.note[1]}</span>
          </div>
        )}
      </div>
    </section>
  );
}

const tones = {
  white: "bg-white",
  blue: "bg-blue-50",
  mist: "bg-gray-100",
} as const;

/** A page section: a heading, then content. */
export function Section({
  id,
  title,
  tone = "white",
  children,
}: {
  id: string;
  title: ReactNode;
  tone?: keyof typeof tones;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`${tones[tone]} py-16 md:py-20`} aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <h2 id={`${id}-title`} className="mb-8">
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}
