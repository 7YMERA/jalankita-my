import type { Metadata } from "next";
import Image from "next/image";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Explore in 3D",
  description: "Drive my bus through the jam, design your own 36 metre street, or fly over the Klang Valley in 2026 and 2036.",
};

const places = [
  {
    href: "/3d/drive",
    title: "Drive my bus",
    body: "Drive from my home to KL through a taman, shop lots, a park and a mall. Stop for people, watch them tap in, and switch between the outside, inside and driver’s view. Then give the bus its own lane.",
    action: "Start driving",
    size: "Works on phones. One button to drive.",
    img: "/img/drive.webp",
    alt: "Behind a bus in its own blue lane, on a winding road past trees, shops and a mall",
  },
  {
    href: "/3d/play",
    title: "Street builder",
    body: "You have 36 metres. Add lanes, trees, stops and crossings, and see how many people your street moves, how loud it is and who it leaves out.",
    action: "Build a street",
    size: "Works on phones.",
    img: "/img/lanes-2036.webp",
    alt: "A street of shops with separate bus, motorbike and bike lanes",
  },
  {
    href: "/3d/map",
    title: "Home to KL",
    body: "Six stops from a home street to KL. Switch between 2026 and 2036 and watch each one change.",
    action: "Open the map",
    size: "Works on phones.",
    img: "/img/map.webp",
    alt: "A 3D model of the whole route in 2036, from terraced houses to the KL skyline, along a road with bus, motorbike and bike lanes",
  },
  {
    href: "/3d/buses",
    title: "Run the bus stop",
    body: "Slide how often the bus comes. Watch the stop clear, or watch people give up and take a car.",
    action: "Run the stop",
    size: "Works on phones.",
    img: "/img/buses.webp",
    alt: "A bus in its own blue lane, passing a row of shophouses",
  },
  {
    href: "/3d/klang-valley",
    title: "Klang Valley",
    body: "The big one. Five real districts, the rail lines and the fixes, all on one model you can spin.",
    action: "Open Klang Valley",
    size: "Heavy. Best on a laptop.",
    img: "/img/klang.webp",
    alt: "A 3D model of the Klang Valley with a blue mosque, rail lines and tree-lined streets",
  },
];

export default function ExplorePage() {
  return (
    <div className="shell pt-12 pb-24">
      <h1 className="text-h1">Explore in 3D</h1>
      <p className="mt-4 max-w-2xl text-lead">Five ways into the plan. They run in your browser, with nothing to install.</p>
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
