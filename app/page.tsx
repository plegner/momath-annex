import Image from "next/image";
import Link from "next/link";
import { withExhibitName } from "@/components";
import { accentClasses, getExhibits } from "@/components/exhibits";

export default async function Home() {
  const exhibits = await getExhibits();

  return (
    <>
      <div className="wrap pt-10 pb-14 md:pt-16 md:pb-20">
        <h1 className="max-w-3xl">Museum moments, opened up.</h1>
      </div>
      <section aria-label="Exhibits" className="wrap grid gap-6 pb-24 sm:grid-cols-2 lg:grid-cols-3">
        {exhibits.map((e) => (
          <Link
            key={e.slug}
            href={`/exhibit/${e.slug}`}
            className="group grid overflow-hidden rounded-2xl border border-gray-200 transition-shadow hover:shadow-card"
          >
            <div className={`relative aspect-[16/10] overflow-hidden ${accentClasses[e.accent].tint}`}>
              <Image
                src={e.image}
                alt={e.imageAlt}
                fill
                sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
              />
              {e.status !== "live" && (
                <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-xs text-gray-600">
                  {e.status === "proposal" ? "Exhibit proposal" : "In development"}
                </span>
              )}
            </div>
            <div className="grid content-start gap-2 p-5">
              <span className="text-xl leading-tight font-medium">{e.title}</span>
              <span>{e.tagline}</span>
              <span className="text-sm leading-relaxed text-gray-600">{withExhibitName(e.description, e.title)}</span>
            </div>
          </Link>
        ))}
      </section>
    </>
  );
}
