"use client";

import Film, { fit, type FilmSteps } from "./Film";

// Frames come from blender/scripts/integration/gather.py. A hypermarket car park turns into a place to hang out.
const film = { dir: "carpark", counts: { wide: 72, tall: 54 }, lazy: true, place: fit };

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
      film={film}
      steps={steps}
      dusk={0.8}
      still="/img/carpark-2036.webp"
      alt="3D model of a hypermarket car park that becomes a curved row of cafés around a garden, with a playground, futsal court, night market and outdoor cinema"
    />
  );
}
