import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Crossing from "@/components/Crossing";
import { home, singapore, steps } from "@/content/access";
import type { Source } from "@/content/ideas";

export const metadata: Metadata = {
  title: "OKU safety",
  description: "One trip from your front door to your train seat, with no step, gap or detour. What it takes, and what Malaysia can copy from Singapore.",
};

function SourceLink({ source }: { source: Source }) {
  return (
    <a href={source.href} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center text-small">
      {source.name}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export default function AccessPage() {
  return (
    <div className="pt-12 pb-24">
      <div className="shell">
        <h1 className="max-w-4xl text-h1">From your front door to your seat, without one step</h1>
        <p className="mt-5 max-w-2xl text-lead">
          A lift at the station means nothing if the sidewalk outside your house has a hole in it. OKU, a mum with a stroller, your nenek after knee surgery,
          you with a suitcase: it’s the same trip. It only works if every part does.
        </p>
      </div>
      <figure className="shell mt-10">
        <Image
          src="/img/link-overview.webp"
          alt="3D render from above: homes on one side of a street, a raised crossing, a covered walk, bus bays and bike parking, all leading to one station entrance"
          width={1600}
          height={900}
          priority
          sizes="(min-width: 1248px) 1168px, 100vw"
          className="rounded-md"
        />
        <figcaption className="mt-2 text-small text-muted">A concept, modelled in Blender. Homes, crossing, buses, bikes and trains share one front door.</figcaption>
      </figure>

      <div className="mt-20">
        <Crossing />
      </div>

      <ol className="shell mt-20 grid gap-20 sm:gap-28">
        {steps.map((s, i) => (
          <li key={s.id} id={s.id} className="grid gap-x-12 gap-y-6 lg:grid-cols-[1fr_1.45fr] lg:items-center">
            <div className={s.img ? undefined : "lg:col-span-2 lg:max-w-3xl"}>
              <p aria-hidden="true" className="font-display text-h2 leading-none font-black text-brand tabular-nums">
                {i + 1}
              </p>
              <h2 className="mt-3 text-h2">{s.title}</h2>
              <p className="mt-4 text-lead">{s.body}</p>
              <ul className="mt-5 list-disc space-y-2 pl-5 marker:text-brand">
                {s.needs.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
            {s.img && <Image src={s.img} alt={s.alt!} width={1600} height={900} sizes="(min-width: 1024px) 700px, 100vw" className="rounded-md bg-lane-moto" />}
          </li>
        ))}
      </ol>

      <section id="singapore" aria-labelledby="singapore-title" className="mt-28 bg-asphalt text-paint">
        <div className="shell py-20">
          <h2 id="singapore-title" className="max-w-3xl text-h1">
            Three things to copy from Singapore
          </h2>
          <p className="mt-5 max-w-2xl text-lead">Same heat, same rain, an hour’s flight away. None of this needs new technology. It needs someone to decide.</p>
          <ul className="mt-12 grid gap-x-12 gap-y-12 lg:grid-cols-3">
            {singapore.map((x) => (
              <li key={x.title}>
                <h3 className="text-h3">{x.title}</h3>
                <p className="mt-3">{x.body}</p>
                <p className="mt-3 font-bold text-lane-moto">{x.copy}</p>
                <a
                  href={x.source.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex min-h-11 items-center text-small font-bold text-paint underline decoration-2 underline-offset-4"
                >
                  {x.source.name}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="home-title" className="shell mt-24 grid gap-x-16 gap-y-10 lg:grid-cols-2">
        <div>
          <h2 id="home-title" className="text-h2">
            It has started here, too
          </h2>
          <ul className="mt-5">
            {home.map((h) => (
              <li key={h.text} className="edge border-x-0 border-b-0 border-border py-4">
                <p>{h.text}</p>
                <SourceLink source={h.source} />
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-h2">Ask the people who use it</h2>
          <p className="mt-5 text-lead">
            I can get this wrong. Disabled Malaysians have been asking for access along the whole trip for years. They should sign off the design before it’s
            built, not after.
          </p>
          <Link href="/people#access" className="link mt-3 inline-flex min-h-11 items-center">
            Who to listen to
          </Link>
        </div>
      </section>
    </div>
  );
}
