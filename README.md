<h1 align="center">KakiLima</h1>

<p align="center">
  <b>Lintas dengan selamat dan tak harapkan nasib.</b><br>
  Cross safely, and don’t count on luck.
</p>

<p align="center">
  <a href="https://kakilima-my.vercel.app/"><img src="docs/gifs/ride.gif" alt="A row of grey shophouses spells KAKILIMA above a traffic jam. A bus slowly pulls a yellow line past them and the letters turn bright. The ride carries on to a home street, then a hypermarket car park that turns into a garden with cafés." width="100%"></a>
</p>

<p align="center">
  <a href="https://kakilima-my.vercel.app/"><b>Take the ride</b></a> ·
  <a href="https://kakilima-my.vercel.app/jalan-kita">Read the plan</a> ·
  <a href="https://kakilima-my.vercel.app/3d/map">Explore the 3D map</a>
</p>

> what if i were to have power to change my country in 10 years? what would i do? welcome to my manifesto, in an interactive web page of course

I’m Alif, and I’d start with the street outside your house. Getting to work takes me 60 to 90 minutes for 18 km, because the bus sits in the same jam as every car. So by 2036 I’d give buses their own lane, make every sidewalk level enough for a wheelchair, build homes around the stations, and run the trains on clean power. Nothing gets torn down.

## The ideas

### Give the bus its own lane

Don't take my word for it. [Drive my bus](https://kakilima-my.vercel.app/3d/drive): sit in the 2026 jam, pick people up, watch them tap in, then give the bus its own lane.

<a href="https://kakilima-my.vercel.app/3d/drive"><img src="docs/gifs/drive.gif" alt="A bus stops in a jammed neighbourhood street and people get on. Then it drives through town in its own blue lane, and the view moves to the driver's seat on the way into Kuala Lumpur." width="100%"></a>

### Turn the car park into a place to hang out

The hypermarket stays. The cars stack up in one building, and cafés, futsal and a cinema move in.

<a href="https://kakilima-my.vercel.app/#carpark"><img src="docs/gifs/car-park.gif" alt="A hypermarket car park filling with a curved row of cafés, a garden, courts and stalls, then lighting up at night" width="100%"></a>

### Cross the road without holding your breath

Raise the crossing, slow the cars, and a wheelchair user gets across as easily as anyone.

<a href="https://kakilima-my.vercel.app/oku-safety"><img src="docs/gifs/crossing.gif" alt="A family, a student and a wheelchair user crossing a busy road as it turns into a raised, protected crossing" width="100%"></a>

### Give every kitchen a garden to look onto

Stack the cars, bring the playground home, and wrap the flats around it.

<a href="https://kakilima-my.vercel.app/courtyard-flats"><img src="docs/gifs/courtyard.gif" alt="Parked cars beside a slab of flats are stacked away, a playground and garden move in, and lower blocks go up around it until lights come on in the evening" width="100%"></a>

### Use the shade we already built

<table>
  <tr>
    <td width="50%"><a href="https://kakilima-my.vercel.app/jalan-kita#beams"><img src="docs/gifs/beams.gif" alt="Before and after: a walkway and bike lane hung under an elevated LRT line"></a></td>
    <td width="50%"><a href="https://kakilima-my.vercel.app/jalan-kita#flats"><img src="docs/gifs/flats.gif" alt="Before and after: parking at a block of flats stacked into one building, with a park where the cars were"></a></td>
  </tr>
  <tr>
    <td>Walk and cycle under the LRT, out of the sun and rain.</td>
    <td>Stack the parking at PPRs and condos. Give the ground back.</td>
  </tr>
</table>

There’s more on the [map of ideas](https://kakilima-my.vercel.app/ideas).

## Where to go

| Page | What’s there |
|---|---|
| [Jalan Kita](https://kakilima-my.vercel.app/jalan-kita) | The plan, what it costs and who gives something up |
| [Courtyard flats](https://kakilima-my.vercel.app/courtyard-flats) | New flats around a garden every kitchen can see |
| [OKU safety](https://kakilima-my.vercel.app/oku-safety) | One trip from front door to train seat, without a single step |
| [Clean energy](https://kakilima-my.vercel.app/clean-energy) | Why I’d run the trains on nuclear, fact checked |
| [Nuclear crash course](https://kakilima-my.vercel.app/nuclear-101) | How a reactor works, with a quiz |
| [Is it worth the money?](https://kakilima-my.vercel.app/worth-it) | What the jams and crashes already cost us |
| [Explore in 3D](https://kakilima-my.vercel.app/explore) | A bus to drive, a street to build and three more |
| [Early days](https://kakilima-my.vercel.app/early-days) | How both sites looked before they became one |
| [People](https://kakilima-my.vercel.app/people) | The Malaysians who were doing this before me |

## Use the GIFs and videos

They all live in [`docs/gifs`](docs/gifs), and the names won’t change. To show one somewhere else, link to it like this:

```
https://raw.githubusercontent.com/7YMERA/kakilima-my/main/docs/gifs/ride.gif
```

| File | What it shows |
|---|---|
| `ride.gif` | The opening ride: the KakiLima letters, a home street and the car park |
| `drive.gif` | Drive my bus: a stop, the bus's own lane, and the driver's view |
| `car-park.gif` | The hypermarket car park turning into a hangout |
| `courtyard.gif` | Flats built around a garden |
| `crossing.gif` | A raised crossing |
| `beams.gif` | The walkway and bike lane under the LRT |
| `flats.gif` | Stacked parking at a PPR |

For a website, use the HD videos in [`docs/clips`](docs/clips) instead. They're smoother and smaller: `ride.mp4`, `drive.mp4`, `car-park.mp4`, `courtyard.mp4` and `crossing.mp4`, all 1280 × 720 with no sound.

## Run it yourself

```bash
npm install
npm run build:3d
npm run dev
```

Then open `localhost:3000`. Everything else is in [the developer notes](docs/DEVELOPING.md).

---

<sub>A personal project. The pictures are concepts, not real projects, and I’m not affiliated with any party, agency or transport operator. Numbers on the site link to their sources, and guesses say they’re guesses. See also [Mind the Train](https://mindthetrain-my.vercel.app) and [my main site](https://7ymera.github.io).</sub>
