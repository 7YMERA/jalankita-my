import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import IdeasMap from "@/components/IdeasMap";
import RideMaths from "@/components/RideMaths";
import { buttonVariants } from "@/components/ui/button";
import { CHECKED, ideas } from "@/content/ideas";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Ideas",
  description: "Sidewalks, crossings, buses, trains and the power to run them, drawn as one network.",
};

export default function IdeasPage() {
  return (
    <div className="shell pt-12 pb-24">
      <h1 className="max-w-4xl text-h1">Every idea, on one map</h1>
      <p className="mt-5 max-w-2xl text-lead">
        A sidewalk is useless without a crossing, and a train is useless without a sidewalk. So the ideas are drawn as one network. Pick a stop.
      </p>

      <nav aria-label="Map of the ideas" className="mt-12">
        <IdeasMap />
      </nav>
      <h2 className="mt-24 max-w-3xl text-h1">The three I had to fact check</h2>
      <p className="mt-5 max-w-2xl text-lead">
        Buses, rail and power go further than the plan, and I’m less sure of them. Under each one is what I’ve been saying, and whether it survived.
      </p>

      <div className="mt-14 grid gap-28">
        {ideas.map((i) => (
          <section key={i.id} id={i.id} aria-labelledby={`${i.id}-title`}>
            <div aria-hidden="true" className={cn("h-2 w-full", i.lane)} />
            <h3 id={`${i.id}-title`} className="mt-6 max-w-3xl text-h1">
              {i.title}
            </h3>
            <div className="mt-8 grid gap-x-16 gap-y-12 lg:grid-cols-2">
              <div>
                {i.body.map((p) => (
                  <p key={p} className="mb-5 text-lead">
                    {p}
                  </p>
                ))}
                {i.id === "buses" && (
                  <div className="my-8 grid gap-8">
                    <RideMaths />
                    <div>
                      <Image
                        src="/img/buses.webp"
                        alt="3D model of a bus at its stop in a blue bus lane, in front of a row of shophouses"
                        width={1440}
                        height={720}
                        sizes="(min-width: 1024px) 600px, 100vw"
                        className="rounded-md"
                      />
                      <p className="mt-3">Slide how often the bus comes and watch the stop clear, or watch everyone give up and drive.</p>
                      {/* A static 3D page outside the Next router, so it needs a full page load. */}
                      <a href="/3d/buses" className={buttonVariants({ className: "mt-3" })}>
                        Run the bus stop
                      </a>
                    </div>
                  </div>
                )}
                <h4 className="mt-8 text-h3">What I’d ask for</h4>
                <ul className="mt-2 list-disc space-y-2 pl-5 marker:text-brand">
                  {i.asks.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
                <h4 className="mt-8 text-h3">The catch</h4>
                <p className="mt-2">{i.catch}</p>
                {i.id === "rail" && (
                  <p className="mt-6">
                    I drew three lines as a separate project, <a href="https://mindthetrain-my.vercel.app" target="_blank" rel="noopener noreferrer" className="link">Mind the Train<span className="sr-only"> (opens in a new tab)</span></a>: down
                    the west coast to Singapore, across Ipoh, and through old Melaka. They’re my concepts, not government projects.
                  </p>
                )}
                <Link href={`/plan#${i.links.goal}`} className="link mt-6 inline-flex min-h-11 items-center">
                  {i.links.text}
                </Link>
              </div>
              <div className="lg:sticky lg:top-24 lg:self-start">
                <h4 className="text-h3">Fact check</h4>
                <dl className="mt-3">
                  {i.checks.map((c) => (
                    <div key={c.claim} className="edge border-x-0 border-b-0 border-border py-4">
                      <dt className="font-bold">“{c.claim}”</dt>
                      <dd className="mt-1">
                        {c.finding}
                        {c.sources.length > 0 && (
                          <span className="mt-1 flex flex-wrap gap-x-5 text-small">
                            {c.sources.map((s) => (
                              <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center">
                                {s.name}
                                <span className="sr-only"> (opens in a new tab)</span>
                              </a>
                            ))}
                          </span>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </section>
        ))}
      </div>

      <p className="mt-6 text-small text-muted">All figures checked on {CHECKED}.</p>
    </div>
  );
}
