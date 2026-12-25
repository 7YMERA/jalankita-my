import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { stops } from "@/content/early-days";

export const metadata: Metadata = {
  title: "Early days",
  description: "Every early version of KakiLima and Jalan Kita, from a plain white page to two sites becoming one.",
};

export default function EarlyDaysPage() {
  return (
    <div className="shell pt-12 pb-24">
      <h1 className="max-w-4xl text-h1">It did not always look like this</h1>
      <p className="mt-5 max-w-2xl text-lead">
        KakiLima used to be two sites. These are the early versions, ugly ones included, with what stayed and what I threw out. The pictures are the real old
        sites, switched back on for a photo.
      </p>
      <p className="early-key mt-6 flex flex-wrap gap-x-6 gap-y-2 font-bold">
        <span data-line="kakilima">KakiLima, the people</span>
        <span data-line="jalankita">Jalan Kita, the plan</span>
        <span data-line="both">One site</span>
      </p>

      <ol className="early mt-12">
        {stops.map((s) => (
          <li key={s.id} id={s.id} data-line={s.line}>
            <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[1fr_1.35fr]">
              <div>
                <p className="text-small text-muted">
                  {s.date}. The site was called <strong>{s.site}</strong>.
                </p>
                <h2 className="mt-1 text-h2">{s.title}</h2>
                {s.body.map((p) => (
                  <p key={p} className="mt-3 text-lead">
                    {p}
                  </p>
                ))}
                <dl className="mt-5 grid gap-3">
                  <div>
                    <dt className="font-bold text-green">What stayed</dt>
                    <dd>
                      {s.kept.text}{" "}
                      {s.kept.link &&
                        (s.kept.link.plain ? (
                          <a href={s.kept.link.href} className="link">
                            {s.kept.link.text}
                          </a>
                        ) : (
                          <Link href={s.kept.link.href} className="link">
                            {s.kept.link.text}
                          </Link>
                        ))}
                    </dd>
                  </div>
                  {s.gone && (
                    <div>
                      <dt className="font-bold text-danger">What went</dt>
                      <dd>{s.gone}</dd>
                    </div>
                  )}
                </dl>
              </div>
              <div className="grid content-start gap-4">
                {s.shots.map((x) => (
                  <Image
                    key={x.src}
                    src={`/img/early/${x.src}.webp`}
                    alt={x.alt}
                    width={1280}
                    height={720}
                    sizes="(min-width: 1024px) 640px, 90vw"
                    className="edge w-full rounded-md border-border"
                  />
                ))}
              </div>
            </div>
          </li>
        ))}
        <li id="now" data-line="both" data-end="">
          <h2 className="text-h2">And now it’s a street that spells its own name</h2>
          <p className="mt-3 max-w-2xl text-lead">I’ll probably find this one ugly too, one day. It’ll go here when I do.</p>
          <Image
            src="/img/ride-wide.webp"
            alt="Today’s opening: a row of shophouses spelling KAKILIMA, the first letters painted and the rest still grey"
            width={1600}
            height={900}
            sizes="(min-width: 1024px) 1100px, 90vw"
            className="mt-6 w-full rounded-md"
          />
          <Link href="/" className={buttonVariants({ variant: "primary", className: "mt-6" })}>
            Ride today’s version
          </Link>
        </li>
      </ol>
    </div>
  );
}
