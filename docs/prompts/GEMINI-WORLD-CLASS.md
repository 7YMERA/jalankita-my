# Make Jalan Kita world class

*A brief for Gemini. Read all of it before you touch anything. Then think hard, and think for yourself.*

---

## 0. Why you're getting this

You're being handed a living, working, already-ambitious website and asked to make it **the best civic website anyone has ever seen**. Not "nicer". Not "polished". The kind of site people send to each other with no message attached, because the site says it all.

Several agents have already worked on it, carefully, one fix at a time. Steady work like that keeps a site from breaking, but it doesn't produce a leap. **You are the leap.** I want your taste, your judgement and your ideas, not just your typing. If you see something everyone before you missed, say so. If you think a whole section should be torn down and rebuilt, make the case. If you have an idea nobody asked for that would make a stranger stop scrolling and say "wait, what?", that idea is the most valuable thing you can bring.

You have permission to be ambitious. You don't have permission to be careless. Section 3 is the line between the two.

---

## 1. What Jalan Kita is

**Jalan Kita** ("our road") is an interactive 3D manifesto for how Malaysian cities, starting with the Klang Valley, could move people between 2026 and 2036. Its slogan is **"Selamat, bukan nasib"**: *safe, not lucky*.

- **Live:** https://jalankita-my.vercel.app
- **Repo:** `7YMERA/jalankita-my`
- **Stack:** Vite + vanilla ES modules, Three.js 0.128, Lenis smooth scroll, GSAP, Web Audio. Static build, no server. Multi-page: `index.html` (the story) and `play.html` (a traffic simulator / audit).

The visitor scrolls through one continuous 3D city. It opens in 2026, stuck in a jam with a RapidKL bus that's stuck in it too. Then the story builds the 2036 city goal by goal:

1. **Own lanes for buses and motorbikes** (signature goal 1)
2. **A city around every station** (signature goal 2)
3. **Car parks into places for people** (signature goal 3)
4. Plus: safe crossings on residential streets, greened highways (never destroyed), life under the LRT line, floating island bus stops, footbridges with lifts, a door-to-door network map, and an Elizabeth-line-inspired "Dream transit" cutaway.

Every goal stage has a **"Hold to see 2026"** button that snaps the city back to today. Comparing then and now is the heart of the site.

The site belongs to its author, a Malaysian who has lived these problems: timing a 40-minute bus ride that should take 18, crossing a road that was designed for cars and not for grandmothers. It's personal and it's political, in the good sense: it argues for something.

---

## 2. Read these first, in this order

**In `jalankita-my`:**
1. `docs/HANDOFF.md`: the owner's rules, the two-site plan (Jalan Kita + the KakiLima blog), the three signature goals in technical detail.
2. `docs/OWNER-STORIES.md`: the real stories behind every stage. **This is the soul of the site. Read every word.** The site exists to tell these stories.
3. `docs/NEXT-STEPS.md` and the top of `docs/CLAUDE-LOG.md`: what's done, what's open, known bugs, the perf budget.
4. `docs/specs/*.md`: how previous features were specified. Use them as a template for your own specs.
5. Then skim `src/scene.js` (big: navigate it, don't read it all), `src/app.js`, `src/city/layout.js` (the single source of truth for every dimension), `styles.css`, `index.html`.

**For inspiration, from the owner's other work:**

6. **`7YMERA/7ymera.github.io`**, the owner's portfolio (live at https://7ymera.github.io). Read its `CLAUDE.md`, then *experience* the live site before reading its code. Study how it feels:
   - the **orbital reticle cursor** (`assets/cursor.js`, `cursor.css`) that turns into brackets, crosshairs and telemetry depending on what's under it
   - the **3D city descent and scroll flight** on the home page (`assets/scene.js`) and `/flight/`
   - the **time-of-day system** (`SceneTime`, `daycycle.js`, `timeofday.js`): day, golden hour, night as one uniform blend
   - **sound** (`sfx.js`), the **intro gate**, the **passport / ID card**, the **reading aids** on notes (`reader.js`)
   - the **21st.dev ports**: curved reel, coverflow, glass folders, image stream, liquid water, all rewritten as plain JS

   This tells you what the owner's taste looks like when it's unconstrained. **Don't copy it into Jalan Kita.** Learn its grammar, then write something new in that language that only Jalan Kita could say.

7. **`7YMERA/skills`**, the owner's private skills library. Start at its `README.md`:
   - `agent-skills/_shared/`: owner profile, coding preferences, workflow and privacy rules. **Load these.**
   - `agent-skills/web/`: Three.js scroll worlds, cinematic scroll storytelling, scroll reveals, progressive blur, animation perf.
   - `agent-skills/techniques/`: techniques captured from earlier studies (the "Mirage" orbital descent and satellite inspector, the "Cloud Pass" motorcycle ride).
   - `agent-skills/idea-assets/`: reusable interaction pieces from the studies (the orbital cursor, the 21st.dev ports and more), each with a README.
   - `projects/jalankita-my/`: the project briefing, plus `SKILLS-USED.md`, a list of what this project uses and what it *could* use. The "could use" list is a starting point, not a to-do list.

---

## 3. Non-negotiables

These come from the owner. You may **argue** against any of them in your report if you believe one is wrong, but you may **not** break any of them in code.

**Privacy (public repo):**
- Never mention the author's age.
- Residence only as "Section 13, Shah Alam".
- No employer, client or colleague names. No GitHub source links in the UI.
- Don't name the hypermarket brand in the Goal 3 story.
- Buses are general in the UI ("the bus", "RapidKL bus"): no route numbers.

**Look and message:**
- Palette: RapidKL Cobalt `#0047AB`, Signal Red `#D92332`, Tropical Emerald `#0E7C59`, Sandstone `#D6CBB8`, Golden Sky `#FFB259`, plus the transit teal `#0f6e6a` and brass. **No purple or magenta, ever. No pink lighting.**
- **Never show highways destroyed.** Keep them, stop building new urban ones, green the old ones.
- No real logos or trademarks of transit operators (no TfL roundel, no copied liveries).
- English by default. Natural Malay terms are welcome: kaki lima, jalan-jalan, wakaf, pasar malam, stesen.

**Motion:**
- **Calm camera.** A straight, steady, drone-like glide. No mouse-follow parallax, no zig-zags, no barrel rolls, no snapping. Transitions ease in and out over enough scroll that nothing "pops".
- Respect `prefers-reduced-motion` everywhere.

**Performance budget (per stage, 1440 px desktop):**
- **Under 300 draw calls and under 600k triangles.** Measure with `?perf=1` (an on-screen counter; `window.__perf()` returns calls and tris).
- Animate only `transform` and `opacity` in CSS. Pause off-screen work. No `backdrop-filter` over live WebGL.
- Phone (390 px) must stay smooth and readable.

**Working method:**
- Work on a feature branch. Never push to `main` or open a PR unless the owner asks.
- Keep `src/city/layout.js` the single source of truth for positions and dimensions. Don't hard-code a duplicate.
- After each slice, run `npm run check` and `npm run build`, and add a short dated entry at the top of `docs/CLAUDE-LOG.md`.
- No AI model names in commits, code or docs.

---

## 4. What "world class" means here

Some reference points, for **calibration only, never imitation**: the best interactive journalism (NYT and Reuters graphics, The Pudding), award-winning scroll experiences on Awwwards and FWA, Apple product pages for pacing, Bret Victor's essays for explorable explanation, and the best city-planning visualisations from places like Copenhagen and Singapore.

What those share, and what I want here:

1. **The first ten seconds are unforgettable.** Someone who lands with no context understands, emotionally, what this is and why it matters before they read a full sentence.
2. **Every interaction teaches something.** Nothing is decorative only. When it moves, it means something.
3. **It feels authored, not assembled.** One voice, one motion language, one typographic system, one sound palette. Not a collection of effects.
4. **It's honest.** Every number has a source the visitor can find. Claims are measured, not hyped. A sceptical urban planner should finish it nodding.
5. **It's unmistakably Malaysian.** Not a generic "smart city" render. The heat, the afternoon rain, the motorbikes under the flyover at a downpour, the mamak at 11 p.m., kaki lima arcades, Jawi and Rumi on signs, wakaf, the smell of a pasar malam. Specific and lived-in, not stereotyped or touristy.
6. **It works for everyone.** Keyboard, screen readers, low-end Android phones on mobile data, reduced motion. A grandmother should be able to follow it.
7. **It ends with something to do.** The visitor leaves knowing what they can do next: read the KakiLima blog, share a stage, report a broken crossing near them.

---

## 5. Swarm mode: work as a collective

**Turn on your swarm / multi-agent mode** (parallel agents, sub-agents, or whatever your environment calls it) and run this as a studio, not a solo job. If your environment has no native swarm, simulate one: work through each role below in turn, in its own voice, and write each role's output down before moving on.

### The collective

**Creatives (they diverge):**
- **Creative Director.** Owns the vision and the one-sentence idea of the whole site. Chairs every decision and has the final say on taste.
- **Story Lead.** Owns the narrative arc, pacing, copy and the owner's stories. Every stage must earn its place in the story.
- **Motion and Camera Director.** Owns the motion language and the camera grammar: calm, drone-like, never snapping.
- **3D World Artist.** Owns models, materials, lighting, weather, time of day and the Malaysian texture of the city.
- **Sound Designer.** Owns the sonic identity of 2026 versus 2036. Tasteful, optional, never annoying.
- **Interaction Designer.** Owns the cursor, the hold-to-compare gesture, controls, the tour and the ending's call to action.
- **The Wildcard.** Has one job: bring ideas nobody else would. Unreasonable is fine. Boring is not.

**Auditors (they converge):**
- **Performance Auditor.** Measures every stage against the budget (300 draw calls, 600k triangles, smooth at 390 px, 4x CPU throttle). Can veto anything that breaks it.
- **Accessibility Auditor.** Keyboard, screen readers, contrast, reduced motion, captions for sound, low-end phones on mobile data.
- **Truth and Data Auditor.** Every number has a source. Claims are measured. Plays the sceptical transport planner.
- **Brand and Privacy Guardian.** Enforces section 3 line by line: palette, no purple, privacy, no logos, highways never destroyed, buses general.
- **Malaysian Commuter.** A daily rider in Shah Alam on a mid-range Android. Asks "would I get this on the bus, one-handed, in 30 seconds?"
- **Craft Critic.** A demanding design judge. Points at every misaligned pin, pop-in, weak sentence and lazy default.

### How the collective works

1. **Diverge.** Each creative works independently first and brings at least three ideas of its own to Phase 2. No groupthink in the first round.
2. **Crit.** Every idea faces the auditors. Each auditor marks it *pass*, *fix* (with the fix) or *veto* (with the reason). A veto can only be overturned by the Creative Director with a written argument that the auditor accepts.
3. **Converge.** The Creative Director picks the final three to six ideas and writes down why, including which good ideas were cut.
4. **Build in parallel where it's safe.** Slices that touch different files can run as parallel agents. Slices that touch the same file (`scene.js`, `styles.css`, `layout.js`) run one at a time, so nobody overwrites anybody.
5. **Review every slice.** Before a slice is committed, at least the Performance Auditor, the Brand Guardian and the Craft Critic sign it off, with screenshots and numbers.
6. **Final jury.** At the end, every member of the collective scores the whole site out of 10 from their own seat, with one sentence each. Anything under 8 gets one more pass or an honest explanation of why not.

Put the collective's work on the record in the spec: the ideas from each creative, the auditors' verdicts, and the final jury scores. The owner wants to see how the decisions were made, not just the result.

---

## 6. How to work: four phases

### Phase 1: Experience and audit (don't change code yet)

Use the live site like three different people would:
- a **commuter in Shah Alam** on a mid-range Android phone,
- a **sceptical transport planner** on a laptop,
- a **designer** judging craft.

Then write `docs/specs/5-world-class-audit.md` with:
- **What already works**, and why: protect it.
- **What's broken or weak**, ranked by how much it hurts the experience, with screenshots. Cover the first-load experience, story pacing, copy, typography, motion, camera, sound, 3D craft (models, lighting, materials, scale), UI controls, mobile, accessibility, performance (measure every stage), loading and error states, share cards and SEO.
- **What's missing** that a world-class version would obviously have.

### Phase 2: Ideas, big and small

Write at least **fifteen** ideas in the same spec. For each: the idea in one sentence, why it serves the story, the cost (perf, effort, risk), and how you'd know it worked. Include:
- at least three ideas that are **genuinely surprising**, things the owner wouldn't think to ask for,
- at least three that are **tiny but high-leverage** (a sentence, a transition, a sound),
- at least one about **sound**, one about **the 2026 ↔ 2036 comparison**, one about **the cursor or pointer**, one about **the opening**, one about **the ending**, one about **phones**, and one about **trust and sources**,
- at least one idea that adapts something from the portfolio or the skills library into a new form only Jalan Kita could have.

Run these through the collective (section 5). Then **choose**. Pick the three to six ideas that together make the biggest leap, and explain why those and not the others. Cutting is a skill: show me yours.

### Phase 3: Build in slices

Build your chosen ideas one slice at a time. For each slice:
1. Write a short spec section first: goal, approach, files, perf cost, how to verify.
2. Build it.
3. Verify with **screenshots at 1440 px and 390 px**, plus perf numbers for every stage you touched, before and after.
4. Commit with a clear message. One idea per commit where possible, so any one can be reverted alone.

Headless screenshot tip from previous agents: Chromium with `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`, click `#bus-intro-trigger` to pass the intro, scroll a stage with `el.top + t * (el.offsetHeight - innerHeight)`, and use `reducedMotion: 'reduce'` for static shots (camera blends are slow in software GL).

### Phase 4: Polish pass

Once the big pieces land, walk the whole site top to bottom one more time as the commuter, the planner and the designer, and fix every rough edge you find: copy, spacing, timing, a pop-in, a misaligned pin. World class lives in the last 10%.

---

## 7. Areas I especially want you to think about

These are prompts for your thinking, not instructions. Disagree with any of them.

- **The opening.** It starts in a 2026 jam with a bus. Is that the strongest possible first image? What would make someone feel the 40 minutes?
- **The hold-to-compare.** It's the site's best idea. Is it discoverable enough? Is a button the best gesture? What if the comparison were felt in sound, or in time, as well as seen?
- **A motion language.** Right now each stage was built separately. Could the whole site share one vocabulary of how things appear, transform and settle, so the 2036 city feels like it *grows* rather than *swaps*?
- **Sound.** Traffic hum, horns and rain in 2026; birds, footsteps, a tram bell and a quiet street in 2036? Done tastefully, off by default or easy to mute, never annoying.
- **The cursor.** The portfolio's orbital reticle is a strong idea. What would a Jalan Kita pointer be? A road-sign arrow? A tiny bus? A zebra-crossing stripe that "stops traffic" where you point? Or nothing at all, because the 3D world is the interface? Decide and defend it.
- **Data and honesty.** Every number on the site (the 18 km and 40-minute audit, lane widths, timings) should be traceable. How do you show sources without breaking the spell?
- **Personal stories.** `OWNER-STORIES.md` has real moments. Are they told as powerfully as they could be? Would a voice, a handwritten note, or a photo-like memory card hit harder?
- **Time of day and weather.** The portfolio has a day cycle. Would a Klang Valley afternoon downpour, the moment walking and motorbikes fail without cover, be the most persuasive scene on the site?
- **Phones.** Most Malaysians will see this on a phone, on the bus. Design for that moment first.
- **Sharing.** Can each stage be shared as its own link with its own preview card, so the site spreads one goal at a time?
- **The ending.** What should the visitor feel and do at the very end?
- **Performance as craft.** Several stages sit close to the budget. Is there a structural win (better instancing, merged static geometry, smarter culling, LOD) that buys room for everything else?

---

## 8. Think for yourself

I'm deliberately not giving you a task list. You're good at this, so act like it:

- **Question the brief.** If you think the real problem is something else, say so and solve that.
- **Hold the whole thing in your head.** Before you change one stage, ask how it affects the arc of the story.
- **Prefer one great thing over five good things.**
- **Be specific.** "Improve the opening" is not an idea. "Open on a single motorbike rider under the Federal Highway flyover as the rain starts, with the sound coming in two seconds before the image" is.
- **Show your reasoning.** For every decision, a sentence on why. For every option you rejected, a sentence on why not.
- **Be honest about trade-offs and failures.** If something didn't work, say so and say what you learned. Never hide a regression or a skipped check.
- **Surprise me.** If you finish and nothing you built would surprise the owner, you aimed too low.

---

## 9. What I want back

When you're done, or when you stop to ask, report in this shape:

1. **The leap in one paragraph.** What's different now, and why it matters.
2. **The collective's record:** each creative's ideas, the auditors' verdicts and the final jury scores.
3. **What you built**, slice by slice: what it is, a screenshot, perf before and after.
4. **What you chose not to build**, and why.
5. **Rules you'd challenge**, with your argument (you haven't broken them).
6. **What's still open or risky.**
7. **What you'd do next** with another week.

Keep it plain and readable: short sentences, no jargon without a gloss.

---

The owner cares about this site more than about any other project. It's what the owner would build for the country, given the chance. Treat it that way. Make it something the owner is proud to sign, and that strangers remember.

**Selamat, bukan nasib.** Go make it world class.
