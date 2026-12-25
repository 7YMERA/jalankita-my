import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Commute from "@/components/Commute";
import Compare from "@/components/Compare";
import { RouteShield } from "@/components/Mark";
import Departures from "@/components/Departures";
import IdeasMap from "@/components/IdeasMap";
import Street from "@/components/Street";
import { buttonVariants } from "@/components/ui/button";
import { goals } from "@/content/plan";
import { groups } from "@/data/advocates";

export default function Home() {
  return (
    <>
      <div className="shell grid gap-x-12 gap-y-5 pt-8 pb-7 lg:grid-cols-[1.35fr_1fr] lg:items-end">
        <h1 className="text-hero leading-[0.92] font-black tracking-[-0.035em]">
          Selamat, <br className="max-sm:hidden" />
          bukan nasib.
        </h1>
        <div>
          <p className="text-lead">
            Safe, not lucky. That’s how crossing a Malaysian street should feel. I’m Alif, a bus commuter from Shah Alam, and this is my plan to get there by
            2036.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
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

      <section aria-labelledby="goals" className="shell py-20 sm:py-28">
        <h2 id="goals" className="max-w-2xl text-h1">
          Three things I’d change first
        </h2>
        <div className="mt-14 grid gap-20 sm:gap-28">
          {goals.map((g) => (
            <article key={g.id} className="grid gap-x-12 gap-y-6 lg:grid-cols-[1.45fr_1fr] lg:items-center">
              <Compare before={g.before} after={g.after} beforeAlt={g.beforeAlt} afterAlt={g.afterAlt} label={g.title} />
              <div>
                <RouteShield n={g.n} />
                <h3 className="mt-4 text-h2">{g.title}</h3>
                <p className="mt-4 text-lead">{g.short}</p>
                <Link href={`/jalan-kita#${g.id}`} className="link mt-4 inline-flex min-h-11 items-center gap-2">
                  What it takes, and who gives something up <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="audit" className="bg-asphalt text-paint">
        <div className="shell grid gap-x-16 gap-y-10 py-20 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 id="audit" className="text-h1">
              18 km. 40 minutes. Every morning.
            </h2>
            <p className="mt-5 max-w-xl text-lead">
              That’s my bus from Section 13 to Mid Valley, timed on a normal weekday. It isn’t a slow bus. It’s stuck in the same jam as every car around it.
            </p>
          </div>
          <Commute />
        </div>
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

      <section aria-labelledby="ideas" className="shell py-20 sm:py-28">
        <h2 id="ideas" className="max-w-3xl text-h1">
          Every idea, on one map
        </h2>
        <p className="mt-5 max-w-2xl text-lead">They only work together, so they all meet at the station. Pick a stop.</p>
        <nav aria-label="Map of the ideas" className="mt-10">
          <IdeasMap />
        </nav>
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
