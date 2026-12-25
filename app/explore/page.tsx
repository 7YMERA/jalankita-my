import type { Metadata } from "next";
import Image from "next/image";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Explore in 3D",
  description: "Walk a Malaysian city built on the plan, design your own 36 metre street, or fly over the Klang Valley in 2026 and 2036.",
};

const places = [
  {
    href: "/3d/city3d",
    title: "Kota Kita",
    body: "One continuous Malaysian city: shophouses, a night market, a kampung and a lake. Walk it, ride the MRT, drive the bus, or follow someone’s day in story mode.",
    action: "Enter the city",
    size: "About 5 MB. Best on a laptop.",
    img: "/img/city.webp",
    alt: "Street view of Kota Kita with bus, motorbike and bike lanes leading to the skyline",
  },
  {
    href: "/3d/play",
    title: "Street builder",
    body: "You have 36 metres. Add lanes, trees, stops and crossings, and see how many people your street moves, how loud it is and who it leaves out.",
    action: "Build a street",
    size: "Works on phones.",
    img: "/img/lanes-2036.webp",
    alt: "A street in the builder with separate bus, motorbike and bike lanes",
  },
  {
    href: "/3d/map",
    title: "Klang Valley map",
    body: "Five districts from Shah Alam to KLCC. Switch between 2026 and 2036, turn each proposal on and off, or race today’s bus against tomorrow’s.",
    action: "Open the map",
    size: "Works on phones.",
    img: "/img/map.webp",
    alt: "The 3D map near Mid Valley in 2036, with green footbridges and a blue bus lane",
  },
];

export default function ExplorePage() {
  return (
    <div className="shell pt-12 pb-24">
      <h1 className="text-h1">Explore in 3D</h1>
      <p className="mt-4 max-w-2xl text-lead">Three ways into the plan. They load on demand and run in your browser, with nothing to install.</p>
      <div className="mt-12 grid gap-16">
        {places.map((p) => (
          <article key={p.href} className="grid gap-x-12 gap-y-5 lg:grid-cols-[1.45fr_1fr] lg:items-center">
            <Image src={p.img} alt={p.alt} width={1440} height={810} sizes="(min-width: 1024px) 720px, 100vw" className="rounded-md" />
            <div>
              <h2 className="text-h2">{p.title}</h2>
              <p className="mt-3 text-lead">{p.body}</p>
              <a href={p.href} className={buttonVariants({ variant: "primary", className: "mt-5" })}>
                {p.action}
              </a>
              <p className="mt-3 text-small text-muted">{p.size}</p>
            </div>
          </article>
        ))}
      </div>
      <section aria-labelledby="mtt" className="mt-20 rounded-md bg-sunk p-6 sm:p-10">
        <h2 id="mtt" className="text-h2">
          Next stop: Mind the Train
        </h2>
        <p className="mt-3 max-w-2xl text-lead">
          My other project. Three rail lines I’d love to ride: the west coast, Ipoh and Melaka, with stations you can get into without a single step.
        </p>
        <a href="https://mindthetrain-my.vercel.app" target="_blank" rel="noopener noreferrer" className={buttonVariants({ className: "mt-5" })}>
          Open Mind the Train<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </section>
    </div>
  );
}
