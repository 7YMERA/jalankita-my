import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/atkinson-hyperlegible-next";
import "@fontsource-variable/overpass";
import Header from "@/components/Header";
import { Mark } from "@/components/Mark";
import { displayInitScript, footerLinks, navLinks } from "@/lib/site";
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
    <html lang="en-MY" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: displayInitScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="skip-link rounded-md bg-brand px-4 py-3 font-bold text-brand-ink no-underline">
          Skip to main content
        </a>
        <Header />
        <main id="main" tabIndex={-1} className="flex-1">
          {children}
        </main>
        <footer className="bg-asphalt-deep text-paint">
          <div className="shell grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
            <div className="max-w-md">
              <p className="flex items-center gap-2.5 font-display text-h3 font-extrabold">
                <Mark className="size-8" /> KakiLima
              </p>
              <p className="mt-3">
                A personal project by Alif Najmi. Independent, and not affiliated with any party, agency or transport operator.
              </p>
            </div>
            <FooterList title="On this site" links={[...navLinks, ...footerLinks]} />
            <FooterList
              title="Straight into 3D"
              links={[
                { href: "/3d/drive", text: "Drive my bus" },
                { href: "/3d/map", text: "Home to KL" },
                { href: "/3d/klang-valley", text: "Klang Valley, in detail" },
                { href: "/3d/play", text: "Street builder" },
              ]}
              plain
            />
          </div>
        </footer>
      </body>
    </html>
  );
}

function FooterList({ title, links, plain }: { title: string; links: { href: string; text: string }[]; plain?: boolean }) {
  const cls = "inline-flex min-h-11 items-center text-paint underline decoration-transparent underline-offset-4 hover:decoration-current";
  return (
    <nav aria-label={title}>
      <p className="font-display font-extrabold">{title}</p>
      <ul className="mt-1">
        {links.map((l) => (
          <li key={l.href}>
            {/* The 3D pages are static files outside the Next router, so they need a full page load. */}
            {plain ? <a href={l.href} className={cls}>{l.text}</a> : <Link href={l.href} className={cls}>{l.text}</Link>}
          </li>
        ))}
      </ul>
    </nav>
  );
}
