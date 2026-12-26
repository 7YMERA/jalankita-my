import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import CarPark from "@/components/CarPark";
import Departures from "@/components/Departures";
import DriveTeaser from "@/components/DriveTeaser";
import Ride from "@/components/Ride";
import { buttonVariants } from "@/components/ui/button";
import { ways } from "@/content/ways";
import { groups } from "@/data/advocates";

// Tickets sold since sales opened at noon on 5 December 2026.
const tickets = [
  { when: "After 3 hours", sold: 40000, source: "New Straits Times", href: "https://www.nst.com.my/news/nation/2026/12/1593015/nearly-40000-ecrl-tickets-sold-three-hours" },
  { when: "By midnight", sold: 72646, source: "Malay Mail", href: "https://www.malaymail.com/news/malaysia/2026/12/06/ecrl-sells-over-72000-tickets-in-first-12-hours-chief-secretary-to-the-govt-says/246202" },
  { when: "After a week", sold: 120000, source: "Malay Mail", href: "https://www.malaymail.com/news/malaysia/2026/12/12/ecrl-sells-120000-tickets-in-first-seven-days-more-bookings-expected-ahead-of-festive-seasons/246957" },
];

export default function Home() {
  return (
    <>
      <Ride />

      <div id="after-ride" />
      <DriveTeaser />
      <section id="habits" aria-labelledby="habits-title" className="bg-asphalt text-paint">
        <div className="shell py-20 sm:py-28">
          <h2 id="habits-title" className="text-hero leading-[0.92] font-black tracking-[-0.035em]">
            Three things <br className="max-sm:hidden" />
            that work anywhere
          </h2>
          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {ways.map((w) => (
              <article key={w.id} id={w.id} className={`habit ${w.look}`}>
                <Image src={w.img} alt={w.alt} width={1400} height={1000} sizes="(min-width: 1024px) 400px, 100vw" />
                <div>
                  <h3 className="text-h2">{w.title}</h3>
                  <p className="mt-3">{w.body}</p>
                  <p className="mt-4 font-bold">{w.fact}</p>
                  <a href={w.source.href} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex min-h-11 items-center text-small text-current underline underline-offset-4">
                    {w.source.name}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="carpark" aria-labelledby="carpark-title" className="carpark-section">
        <div className="shell pt-20 pb-6 sm:pt-28">
          <h2 id="carpark-title" className="max-w-4xl text-h1">
            From musty car park to where everyone hangs out
          </h2>
          <p className="mt-5 max-w-2xl text-lead">
            Near my home there’s a hypermarket with a car park the size of a neighbourhood. I’d leave the shop alone and change the car park. Watch.
          </p>
        </div>
        <CarPark />
      </section>
      <div className="bg-[#10263f] text-paint">
        <div className="shell flex flex-wrap items-center gap-x-8 gap-y-4 py-10">
          <p className="max-w-2xl text-lead">Same hypermarket, new front yard. The difference is that you’d want to stay.</p>
          <Link href="/jalan-kita#goal-3" className={buttonVariants({ className: "border-paint bg-paint text-[#14191f] hover:bg-white hover:text-[#14191f]" })}>
            How it would happen
          </Link>
        </div>
      </div>

      <section aria-labelledby="doors">
        <h2 id="doors" className="sr-only">
          Two questions everyone asks
        </h2>
        <div className="doors">
          <Link href="/worth-it" className="door bg-lane-moto text-[#14191f]">
            <Image src="/img/trains-here.webp" alt="" width={1600} height={900} sizes="(min-width: 1024px) 50vw, 100vw" />
            <span className="door-text">
              <strong>“Who’s going to pay for this?”</strong>
              <span>
                Is it worth the money <ArrowRight className="size-6 shrink-0" aria-hidden="true" />
              </span>
            </span>
          </Link>
          <Link href="/nuclear-101" className="door bg-[#cfe6f5] text-[#14191f]">
            <Image src="/img/reactor.webp" alt="" width={1600} height={800} sizes="(min-width: 1024px) 50vw, 100vw" />
            <span className="door-text">
              <strong>“Nuclear? Isn’t that dangerous?”</strong>
              <span>
                Take the crash course <ArrowRight className="size-6 shrink-0" aria-hidden="true" />
              </span>
            </span>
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
            <Link href="/people" className={buttonVariants({ className: "mt-6 gap-2 border-paint bg-paint text-[#14191f] hover:bg-white hover:text-[#14191f]" })}>
              What each of them does <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
            </Link>
          </div>
          <ul className="grid content-start gap-3 sm:grid-cols-2">
            {groups
              .filter((g) => g.id !== "public")
              .flatMap((g) => g.people)
              .map((p) => (
                <li key={p.name}>
                  <a href={p.ig ? `https://www.instagram.com/${p.ig}/` : p.links[0].href} target="_blank" rel="noopener noreferrer" className="tag">
                    <span>
                      <strong>{p.ig ? `@${p.ig}` : p.name}</strong>
                      <small>{p.ig ? "Instagram" : p.links[0].text}</small>
                    </span>
                    <ArrowUpRight className="size-6 shrink-0" aria-hidden="true" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="just-trains" className="bg-[#fff] text-[#14191f]">
        <div className="shell grid gap-x-14 gap-y-8 py-20 lg:grid-cols-[1.35fr_1fr] lg:items-center">
          <Image
            src="/img/train-meme.webp"
            alt="Meme. On the left, a crying face shouts: “The self-driving car problem will be solved by roads built for self-driving cars.” On the right, a calm bearded man, with a photo of railway tracks where his eyes should be."
            width={1800}
            height={903}
            sizes="(min-width: 1024px) 700px, 100vw"
            className="w-full"
          />
          <div>
            <p className="text-lead">if only there was a road for self driving cars that can bring many people at once and doesnt have to experience traffic jams.</p>
            <h2 id="just-trains" className="mt-4 text-h1">
              my brother thats just trains <span aria-hidden="true">😭😭😭</span>
            </h2>
            <Link href="/ideas#rail" className={buttonVariants({ variant: "primary", className: "mt-7" })}>
              Where I’d put the trains
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="demand" className="bg-lane-moto text-[#14191f]">
        <div className="shell grid gap-x-14 gap-y-10 py-20 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 id="demand">
              <span className="block text-lead font-normal">Nearly</span>
              <span className="block text-hero leading-none font-black tracking-[-0.035em] tabular-nums">40,000</span>
              <span className="mt-3 block text-h3 font-extrabold">East Coast Rail Link tickets sold in the first three hours</span>
            </h2>
            <p className="mt-6 max-w-xl text-lead">Given the option to not get stuck in jams for hours, and getting to enjoy the scenery for once, is a great tradeoff.</p>
          </div>
          <div>
            <ol className="grid gap-3">
              {tickets.map((s) => (
                <li key={s.when}>
                  <p className="font-bold">{s.when}</p>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="group mt-1 flex min-h-12 items-center gap-3 text-[#14191f]">
                    <span aria-hidden="true" className="h-12 rounded-sm bg-[#14191f]" style={{ width: `${(s.sold / 120000) * 46}%` }} />
                    <span className="leading-tight">
                      <strong className="block font-display text-h3 font-extrabold tabular-nums">{s.sold.toLocaleString("en")}</strong>
                      <span className="text-small underline decoration-2 underline-offset-4 group-hover:decoration-4">{s.source}</span>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </span>
                  </a>
                </li>
              ))}
            </ol>
            <p className="mt-6">
              Then they added 16 extra trips for the holidays, 6,800 more seats.{" "}
              <a href="https://www.thevibes.com/articles/news/131103/ecrl-adds-6800-seats-with-16-extra-services-for-year-end-travel-rush" target="_blank" rel="noopener noreferrer" className="font-bold underline decoration-2 underline-offset-4 hover:decoration-4">
                The Vibes<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
            <p className="mt-2 text-small">These are tickets sold in December 2026, with up to 30% off, not people carried.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="departures" className="bg-asphalt text-paint">
        <div className="shell py-20 sm:py-28">
          <h2 id="departures" className="text-h1">
            Change here for
          </h2>
          <p className="mt-4 mb-12 max-w-2xl text-lead">That’s the end of this line. I have two more.</p>
          <Departures />
        </div>
      </section>
    </>
  );
}
