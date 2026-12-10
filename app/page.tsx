import Image from "next/image";
import Link from "next/link";
import { withExhibitName } from "@/components";
import { accentClasses, getExhibits } from "@/components/exhibits";

export default async function Home() {
  const exhibits = await getExhibits();

  return (
    <>
      <section className="wrap grid gap-6 pt-10 pb-14 md:pt-16 md:pb-20">
        <h1 className="max-w-3xl">Museum moments, opened up.</h1>
      </section>
      <section aria-label="Exhibits" className="pb-24">
        <div className="wrap grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {exhibits.map((e) => (
            <Link
              key={e.slug}
              href={`/exhibit/${e.slug}`}
              className="group grid overflow-hidden rounded-[var(--radius-card)] border border-line bg-paper transition-shadow hover:shadow-[var(--shadow-card)]"
            >
              <div className={`relative aspect-[16/10] overflow-hidden ${accentClasses[e.accent].tint}`}>
                <Image
                  src={e.image}
                  alt={e.imageAlt}
                  fill
                  sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                />
                {e.status !== "live" && (
                  <span className="absolute top-3 left-3 rounded-full bg-paper/90 px-2.5 py-1 text-xs text-ink-2">
                    {e.status === "proposal" ? "Exhibit proposal" : "In development"}
                  </span>
                )}
              </div>
              <div className="grid content-start gap-2 p-5">
                <span className="flex items-start justify-between gap-3">
                  <span className="text-xl leading-tight font-medium text-ink">{e.title}</span>
                </span>
                <span className="text-[0.95rem] text-ink">{e.tagline}</span>
                <span className="text-sm leading-relaxed text-ink-2">{withExhibitName(e.description, e.title)}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
