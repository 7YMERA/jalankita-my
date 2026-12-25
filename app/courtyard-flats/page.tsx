import type { Metadata } from "next";
import Link from "next/link";
import Courtyard from "@/components/Courtyard";
import { buttonVariants } from "@/components/ui/button";
import { CHECKED } from "@/content/ideas";

export const metadata: Metadata = {
  title: "Courtyard flats",
  description: "New flats wrapped around a garden, so you can watch your kids play from the kitchen. A Malaysian take on the courtyard block.",
};

const Out = ({ href, children }: { href: string; children: string }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="link">
    {children}
    <span className="sr-only"> (opens in a new tab)</span>
  </a>
);

const checks = [
  {
    claim: "Kids play more where someone can see them",
    finding: "Researchers watched children at an 18-storey PPR in KL. They were more active in shared spaces close to home with adults around. It’s one estate, so treat it as a clue.",
    source: { name: "Taylor’s University, 2022", href: "https://jestec.taylors.edu.my/Special%20Issue%20THINK%20SPACE%202022/STAAUH%202022_20.pdf" },
  },
  {
    claim: "A courtyard works in our heat",
    finding: "Yes, if it’s shaded. In a simulation of Malaysian terrace houses, a partly enclosed courtyard with shading did best for light and air. Nobody has tested a whole block like mine.",
    source: { name: "Archnet-IJAR", href: "https://www.emerald.com/insight/content/doi/10.1108/ARCH-12-2021-0354/full/html" },
  },
  {
    claim: "Small staircases are allowed here",
    finding:
      "In low blocks, it looks like it. Sarawak’s by-laws allow a single staircase if the top floor is no higher than 12 metres, which is about five storeys. Homes go above, with shops or parking on the ground, and there are fire rules on top. Other states need checking.",
    source: { name: "Sarawak building by-laws, section 182", href: "https://lawnet.sarawak.gov.my/lawnet_file/Subsidiary/SUB_BuildingByLawSchedule.pdf" },
  },
];

export default function CourtyardFlatsPage() {
  return (
    <>
      <section aria-labelledby="top" className="carpark-section">
        <div className="shell pt-12 pb-6">
          <h1 id="top" className="max-w-4xl text-h1">
            Every kitchen should look onto a garden
          </h1>
          <p className="mt-5 max-w-2xl text-lead">
            Let’s design new flats by fixing one problem at a time. Keep scrolling. No one’s home gets knocked down for this. It’s for the ones we haven’t built yet.
          </p>
        </div>
        <h2 className="sr-only">From one block to a courtyard, step by step</h2>
        <Courtyard />
      </section>

      <div className="shell grid max-w-5xl gap-20 py-20">
        <section aria-labelledby="where">
          <h2 id="where" className="text-h2">
            Where I’d build it
          </h2>
          <p className="mt-4 max-w-2xl text-lead">
            On new land for PPRs and affordable homes, close to a station, next to towers instead of replacing them. The parking comes first, with{" "}
            <Link href="/jalan-kita#flats" className="link">
              rules that make people use it
            </Link>
            . Otherwise the garden turns back into a car park in a week.
          </p>
        </section>

        <section aria-labelledby="catch">
          <h2 id="catch" className="text-h2">
            The catch
          </h2>
          <ul className="mt-4 max-w-2xl list-disc space-y-3 pl-5 text-lead marker:text-brand">
            <li>Five storeys hold fewer homes than an 18-storey tower on the same land. Where land is scarce, some towers still make sense.</li>
            <li>A lift at every entrance costs more to build and to fix than two big ones in the middle. I haven’t costed it.</li>
            <li>Sound bounces around a courtyard. It needs trees, soft ground and a quiet time everyone agrees on.</li>
            <li>The bomba has to reach every block, so at least one gap must fit a fire engine.</li>
          </ul>
        </section>

        <section aria-labelledby="checks">
          <h2 id="checks" className="text-h2">
            Fact check
          </h2>
          <p className="mt-2 text-muted">Checked on {CHECKED}.</p>
          <dl className="mt-6">
            {checks.map((c) => (
              <div key={c.claim} className="edge grid gap-x-10 gap-y-2 border-x-0 border-b-0 border-border py-6 md:grid-cols-[17rem_1fr]">
                <dt className="font-display text-h3 leading-snug font-extrabold">{c.claim}</dt>
                <dd>
                  {c.finding}{" "}
                  <Out href={c.source.href}>{c.source.name}</Out>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="credit" className="rounded-md bg-lane-bus p-6 text-paint sm:p-10">
          <h2 id="credit" className="text-h2">
            I didn’t invent this
          </h2>
          <p className="mt-3 max-w-2xl text-lead">
            I saw a lovely animated reel by mossfieldnotes, who got it from Alicia Pederson’s work on courtyard blocks. They solved it with a mum, a football and a kitchen window. I added
            the heat, the rain, the kaki lima and the lifts.
          </p>
          <p className="mt-5 flex flex-wrap gap-x-8 gap-y-2 font-bold">
            <a href="https://www.instagram.com/reel/DhWHt8ERJtc/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4">
              Watch the reel<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a href="https://urbancourtyard.substack.com/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4">
              Read Courtyard Urbanist<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </section>

        <p>
          <Link href="/ideas" className={buttonVariants({ variant: "primary" })}>
            See the map of ideas
          </Link>
        </p>
      </div>
    </>
  );
}
