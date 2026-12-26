import Link from "next/link";
import { cn } from "@/lib/cn";

// Every idea on the site as a transit map. Each line is a theme and they all meet at the station.
type Stop = { text: string; href: string; x: number; y: number; at?: "above" | "below" | "left" };
type Line = { id: string; name: string; bg: string; stroke: string; path: string; stops: Stop[] };

const lines: Line[] = [
  {
    id: "walk", name: "On foot and on wheels", bg: "bg-lane-bike", stroke: "var(--lane-bike)", path: "M70 330H600",
    stops: [
      { text: "Real sidewalks", href: "/oku-safety#sidewalk", x: 110, y: 330, at: "above" },
      { text: "Raised crossings", href: "/oku-safety#crossing", x: 195, y: 330, at: "below" },
      { text: "Covered walks", href: "/oku-safety#singapore", x: 280, y: 330, at: "above" },
      { text: "Under the LRT", href: "/jalan-kita#beams", x: 365, y: 330, at: "below" },
      { text: "No-step entrance", href: "/oku-safety#door", x: 455, y: 330, at: "above" },
    ],
  },
  {
    id: "bus", name: "Bus and motorbike", bg: "bg-lane-bus", stroke: "var(--lane-bus)", path: "M140 110H500L600 210V330",
    stops: [
      { text: "Own lanes", href: "/jalan-kita#goal-1", x: 180, y: 110, at: "above" },
      { text: "More buses", href: "/ideas#buses", x: 325, y: 110, at: "above" },
      { text: "Stops with a roof", href: "/jalan-kita#fixes", x: 480, y: 110, at: "above" },
    ],
  },
  {
    id: "rail", name: "Rail", bg: "bg-signal", stroke: "var(--signal)", path: "M600 330H1130",
    stops: [
      { text: "Level boarding", href: "/oku-safety#platform", x: 700, y: 330, at: "above" },
      { text: "Trains between states", href: "/ideas#rail", x: 795, y: 330, at: "below" },
      { text: "Trains built here", href: "/ideas#trains", x: 890, y: 330, at: "above" },
      { text: "Rail with highways", href: "/ideas#highways", x: 985, y: 330, at: "below" },
      { text: "Run on nuclear", href: "/clean-energy", x: 1080, y: 330, at: "above" },
    ],
  },
  {
    id: "places", name: "Places", bg: "bg-lane-moto", stroke: "var(--lane-moto)", path: "M70 550H400L600 330",
    stops: [
      { text: "Café street", href: "/#carpark", x: 105, y: 550, at: "below" },
      { text: "Recycling points", href: "/ideas#recycling", x: 190, y: 550, at: "above" },
      { text: "Under highways", href: "/jalan-kita#under", x: 225, y: 550, at: "below" },
      { text: "Stacked parking", href: "/jalan-kita#flats", x: 325, y: 550, at: "above" },
      { text: "Homes by the station", href: "/jalan-kita#goal-2", x: 395, y: 550, at: "below" },
      { text: "Shop lots", href: "/jalan-kita#shops", x: 445, y: 500, at: "left" },
      { text: "Courtyard flats", href: "/courtyard-flats", x: 520, y: 418, at: "left" },
    ],
  },
  {
    id: "habits", name: "Calmer streets", bg: "bg-muted", stroke: "var(--muted)", path: "M600 330L820 550H1110",
    stops: [
      { text: "Slow streets", href: "/#slow", x: 840, y: 550, at: "below" },
      { text: "Cars wait", href: "/#sidewalk", x: 975, y: 550, at: "below" },
      { text: "Better drivers", href: "/#teach", x: 1100, y: 550, at: "below" },
    ],
  },
];

export default function IdeasMap() {
  return (
    <>
      {/* Wide screens get the map, small ones and large text get the same links as strip maps. */}
      <div className="max-lg:hidden">
        <svg viewBox="40 60 1130 540" className="w-full" role="group" aria-label="Map of ideas">
          {lines.map((l) => (
            <path key={l.id} d={l.path} fill="none" stroke={l.stroke} strokeWidth="13" strokeLinejoin="round" strokeLinecap="round" />
          ))}
          {lines.map((l) => (
            <g key={l.id}>
              {l.stops.map((s) => (
                <Link key={s.text} href={s.href} className="map-stop" aria-label={s.text}>
                  <rect x={s.at === "left" ? s.x - 155 : s.x - 78} y={s.at === "above" ? s.y - 46 : s.at === "left" ? s.y - 31 : s.y - 16} width={s.at === "left" ? 171 : 156} height="62" fill="transparent" />
                  <circle cx={s.x} cy={s.y} r="10" fill="var(--bg)" stroke="var(--text)" strokeWidth="4.5" />
                  <text x={s.at === "left" ? s.x - 21 : s.x} y={s.at === "above" ? s.y - 25 : s.at === "left" ? s.y + 6 : s.y + 37} textAnchor={s.at === "left" ? "end" : "middle"}>
                    {s.text}
                  </text>
                </Link>
              ))}
            </g>
          ))}
          <Link href="/jalan-kita#goal-2" className="map-stop map-hub" aria-label="One station">
            <circle cx="600" cy="330" r="21" fill="var(--bg)" stroke="var(--text)" strokeWidth="6" />
            <text x="600" y="432" textAnchor="middle">One station</text>
          </Link>
          <text x="140" y="146" className="map-line">Bus and motorbike</text>
          <text x="1130" y="368" textAnchor="end" className="map-line">Rail</text>
          <text x="70" y="526" className="map-line">Places</text>
          <text x="1110" y="526" textAnchor="end" className="map-line">Calmer streets</text>
          <text x="70" y="368" className="map-line">On foot</text>
        </svg>
      </div>
      <div className="grid gap-8 sm:grid-cols-2 lg:hidden">
        {lines.map((l) => (
          <section key={l.id} aria-label={l.name}>
            <h3 className="text-h3">{l.name}</h3>
            <ul className="relative mt-2">
              <span aria-hidden="true" className={cn("absolute top-5 bottom-5 left-2 w-2 rounded-full", l.bg)} />
              {l.stops.map((s) => (
                <li key={s.text}>
                  <Link href={s.href} className="relative flex min-h-11 items-center gap-4 font-bold text-brand underline decoration-1 underline-offset-4 hover:decoration-[3px]">
                    <span aria-hidden="true" className="size-6 shrink-0 rounded-full border-4 border-solid border-text bg-bg" />
                    {s.text}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
