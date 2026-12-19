# Share media capture rigs (one-off)

Node + Playwright scripts that filmed the trailers, loops, cards, weekend reel and the Make-your-own-story demo.
They pause the city loop (`?shot=1`), step `CITY.frame(dt)` and screenshot each frame, then ffmpeg encodes. Run with
`NODE_PATH=$(npm root -g) node <script>.cjs` against a vite dev server (ports and `/tmp/cap` paths are hardcoded; edit first).
`story*.cjs` and `demo.cjs` need the story branch (`claude/project-thread-p6yiad`); `reel.cjs` needs the weekend and moments branch (`claude/project-thread-0lkg3d`).
Finished media is in the project files folder `kakilima-trailer/`.
