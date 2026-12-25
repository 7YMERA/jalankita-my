import Image from "next/image";
import Link from "next/link";
import RideMaths from "@/components/RideMaths";
import { buttonVariants } from "@/components/ui/button";
import type { Idea } from "@/content/ideas";

/** The argument on one side, the fact check on the other. `level` keeps the headings in order on each page. */
export default function IdeaBody({ idea, level = 4 }: { idea: Idea; level?: 3 | 4 }) {
  const H = `h${level}` as "h3" | "h4";
  return (
    <div className="mt-8 grid gap-x-16 gap-y-12 lg:grid-cols-2">
      <div>
        {idea.body.map((p) => (
          <p key={p} className="mb-5 text-lead">
            {p}
          </p>
        ))}
        {idea.id === "buses" && (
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
        {idea.id === "recycling" && (
          <figure className="my-8 flex items-center gap-5">
            <Image src="/img/recycled-28kg.webp" alt="Screen on the clothing bin reading: Tack! Thank you! Total recyclables collected, 28.0 kg" width={960} height={880} sizes="240px" className="w-1/2 max-w-60 rounded-md" />
            <figcaption className="font-display text-h3 font-bold">28 kg of clothes, one trip</figcaption>
          </figure>
        )}
        <H className="mt-8 text-h3">What I’d ask for</H>
        <ul className="mt-2 list-disc space-y-2 pl-5 marker:text-brand">
          {idea.asks.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
        <H className="mt-8 text-h3">The catch</H>
        <p className="mt-2">{idea.catch}</p>
        {idea.id === "rail" && (
          <p className="mt-6">
            I drew three lines as a separate project, <a href="https://mindthetrain-my.vercel.app" target="_blank" rel="noopener noreferrer" className="link">Mind the Train<span className="sr-only"> (opens in a new tab)</span></a>: down
            the west coast to Singapore, across Ipoh, and through old Melaka. They’re my concepts, not government projects.
          </p>
        )}
        {idea.id === "trains" && (
          <p className="mt-6">
            Factories also need steady power, and a lot of it. That’s the other half of this idea: <Link href="/clean-energy" className="link">run it on nuclear</Link>.
          </p>
        )}
        <Link href={`/jalan-kita#${idea.links.goal}`} className="link mt-6 inline-flex min-h-11 items-center">
          {idea.links.text}
        </Link>
      </div>
      <div className="lg:sticky lg:top-24 lg:self-start">
        <H className="text-h3">Fact check</H>
        <dl className="mt-3">
          {idea.checks.map((c) => (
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
  );
}
