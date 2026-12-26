import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import IdeaBody from "@/components/IdeaBody";
import { buttonVariants } from "@/components/ui/button";
import { CHECKED, ideas } from "@/content/ideas";

export const metadata: Metadata = {
  title: "Clean energy",
  description: "Why I think nuclear should power Malaysia’s trains and what comes after them, with every claim checked, including the ones I got wrong.",
};

const power = ideas.find((i) => i.id === "power")!;

// Deaths per TWh, accidents and air pollution: Our World in Data, safest sources of energy.
const deaths = [
  { name: "Coal", n: 24.62, bar: "bg-text" },
  { name: "Gas", n: 2.82, bar: "bg-muted" },
  { name: "Nuclear", n: 0.03, bar: "bg-lane-bike" },
];

export default function CleanEnergyPage() {
  return (
    <div className="shell pt-12 pb-24">
      <h1 className="max-w-4xl text-h1">The scary one is coal</h1>
      <p className="mt-5 max-w-2xl text-lead">
        People hear nuclear and think of a disaster. Meanwhile the coal we burn every day kills quietly, through the air. I want Malaysia to run its trains, and
        then its factories, on nuclear.
      </p>
      <Link href="/nuclear-101" className={buttonVariants({ variant: "primary", className: "mt-6" })}>
        New to this? Take the crash course
      </Link>

      <div className="mt-14 grid gap-x-14 gap-y-12 lg:grid-cols-[26rem_1fr] lg:items-center">
        <Image
          src="/img/nuclear-meme.webp"
          alt="Meme in two halves. How people think nuclear energy works: a cartoon bomb wired to a battery, and a scientist in front of a mushroom cloud. How it really works: a pot of boiling water, with the words “lol the water is really hot”."
          width={1440}
          height={1660}
          sizes="(min-width: 1024px) 416px, (min-width: 520px) 480px, 100vw"
          className="w-full max-w-[30rem] rounded-md border border-border"
        />
        <figure>
          <figcaption>
            <h2 className="text-h2">Deaths for the same amount of electricity</h2>
            <p className="mt-2 text-muted">Per terawatt-hour, counting accidents and air pollution.</p>
          </figcaption>
          <dl className="mt-6 grid gap-4">
            {deaths.map((d) => (
              <div key={d.name} className="grid grid-cols-[5rem_1fr] items-center gap-x-4">
                <dt className="font-bold">{d.name}</dt>
                <dd className="flex items-center gap-3">
                  <span aria-hidden="true" className={`h-9 min-w-[3px] ${d.bar}`} style={{ width: `${(d.n / 24.62) * 82}%` }} />
                  <span className="font-display text-h3 font-extrabold tabular-nums">{d.n}</span>
                </dd>
              </div>
            ))}
          </dl>
          <a href="https://ourworldindata.org/safest-sources-of-energy" target="_blank" rel="noopener noreferrer" className="link mt-4 inline-flex min-h-11 items-center">
            Our World in Data<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </figure>
      </div>

      <section aria-labelledby="case" className="mt-20">
        <h2 id="case" className="max-w-3xl text-h1">
          {power.title}
        </h2>
        <IdeaBody idea={power} level={3} />
      </section>
      <p className="mt-10 text-small text-muted">
        All figures checked on {CHECKED}. See how power fits with the rest on the <Link href="/ideas" className="link">map of ideas</Link>.
      </p>
    </div>
  );
}
