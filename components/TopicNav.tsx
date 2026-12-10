"use client";

import { useEffect, useState } from "react";

/** Sticky in-page navigation that highlights the section currently on screen. */
export function TopicNav({ items }: { items: { href: string; label: string }[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.href.slice(1)))
      .filter((el): el is HTMLElement => el !== null);
    // A section is active once its top passes a line just below the sticky nav.
    const update = () => {
      const line = 120;
      let current: string | null = null;
      for (const el of sections) if (el.getBoundingClientRect().top <= line) current = el.id;
      // At the very bottom, the last section may be too short to reach the line.
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom && sections.length) current = sections[sections.length - 1].id;
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items]);

  return (
    <nav aria-label="On this page" className="sticky top-2 z-30 border-y border-gray-200 bg-white/95 backdrop-blur">
      <div className="wrap flex gap-5 overflow-x-auto text-sm">
        {items.map((item) => {
          const isActive = active === item.href.slice(1);
          return (
            <a
              key={item.href}
              href={item.href}
              aria-current={isActive ? "location" : undefined}
              className={`shrink-0 border-b-2 py-3 transition-colors ${
                isActive ? "border-blue font-medium text-blue" : "border-transparent text-gray-600 hover:text-blue"
              }`}
            >
              {item.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
