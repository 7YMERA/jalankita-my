import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import { groups } from "@/data/advocates";

export const metadata: Metadata = {
  title: "People",
  description: "The Malaysians already working on safer streets, better walkways, OKU access and public transport. Follow them.",
};

export default function PeoplePage() {
  return (
    <div className="shell pt-12 pb-24">
      <h1 className="max-w-4xl text-h1">I didn’t start this. They did.</h1>
      <p className="mt-5 max-w-2xl text-lead">
        Measuring sidewalks, filming crossings, arguing with councils: people across Malaysia were doing the work before this site existed. If you only do one
        thing here, follow them.
      </p>
      {groups.map((g) => (
        <section key={g.id} id={g.id} aria-labelledby={`${g.id}-title`} className="mt-16 grid gap-x-16 gap-y-4 lg:grid-cols-[15rem_1fr]">
          <div>
            <h2 id={`${g.id}-title`} className="text-h3">
              {g.title}
            </h2>
            {g.note && <p className="mt-1 text-small text-muted">{g.note}</p>}
          </div>
          <ul>
            {g.people.map((a) => (
              <li key={a.name} className="edge border-x-0 border-b-0 border-border py-6">
                <h3 className="text-h2 [overflow-wrap:anywhere]">
                  {a.ig ? (
                    <a href={`https://www.instagram.com/${a.ig}/`} target="_blank" rel="noopener noreferrer" className="handle">
                      @{a.ig}
                      <ArrowUpRight aria-hidden="true" />
                      <span className="sr-only"> on Instagram (opens in a new tab)</span>
                    </a>
                  ) : (
                    a.name
                  )}
                </h3>
                {a.ig && a.ig !== a.name && <p className="mt-1 font-bold">{a.name}</p>}
                <p className="mt-2 max-w-2xl text-lead">{a.what}</p>
                <ul className="mt-1 flex flex-wrap gap-x-6 empty:hidden">
                  {a.links.map((l) => (
                    <li key={l.href}>
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center">
                        <span className="sr-only">{a.name}: </span>
                        {l.text}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="mt-16 max-w-2xl text-muted">None of them are part of this site or have endorsed it. This page is a thank you, and it isn’t complete.</p>
    </div>
  );
}
