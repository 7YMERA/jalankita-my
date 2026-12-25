import type { Metadata } from "next";
import Link from "next/link";
import CarCost from "@/components/CarCost";
import { buttonVariants } from "@/components/ui/button";
import { CHECKED, type Source } from "@/content/ideas";

export const metadata: Metadata = {
  title: "Is it worth the money?",
  description: "What unsafe streets and traffic already cost Malaysia, what people and the economy get back, and what I haven’t costed yet.",
};

const Src = ({ s }: { s: Source }) => (
  <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-small text-current underline underline-offset-4">
    {s.name}
    <span className="sr-only"> (opens in a new tab)</span>
  </a>
);

const bills = [
  {
    n: "RM30 billion",
    what: "a year, lost to road crashes",
    note: "The works minister’s upper figure. 6,537 people died in 2025, about 18 a day.",
    s: { name: "The Star", href: "https://www.thestar.com.my/news/nation/2026/08/17/road-accidents-cause-rm30bil-in-socio-economic-losses-a-year-says-nanta" },
  },
  {
    n: "RM20 billion",
    what: "a year, lost to Klang Valley jams",
    note: "A World Bank estimate from 2020, at the top of its range: over 250 million hours of people’s lives.",
    s: { name: "Free Malaysia Today", href: "https://www.freemalaysiatoday.com/category/opinion/2025/09/06/earth-bound-solution-to-traffic-congestion-problem-needed" },
  },
  {
    n: "RM612",
    what: "a month, from the average household",
    note: "My sum: transport is 11% of the RM5,566 a household spends each month.",
    s: { name: "Department of Statistics, 2024 survey", href: "https://www.dosm.gov.my/portal-main/release-content/household-expenditure-survey-report--malaysia--states" },
  },
];

const people = [
  { who: "A family with two cars", gain: "Can drop to one. That’s a loan, insurance and petrol they don’t pay any more." },
  { who: "Someone who can’t drive", gain: "A teenager, a grandparent or a wheelchair user can get to work, school or the clinic without asking anyone for a lift." },
  { who: "A motorcyclist", gain: "Gets a lane without buses and lorries in it. About two in three people killed on our roads are on a motorbike." },
  { who: "A café or stall owner", gain: "Gets people walking past the door. You can’t stop for a kopi at 90 km/h." },
  { who: "A worker stuck in the jam", gain: "Gets time back, every day, to sleep, earn or be home for dinner." },
  { who: "A young engineer", gain: "Gets a reason to stay: trains, parts and power plants need skilled people for decades." },
];

const back = [
  {
    title: "Busier shops",
    body: "In London, people who walk, cycle or take public transport spend 40% more a month in their local shops than drivers do. On the high streets that were improved, 93% more people were walking. It’s London, not Klang, but people are people.",
    s: { name: "road.cc, on Transport for London’s study", href: "https://road.cc/index.php/news/251992-more-shoppers-more-shops-tfl-stats-show-benefits-designing-streets-around/" },
  },
  {
    title: "Jobs building and running it",
    body: "A US model puts it at US$5 of economic value for every US$1 spent on public transport, over 20 years. The transit industry paid for that study, so I’d expect less. Even half of it is still a good deal.",
    s: { name: "American Public Transportation Association", href: "https://www.apta.com/press-release/apta-surface-transportation-authorization-recommendations-deliver-5-in-economic-benefits-for-every-1-invested-41400-jobs-created-or-sustained-per-1-billion-invested/" },
  },
  {
    title: "Money that stays here",
    body: "Every train we order from overseas pays for someone else’s factory. Build parts here and some of that money becomes Malaysian wages.",
    link: { href: "/ideas#trains", text: "Let Proton and Perodua help build our trains" },
  },
  {
    title: "Power that factories can count on",
    body: "Investors ask one boring question first: will the electricity be there? Steady, clean power is how you say yes.",
    link: { href: "/clean-energy", text: "Why I want nuclear" },
  },
];

const order = [
  { title: "Start with paint and kerbs", body: "Bus lanes, raised crossings, 30 km/h streets and better driving lessons. Nothing here needs a tunnel, and it saves lives first." },
  { title: "Then buses", body: "More buses, more drivers and a timetable you can trust, on lanes that already work." },
  { title: "Then the big things", body: "Rail beside highways, homes around stations, local train building and nuclear. These take ten years or more, so the studies start now." },
];

export default function WorthItPage() {
  return (
    <div className="pb-24">
      <div className="shell pt-12">
        <h1 className="max-w-4xl text-h1">“Who’s going to pay for all this?” We already are.</h1>
        <p className="mt-5 max-w-2xl text-lead">Doing nothing isn’t free. We pay for it in crashes, in jams and in car loans. This is what that costs, and what we’d get for spending it better.</p>
      </div>

      <section aria-labelledby="bill" className="mt-12 bg-lane-moto text-[#14191f]">
        <div className="shell py-16">
          <h2 id="bill" className="text-h2">
            The bill for doing nothing
          </h2>
          <dl className="mt-8 grid gap-x-12 gap-y-10 lg:grid-cols-3">
            {bills.map((b) => (
              <div key={b.n}>
                <dt>
                  <span className="block font-display text-h1 leading-none font-black tabular-nums">{b.n}</span>
                  <span className="mt-2 block text-lead font-bold">{b.what}</span>
                </dt>
                <dd className="mt-3">
                  {b.note}
                  <br />
                  <Src s={b.s} />
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 max-w-2xl">Don’t add these up. Some of the same costs may sit in more than one of them, and no plan gets any of them to zero.</p>
        </div>
      </section>

      <section aria-labelledby="life" className="shell pt-20">
        <h2 id="life" className="text-h1">
          Whose life gets better
        </h2>
        <dl className="mt-8 grid gap-x-12 lg:grid-cols-2">
          {people.map((p) => (
            <div key={p.who} className="edge border-x-0 border-b-0 border-border py-5">
              <dt className="font-display text-h3 font-bold">{p.who}</dt>
              <dd className="mt-1">{p.gain}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2">
          The motorbike figure is from <a href="https://www.thevibes.com/index.php/articles/news/126279/motorcyclists-account-for-two-thirds-of-road-deaths-as-govt-targets-50-cut-by-2030" target="_blank" rel="noopener noreferrer" className="link">The Vibes<span className="sr-only"> (opens in a new tab)</span></a>.
        </p>
      </section>

      <section aria-labelledby="car" className="shell grid gap-x-16 gap-y-8 pt-20 lg:grid-cols-2 lg:items-center">
        <div>
          <h2 id="car" className="text-h1">
            What does your second car cost?
          </h2>
          <p className="mt-5 text-lead">Put in your own numbers. The ones here are only examples, not averages.</p>
          <p className="mt-4">
            This only works if the bus actually comes. That’s the whole point of <Link href="/jalan-kita" className="link">Jalan Kita</Link>: nobody should have to buy a car just to have a job.
          </p>
        </div>
        <CarCost />
      </section>

      <section aria-labelledby="back" className="shell pt-20">
        <h2 id="back" className="text-h1">
          What the economy gets back
        </h2>
        <div className="mt-8 grid gap-x-12 gap-y-10 lg:grid-cols-2">
          {back.map((b) => (
            <div key={b.title}>
              <h3 className="text-h3">{b.title}</h3>
              <p className="mt-2">{b.body}</p>
              {b.s && <Src s={b.s} />}
              {b.link && (
                <Link href={b.link.href} className="link inline-flex min-h-11 items-center">
                  {b.link.text}
                </Link>
              )}
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="order" className="mt-20 bg-asphalt text-paint">
        <div className="shell py-16">
          <h2 id="order" className="text-h1">
            Cheap things first
          </h2>
          <ol className="mt-8 grid gap-x-12 gap-y-8 lg:grid-cols-3">
            {order.map((o, i) => (
              <li key={o.title}>
                <h3 className="text-h3">
                  {i + 1}. {o.title}
                </h3>
                <p className="mt-2">{o.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="honest" className="shell pt-20">
        <h2 id="honest" className="text-h1">
          What I can’t tell you yet
        </h2>
        <div className="mt-6 max-w-2xl space-y-5 text-lead">
          <p>I haven’t costed the whole plan. Anyone who gives you one neat number for all of it is guessing, and I’d rather say so.</p>
          <p>Buses and trains rarely make a profit from tickets. Neither do schools or hospitals. We pay for them because of what everyone else gets to do once they exist.</p>
          <p>If it’s done badly, with bad contracts or empty buses, it won’t pay back at all. So do one corridor first, publish the results, and only then do the next.</p>
        </div>
        <p className="mt-10 flex flex-wrap gap-3">
          <Link href="/jalan-kita" className={buttonVariants({ variant: "primary" })}>
            Read Jalan Kita
          </Link>
          <Link href="/nuclear-101" className={buttonVariants()}>
            Take the nuclear crash course
          </Link>
        </p>
        <p className="mt-10 text-small text-muted">Figures checked on {CHECKED}.</p>
      </section>
    </div>
  );
}
