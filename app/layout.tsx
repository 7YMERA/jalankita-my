import { ArrowUpRight } from "lucide-react";
import type { Metadata, Viewport } from "next";
import "@fontsource-variable/atkinson-hyperlegible-next";
import "@fontsource-variable/overpass";
import Header from "@/components/Header";
import { Mark } from "@/components/Mark";
import NextStop from "@/components/NextStop";
import PageLink from "@/components/PageLink";
import { menu, MY_SITES } from "@/lib/site";
import "./globals.css";

const description =
  "Alif Najmi’s plan for safer Malaysian streets by 2036: own lanes for buses and motorbikes, a city around every station, and car parks turned into places for people. Plus step-free trips for OKU, and clean power for the trains.";

export const metadata: Metadata = {
  metadataBase: new URL("https://kakilima-my.vercel.app"),
  title: { default: "KakiLima · Lintas dengan selamat dan tak harapkan nasib", template: "%s · KakiLima" },
  description,
  openGraph: { siteName: "KakiLima", locale: "en_MY", type: "website", description, images: [{ url: "/img/share.jpg", width: 1200, height: 630, alt: "KakiLima. Lintas dengan selamat dan tak harapkan nasib. A family and a wheelchair user waiting to cross a busy road." }] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#14181d" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-MY">
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="skip-link rounded-md bg-brand px-4 py-3 font-bold text-brand-ink no-underline">
          Skip to main content
        </a>
        <Header />
        <main id="main" tabIndex={-1} className="flex-1">
          {children}
          <NextStop />
        </main>
        <footer className="bg-asphalt-deep text-paint">
          <div className="shell py-12">
            <div className="flex flex-wrap items-start justify-between gap-x-16 gap-y-6">
              <div className="max-w-md">
                <p className="flex items-center gap-2.5 font-display text-h3 font-extrabold">
                  <Mark className="size-8" /> KakiLima
                </p>
                <p className="mt-3">A personal project by Alif Najmi. Independent, and not affiliated with any party, agency or transport operator.</p>
              </div>
              <ul className="flex flex-wrap gap-3">
                {MY_SITES.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="edge inline-flex min-h-11 items-center gap-2 rounded-md border-current px-4 font-bold text-paint no-underline hover:bg-paint hover:text-[#14191f]">
                      {s.name === "Alif Najmi" ? "My portfolio" : s.name}
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
              {menu.map((g) => (
                <nav key={g.title} aria-label={g.title}>
                  <p className="font-display font-extrabold">{g.title}</p>
                  <ul className="mt-1">
                    {g.pages.map((p) => (
                      <li key={p.href}>
                        <PageLink page={p} className="inline-flex min-h-11 items-center leading-tight text-paint underline decoration-1 underline-offset-4 hover:decoration-[3px]">
                          {p.text}
                        </PageLink>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
