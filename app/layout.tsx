import type { Metadata } from "next";
import localFont from "next/font/local";
import { cacheLife } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import "./globals.css";

// Gotham Book and Medium with their real italic faces (see README → Credits).
const gotham = localFont({
  variable: "--font-gotham",
  display: "swap",
  src: [
    { path: "./fonts/Gotham-Book.woff", weight: "400", style: "normal" },
    { path: "./fonts/Gotham-BookItalic.woff", weight: "400", style: "italic" },
    { path: "./fonts/Gotham-Medium.woff", weight: "500", style: "normal" },
    { path: "./fonts/Gotham-MediumItalic.woff", weight: "500", style: "italic" },
  ],
});

// Gotham lacks Greek letters, arrows and maths symbols; DM Sans (OFL) fills
// in just those code points.
const symbols = localFont({
  variable: "--font-momath-symbols",
  display: "swap",
  src: "./fonts/DMSans-symbols.woff2",
  weight: "100 1000",
  declarations: [{ prop: "unicode-range", value: "U+0370-03FF, U+2190-22FF" }],
});

export const metadata: Metadata = {
  title: {
    default: "The Digital Annex • MoMath",
    template: "%s • The Digital Annex • MoMath",
  },
  description: "Interactive digital exhibits from the National Museum of Mathematics in New York.",
  robots: { index: false, follow: false },
};

// Set this to the repository's URL once it is published.
const CONTRIBUTE_URL = "https://github.com/plegner/momath-annex";

const FOOTER_LINKS: [string, string][] = [
  ["Plan a visit", "https://momath.org/"],
  ["Museum exhibits", "https://momath.org/explore/exhibits/"],
  ["Support MoMath", "https://momath.org/support/"],
  ["Contribute", CONTRIBUTE_URL],
];

/** The current year, cached so pages can still be prerendered. */
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${gotham.variable} ${symbols.variable} scroll-pt-20 motion-safe:scroll-smooth`}>
      <body className="flex min-h-screen flex-col text-gray-800 antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-white focus:px-4 focus:py-2"
        >
          Skip to the experience
        </a>
        <div className="fixed inset-x-0 top-0 z-50 h-2 momath-rule" aria-hidden="true" />

        <header className="wrap pt-8 pb-5">
          <Link href="/" className="inline-block">
            <Image src="/brand/annex-logo.svg" alt="MoMath: the digital annex" width={220} height={59} priority />
          </Link>
        </header>

        <main id="main" className="flex-1">
          {children}
        </main>

        <footer className="border-t border-gray-200 bg-gray-100">
          <div className="wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-6 py-10">
            <Image src="/brand/momath-logo.svg" alt="MoMath" width={130} height={39} />
            <ul className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
              {FOOTER_LINKS.map(([label, href]) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-blue">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="wrap flex flex-wrap justify-between gap-2 border-t border-gray-200 py-5 text-xs text-gray-500">
            <span>Private concept demonstration</span>
            <span>
              © <CopyrightYear /> National Museum of Mathematics
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
