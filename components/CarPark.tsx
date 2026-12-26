import Film, { type FilmSteps } from "./Film";

// Rendered by blender/scripts/integration/gather.py and put together by tools/film.sh. A hypermarket car park turns into a place to hang out.
const steps: FilmSteps = [
  { from: 0, to: 0.13, title: "Today: musty, hot and mostly empty", body: "You park, you shop, you leave. Nobody stays a minute longer than they have to." },
  { from: 0.13, to: 0.29, title: "The cars stack up", body: "They move into one shaded building, with food stalls along the ground floor." },
  { from: 0.29, to: 0.4, title: "The tarmac opens up", body: "A garden and a fountain take the middle. The hypermarket stays exactly as it is." },
  { from: 0.4, to: 0.57, title: "A curved row of cafés goes in", body: "Low cafés with roof terraces and shade along the whole front, and a wide path to the hypermarket doors. The shape comes from the crescent in Bukit Tunku." },
  { from: 0.57, to: 0.82, title: "And people turn up", body: "By bus as well. There’s futsal, a playground, a pasar malam and a wall to recycle at." },
  { from: 0.82, to: 2, title: "They stay after dark", body: "A film on the big screen, lights over the garden, and kopi until late." },
];

export default function CarPark() {
  return (
    <Film
      dir="carpark"
      dusk={0.8}
      steps={steps}
      still="/img/carpark-2036.webp"
      alt="3D model of a hypermarket car park that becomes a curved row of cafés around a garden, with a playground, futsal court, night market and outdoor cinema"
    />
  );
}
