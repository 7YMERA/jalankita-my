import { Fold } from "@/components/Fold";
import type { Metadata } from "next";
import Link from "next/link";
import Commute from "@/components/Commute";
import Compare from "@/components/Compare";
import { RouteShield } from "@/components/Mark";
import { buttonVariants } from "@/components/ui/button";
import { ideas } from "@/content/ideas";
import { fixes, goals, land, path } from "@/content/plan";
import { EVIDENCE_ITEMS } from "@/src/evidence.js";
import { PERSONAS, TIMELAPSE_PHASES } from "@/src/v2/data.js";

export const metadata: Metadata = {
  title: "Jalan Kita, the plan",
  description: "Three goals for Malaysian streets by 2036, what each one costs, who gives something up, and the sources behind every number.",
};

const contents = [
  ...goals.map((g) => ({ id: g.id, text: g.title })),
  ...land.map((u) => ({ id: u.id, text: u.menu })),
  { id: "fixes", text: "Smaller fixes" },
  { id: "decade", text: "Year by year" },
  { id: "tradeoffs", text: "Who gives something up" },
  { id: "me", text: "What I’ll do" },
  { id: "sources", text: "Sources and working" },
];

const h2 = "text-h2";

export default function PlanPage() {
  return (
    <div className="shell pt-12 pb-24">
      <h1 className="max-w-4xl text-h1">Safer streets by 2036, without tearing anything down</h1>
      <p className="mt-5 max-w-2xl text-lead">
        Every highway we’ve built stays open. What changes is who gets the space on the street, around the station and in the car park. Here’s each part, what it
        costs, and where the numbers come from.
      </p>

      <section aria-labelledby="audit" className="mt-12 rounded-md bg-asphalt text-paint">
        <div className="grid gap-x-16 gap-y-10 p-6 sm:p-12 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 id="audit" className="text-h2">
              18 km. 40 minutes. Every morning.
            </h2>
            <p className="mt-5 max-w-xl text-lead">
              That’s my bus from Section 13 to Mid Valley, timed on a normal weekday. It isn’t a slow bus. It’s stuck in the same jam as every car around it.
            </p>
          </div>
          <Commute />
        </div>
      </section>

      <div className="mt-12 grid gap-x-16 gap-y-10 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <nav aria-label="On this page" className="lg:sticky lg:top-24 lg:self-start">
          <p className="font-display text-h3 font-extrabold">On this page</p>
          <ul className="mt-2 max-lg:grid max-lg:grid-cols-2 max-lg:gap-x-5">
            {contents.map((c) => (
              <li key={c.id}>
                <a href={`#${c.id}`} className="flex min-h-11 items-center py-1 leading-snug font-bold text-brand underline decoration-1 underline-offset-4 hover:decoration-[3px]">
                  {c.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="grid max-w-3xl gap-24">
          {goals.map((g) => (
            <section key={g.id} id={g.id} aria-labelledby={`${g.id}-title`}>
              <div className="flex items-center gap-4">
                <RouteShield n={g.n} />
                <h2 id={`${g.id}-title`} className={h2}>
                  {g.title}
                </h2>
              </div>
              {g.body.map((p) => (
                <p key={p} className="mt-5 text-lead">
                  {p}
                </p>
              ))}
              <div className="mt-8">
                <Compare before={g.before} after={g.after} beforeAlt={g.beforeAlt} afterAlt={g.afterAlt} label={g.title} />
              </div>
              <Fold label="What gets built, and the cost" topic={g.title}>
              <div className="mt-8 grid gap-8 sm:grid-cols-2">
                <div>
                  <h3 className="text-h3">What gets built</h3>
                  <ul className="mt-2 list-disc space-y-2 pl-5 marker:text-brand">
                    {g.does.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-h3">What it costs you</h3>
                  <p className="mt-2">{g.cost}</p>
                </div>
              </div>
              </Fold>
              <blockquote className="mt-10 font-display text-h3 leading-snug font-semibold">
                “{g.quote.text}”
                <footer className="mt-2 font-sans text-small font-normal text-muted">{g.quote.place}</footer>
              </blockquote>
              <a href={g.see.href} className={buttonVariants({ className: "mt-6" })}>
                {g.see.label}
              </a>
              {ideas.filter((i) => i.links.goal === g.id).map((i) => (
                <p key={i.id} className="mt-4">
                  Going further: <Link href={i.id === "power" ? "/clean-energy" : `/ideas#${i.id}`} className="link">{i.title}</Link>
                </p>
              ))}
            </section>
          ))}

          {land.map((u) => (
          <section key={u.id} id={u.id} aria-labelledby={`${u.id}-title`}>
            <h2 id={`${u.id}-title`} className={h2}>
              {u.title}
            </h2>
            {u.body.map((p) => (
              <p key={p} className="mt-5 text-lead">
                {p}
              </p>
            ))}
            <div className="mt-8">
              <Compare before={u.before} after={u.after} beforeAlt={u.beforeAlt} afterAlt={u.afterAlt} label={u.title} start={u.id === "flats" ? 22 : 50} />
            </div>
            {u.id === "flats" && (
              <p className="mt-6">
                Going further: <Link href="/courtyard-flats" className="link">New flats with a garden every kitchen can see</Link>
              </p>
            )}
            {u.quote && (
            <blockquote className="mt-10 font-display text-h3 leading-snug font-semibold">
              “{u.quote.text}”
              <footer className="mt-2 font-sans text-small font-normal text-muted">{u.quote.place}</footer>
            </blockquote>
            )}
            <Fold label={u.rule ? "The build, cost and rules" : "The build, cost and proof"} topic={u.title}>
            <div className="mt-8 grid gap-8 sm:grid-cols-2">
              <div>
                <h3 className="text-h3">What gets built</h3>
                <ul className="mt-2 list-disc space-y-2 pl-5 marker:text-brand">
                  {u.does.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-h3">What it costs you</h3>
                <p className="mt-2">{u.cost}</p>
              </div>
            </div>
            {u.rule && (
              <div className="mt-8 rounded-md bg-asphalt p-6 text-paint sm:p-8">
                <h3 className="text-h3">{u.rule.title}</h3>
                <p className="mt-3">{u.rule.intro}</p>
                <ol className="mt-4 list-decimal space-y-2 pl-6 marker:font-bold marker:text-lane-moto">
                  {u.rule.items.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ol>
              </div>
            )}
            {u.proofs.map((x) => (
            <p key={x.text} className="mt-6">
              {x.text}{" "}
              <a href={x.source.href} target="_blank" rel="noopener noreferrer" className="link">
                {x.source.name}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
            ))}
            </Fold>
          </section>
          ))}

          <section id="fixes" aria-labelledby="fixes-title">
            <h2 id="fixes-title" className={h2}>
              Smaller fixes that matter just as much
            </h2>
            <dl className="mt-6">
              {fixes.map((f) => (
                <div key={f.title} className="edge grid gap-x-8 gap-y-1 border-x-0 border-b-0 border-border py-4 sm:grid-cols-[14rem_1fr]">
                  <dt className="font-bold">{f.title}</dt>
                  <dd>{f.body}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section id="decade" aria-labelledby="decade-title">
            <h2 id="decade-title" className={h2}>
              Year by year
            </h2>
            <ol className="mt-6">
              {TIMELAPSE_PHASES.map((p) => (
                <li key={p.id} className="edge grid gap-x-8 gap-y-1 border-x-0 border-b-0 border-border py-5 sm:grid-cols-[8rem_1fr]">
                  <span className="font-display text-h3 leading-tight font-extrabold tabular-nums">{p.spanLabel}</span>
                  <div>
                    <h3 className="text-h3">{p.title.replace(" — ", ", ")}</h3>
                    <p className="mt-1">{p.summary}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section id="tradeoffs" aria-labelledby="tradeoffs-title">
            <h2 id="tradeoffs-title" className={h2}>
              Who gains, and who gives something up
            </h2>
            <p className="mt-4 text-lead">A plan with no downsides is hiding them. These are the ones I know about.</p>
            <p className="mt-3">
              For what the country gets back, see <Link href="/worth-it" className="link">Is it worth the money?</Link>
            </p>
            <div className="mt-4">
              {PERSONAS.map((p) => (
                <details key={p.id} className="edge group border-x-0 border-b-0 border-border py-1">
                  <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-4 rounded-md font-bold hover:text-brand">
                    {p.name}
                    <span aria-hidden="true" className="text-h3 leading-none group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <dl className="grid gap-4 pb-5 sm:grid-cols-2">
                    <div>
                      <dt className="font-bold text-green">Gains</dt>
                      <dd>{p.gain}</dd>
                    </div>
                    <div>
                      <dt className="font-bold text-danger">Gives up</dt>
                      <dd className="first-letter:uppercase">{p.tradeoff.replace("Honest trade-off: ", "")}</dd>
                    </div>
                  </dl>
                </details>
              ))}
            </div>
          </section>

          <section id="me" aria-labelledby="me-title">
            <h2 id="me-title" className={h2}>
              I’m not a politician yet. Here’s what I’ll do.
            </h2>
            <ol className="mt-6">
              {path.map((p) => (
                <li key={p.when} className="edge grid gap-x-8 gap-y-1 border-x-0 border-b-0 border-border py-5 sm:grid-cols-[8rem_1fr]">
                  <span className="font-display text-h3 leading-tight font-extrabold tabular-nums">{p.when}</span>
                  <div>
                    <h3 className="text-h3">{p.what}</h3>
                    <p className="mt-1">{p.how}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section id="sources" aria-labelledby="sources-title">
            <h2 id="sources-title" className={h2}>
              Sources and working
            </h2>
            <p className="mt-4 text-lead">Only the 40-minute bus trip was measured by me. Everything else is public data, published research or a projection, and says so.</p>
            <div className="mt-4">
              {EVIDENCE_ITEMS.map((e) => (
                <details key={e.id} id={`source-${e.id}`} className="edge group border-x-0 border-b-0 border-border py-1">
                  <summary className="grid min-h-14 cursor-pointer grid-cols-[1fr_auto] items-center gap-x-4 rounded-md py-2 hover:text-brand">
                    <span>
                      <span className="block font-bold">{e.title}</span>
                      <span className="block text-small text-muted">{e.badge.replace(" · ", ": ")}</span>
                    </span>
                    <span aria-hidden="true" className="text-h3 leading-none group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <div className="pb-6">
                    <p>{e.summary}</p>
                    <ul className="mt-3 list-disc space-y-2 pl-5">
                      {e.details.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                    <p className="mt-3 text-small text-muted">Source: {e.source}</p>
                  </div>
                </details>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
