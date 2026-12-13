# Spec 9: The New York playbook (owner: "get ideas from the New York road transformation and implement it here, go crazy")

New York City changed its streets fast and cheaply: paint and planters first, measure, then make it permanent.
Jalan Kita borrows four of those moves. Every number below is sourced; copy must keep the source and the
year, and say "New York" so nobody reads it as a Klang Valley measurement. Ideas for Klang Valley are
labelled as proposals to pilot or study, never as results.

## Facts (use exactly these, with these sources)

| Move | Fact | Source |
|---|---|---|
| Times Square / Broadway plazas, "Green Light for Midtown", 2009 | Broadway closed to cars at Times Sq and Herald Sq with paint, planters and folding chairs, overnight. Pedestrian injuries on the corridor down 35% vs 2006-08; motorist and passenger injuries down 63%. Made permanent in 2010. | NYC DOT, Green Light for Midtown Evaluation Report (2010): https://www.nyc.gov/html/dot/downloads/pdf/broadway_report_final2010_web.pdf |
| 14th Street busway, 2019 | Through car traffic banned on 14th St (local access and deliveries only). Bus travel times 22-47% faster (up to 9.7 min saved end to end); M14 ridership +24% (+30% weekends); side streets +0-2 min at peak. | NYC Mayor's Office, first busway report (Dec 2019): https://www.nyc.gov/office-of-the-mayor/news/625-19/mayor-de-blasio-releases-first-14th-street-busway-report |
| Congestion pricing, from 5 Jan 2025 | Charge to drive into Manhattan below 60th St. First year: ~27 million fewer vehicles (-11%), bus trips into the zone ~+8%, subway ~+9%, over US$550 million net for transit, air pollution in the zone -22% (Cornell study). | Governor of New York, 5 Jan 2026: https://www.governor.ny.gov/news/less-traffic-better-transit-its-first-anniversary-governor-hochul-celebrates-transformational ; MTA: https://www.mta.info/press-release/icymi-less-traffic-better-transit-its-first-anniversary-governor-hochul-celebrates |
| Vision Zero street fixes | Leading pedestrian intervals (walk signal a few seconds before cars move) associated with 13% fewer pedestrian casualties (2013-2023 City Council analysis). Daylighting corners works when hardened with planters or bollards; signs alone showed no significant benefit. | NYC Council, Vision Zero impact: https://council.nyc.gov/data/vision-zero-impact-nyc ; NYC daylighting analysis (Jan 2025): https://a860-gpp.nyc.gov/downloads/gh93h351j?locale=en |

## What it means for the Klang Valley (proposals, owner's voice)
1. **Paint first.** Pilot a car-free kaki lima plaza in paint, planters and chairs in weeks, measure it for a year, then build it in stone. Not a ten-year plan before anything changes.
2. **A busway, not just a bus lane.** On the worst stretch, cars keep local access but cannot drive through; buses and motorbikes get the road.
3. **Charge the jam, fund the bus.** Study a city-centre congestion charge whose money goes straight to more buses and safer stops. (Proposal to study, label it so.)
4. **Walk signal first, corners clear.** Leading pedestrian intervals at every school and station crossing; daylight corners with planters, not signs.

## Owner rules (non-negotiable)
- Palette: RapidKL Cobalt #0047AB, Signal Red #D92332, Tropical Emerald #0E7C59, Sandstone #D6CBB8, Golden Sky #FFB259. NO purple, magenta or pink. New York's painted plazas use tan gravel-epoxy: use Sandstone / a warm tan (#c9a46a ok), bus lanes stay cobalt (not NY red).
- Never show a bus route number. Never say highways will be destroyed. No age, employer or brand names. No emoji. English.
- Measured Klang Valley number is only 18 km / 40 min; anything else is labelled projection or illustrative.
- Big, obvious controls (>= 44 px). Animate transform/opacity only. Respect prefers-reduced-motion. Check 1300 px and 390 px.
- Commits: `git -c user.name=Claude -c user.email=noreply@anthropic.com commit`, trailer:
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` and `Claude-Session: https://claude.ai/code/session_016zwXQRrqsSm4xsLW5xMdKr`. No model names in code or commits. Do not push.
