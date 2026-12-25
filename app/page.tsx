import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Crossing from "@/components/Crossing";
import Departures from "@/components/Departures";
import Street from "@/components/Street";
import { buttonVariants } from "@/components/ui/button";
import { ways } from "@/content/ways";
import { cn } from "@/lib/cn";
import { groups } from "@/data/advocates";

export default function Home() {
  return (
    <>
      <Crossing />

      <section id="ways" aria-labelledby="ways-title">
        <h2 id="ways-title" className="shell pt-20 pb-14 text-hero leading-[0.92] font-black tracking-[-0.035em] sm:pt-28 sm:pb-20">
          Luck isn’t a plan. <br className="max-sm:hidden" />
          These are.
        </h2>
        {ways.map((w, i) => (
          <article key={w.id} id={w.id} className={w.look}>
            <div className="shell grid items-center gap-x-14 gap-y-6 py-14 lg:grid-cols-2 lg:py-20">
              <Image src={w.img} alt={w.alt} width={1400} height={1000} sizes="(min-width: 1024px) 600px, 100vw" className={cn("rounded-md", i % 2 === 0 && "lg:order-2")} />
              <div>
                <h3 className="text-h1">{w.title}</h3>
                <p className="mt-5 text-lead">{w.body}</p>
                <p className="mt-6 font-bold">{w.fact}</p>
                <a href={w.source.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-small text-current underline underline-offset-4">
                  {w.source.name}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section aria-labelledby="jalan-kita" className="pt-20 sm:pt-28">
        <div className="shell mb-10 grid gap-x-14 gap-y-5 lg:grid-cols-[1.35fr_1fr] lg:items-end">
          <h2 id="jalan-kita" className="text-h1">
            Jalan Kita is the whole plan
          </h2>
          <div>
            <p className="text-lead">Own lanes for buses and motorbikes, a city around every station, and car parks turned into places for people. By 2036.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/jalan-kita" className={buttonVariants({ variant: "primary" })}>
                Read Jalan Kita
              </Link>
              <Link href="/ideas" className={buttonVariants()}>
                See the map of ideas
              </Link>
            </div>
          </div>
        </div>
        <Street />
      </section>

      <section aria-labelledby="access" className="shell pt-20 sm:pt-28">
        <h2 id="access" className="max-w-4xl text-h1">
          From your front door to your seat, without one step
        </h2>
        <p className="mt-5 max-w-2xl text-lead">
          If someone in a wheelchair can do the whole trip alone, everyone can. Sidewalk, crossing, bus, station, train: one broken link and it’s a car trip again.
        </p>
        <Image
          src="/img/link-overview.webp"
          alt="3D render from above: homes on one side of a street, a raised crossing, a covered walk, bus bays and bike parking, all leading to one station entrance"
          width={1600}
          height={900}
          sizes="(min-width: 1248px) 1168px, 100vw"
          className="mt-10 rounded-md"
        />
        <Link href="/oku-safety" className="link mt-4 inline-flex min-h-11 items-center gap-2">
          Follow the trip, step by step <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section aria-labelledby="energy" className="bg-lane-moto text-asphalt">
        <div className="shell py-20 sm:py-24">
          <h2 id="energy" className="max-w-4xl text-h1">
            Electric trains need clean power. I’d go nuclear.
          </h2>
          <p className="mt-5 max-w-2xl text-lead">
            For the same electricity, nuclear causes over 99% fewer deaths than coal. It’s also slow and expensive to build, and I don’t hide that.
          </p>
          <Link href="/clean-energy" className="mt-5 inline-flex min-h-11 items-center gap-2 font-bold text-asphalt underline decoration-2 underline-offset-4">
            The case, and the fact check <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section aria-labelledby="people" className="bg-lane-bus text-paint">
        <div className="shell grid gap-x-16 gap-y-10 py-20 lg:grid-cols-[1fr_1.45fr]">
          <div>
            <h2 id="people" className="text-h1">
              I didn’t start this. They did.
            </h2>
            <p className="mt-5 text-lead">People across Malaysia were filming, measuring and asking for this before I wrote a word of it.</p>
            <Link href="/people" className="mt-5 inline-flex min-h-11 items-center gap-2 font-bold text-paint underline decoration-2 underline-offset-4">
              Meet them and follow them <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
            </Link>
          </div>
          <ul className="font-display text-h2 leading-tight font-extrabold">
            {groups
              .filter((g) => g.id !== "public")
              .flatMap((g) => g.people)
              .map((p) => (
                <li key={p.name}>{p.name}</li>
              ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="explore" className="bg-sunk">
        <div className="shell grid gap-x-12 gap-y-8 py-20 lg:grid-cols-[1fr_1.45fr] lg:items-center">
          <div>
            <h2 id="explore" className="text-h1">
              Walk around in it
            </h2>
            <p className="mt-5 text-lead">Kota Kita is a whole 3D city built on this plan. Walk it, ride the MRT, or drive the bus.</p>
            <Link href="/explore" className={buttonVariants({ variant: "primary", className: "mt-6" })}>
              Explore in 3D
            </Link>
          </div>
          <Image
            src="/img/city.webp"
            alt="Street view in Kota Kita: a blue bus lane, yellow motorbike lane and green bike track running towards the Kuala Lumpur skyline"
            width={1440}
            height={810}
            sizes="(min-width: 1024px) 720px, 100vw"
            className="rounded-md"
          />
        </div>
      </section>

      <section aria-labelledby="departures" className="bg-asphalt text-paint">
        <div className="shell py-20 sm:py-28">
          <h2 id="departures" className="text-h1">
            Change here for
          </h2>
          <p className="mt-4 mb-12 max-w-2xl text-lead">This is the last stop on KakiLima. These sites keep going.</p>
          <Departures />
        </div>
      </section>
    </>
  );
}
