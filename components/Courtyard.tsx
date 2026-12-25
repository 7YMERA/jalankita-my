"use client";

import Film, { fit, type FilmSteps } from "./Film";

// Frames come from blender/scripts/integration/courtyard.py. The yellow window is the kitchen, the yellow ring is the kid.
const film = { dir: "courtyard", counts: { wide: 66, tall: 48 }, lazy: true, place: fit };

const steps: FilmSteps = [
  { from: 0, to: 0.1, title: "You’re cooking. Your kid wants to play.", body: "The yellow window is your kitchen. The playground is past the parked cars and across the road." },
  { from: 0.1, to: 0.23, title: "First, stack the cars", body: "Same cars, one building, a garden on its roof. Now there’s land right outside your door." },
  { from: 0.23, to: 0.37, title: "Bring the playground home", body: "No road to cross. But the garden is still open to the street, so anyone can wander through, and a ball can roll out." },
  { from: 0.37, to: 0.51, title: "Wrap the homes around it", body: "Lower blocks go up on the other three sides. More families, and now they all look onto the same garden." },
  { from: 0.51, to: 0.66, title: "Leave gaps for the wind", body: "This is Malaysia, not Europe. Open corners let the breeze in, and each home is one flat deep, with windows on both sides." },
  { from: 0.66, to: 0.75, title: "Give the street a kaki lima", body: "Shops at the bottom, homes on top, and a covered walk along the front. We’ve known how to do this for over a hundred years." },
  { from: 0.75, to: 0.86, title: "Put a lift at every entrance", body: "Nobody gets to the garden by stairs alone. That’s wheelchairs, prams, and your grandmother with the groceries." },
  { from: 0.86, to: 2, title: "Dinner’s ready. Call them in.", body: "You can see them from the kitchen. So can everyone else’s mum." },
];

export default function Courtyard() {
  return (
    <Film
      film={film}
      steps={steps}
      dusk={0.86}
      still="/img/courtyard.webp"
      alt="3D model of a plain block of flats behind a gravel car park. The cars get stacked, a playground and garden move in, and lower blocks with a kaki lima and lifts go up around it"
    />
  );
}
