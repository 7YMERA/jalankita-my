import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Quiz from "@/components/Quiz";
import { buttonVariants } from "@/components/ui/button";
import { steps, worries } from "@/content/crash-course";
import { CHECKED } from "@/content/ideas";

export const metadata: Metadata = {
  title: "Nuclear crash course",
  description: "How nuclear power works, in one picture and seven quick questions, with a source for every answer.",
};

const at = [[12.1, 54.6], [21.6, 57.4], [42.4, 50.4], [57.0, 48.1], [84.9, 61.3]];

export default function CrashCoursePage() {
  return (
    <div className="pb-24">
      <div className="bg-[#cfe6f5] text-[#14191f]">
        <div className="shell pt-12 pb-12">
          <h1 className="max-w-4xl text-h1">Nuclear power is a very big kettle</h1>
          <p className="mt-5 max-w-2xl text-lead">No physics degree needed. It gets water hot, the steam spins a fan, and the fan makes electricity. Here’s the whole thing, cut open.</p>
          <div className="relative mt-8">
            <Image
              src="/img/reactor.webp"
              alt="3D cutaway: a reactor inside a thick concrete dome heats water, steam spins a red and grey turbine, the turbine turns a blue generator, and power lines carry the electricity to a train"
              width={1600}
              height={800}
              sizes="(min-width: 1248px) 1168px, 100vw"
              priority
            />
            {at.map(([left, top], i) => (
              <span
                key={i}
                aria-hidden="true"
                className="absolute grid size-6 -translate-1/2 place-items-center rounded-full bg-[#14191f] font-display text-small font-extrabold text-paint sm:size-10 sm:text-h3"
                style={{ left: `${left}%`, top: `${top}%` }}
              >
                {i + 1}
              </span>
            ))}
          </div>
          <ol className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-5">
            {steps.map((s, i) => (
              <li key={s.title}>
                <h2 className="text-h3">
                  {i + 1}. {s.title}
                </h2>
                <p className="mt-1">{s.body}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 font-bold">And the white cloud? Water vapour. Same as your kettle.</p>
        </div>
      </div>

      <section aria-labelledby="quiz" className="shell pt-20">
        <h2 id="quiz" className="text-h1">
          True or false?
        </h2>
        <p className="mt-4 max-w-2xl text-lead">Seven things people say about nuclear. Some of the scary ones are true.</p>
        <Quiz />
      </section>

      <section aria-labelledby="worries" className="shell pt-20">
        <h2 id="worries" className="text-h1">
          If you’re still worried, good
        </h2>
        <p className="mt-4 max-w-2xl text-lead">Being careful isn’t stupid. These are the questions I’d want answered too.</p>
        <dl className="mt-10 grid gap-x-12 gap-y-8 lg:grid-cols-3">
          {worries.map((w) => (
            <div key={w.q}>
              <dt className="font-display text-h3 font-bold">{w.q}</dt>
              <dd className="mt-2">{w.a}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-12 flex flex-wrap gap-3">
          <Link href="/clean-energy" className={buttonVariants({ variant: "primary" })}>
            Why I want it for Malaysia
          </Link>
          <Link href="/worth-it" className={buttonVariants()}>
            Who pays, and what we get
          </Link>
        </p>
        <p className="mt-10 text-small text-muted">Answers checked on {CHECKED}. The picture is simplified and isn’t a real plant.</p>
      </section>
    </div>
  );
}
