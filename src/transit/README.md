# Jalan Kita transit kit

Shared visuals for buses, trains, stops, stations and signage. Palette is the owner's (cobalt, red, emerald, sandstone, golden sky). No purple or magenta.
Preview: `/transit.html` (gallery) and `/city.html` (a gliding street built from the kit).

## 2D (HTML strings, no three needed)
`import { icon, lineBadge, stopMarker, routeStrip, arrivalBoard, tripChips, stationSign, wayfinding, platformSign, exitSign, stopFlag, lineStrip, crowding, createFeed, mountBoard } from './transit/index.js'`
plus `kit.css` and `signage.css`.
- `lineBadge('750'|'BRT'|'T1'|'LRT'|'MRT'|'KTM')`, `icon(name)` (see `ICON_NAMES`), `stopMarker('bus'|'rail'|'hub'|'you', {label, line, active})`.
- `createFeed({routes:[{line,to,headway,offset}]})` and `mountBoard(el, 'Stop name', feed)` give a board that ticks each second. Swap `feed.rows()` for a real API: `[{line,to,min,delayed?}]`.

## 3D (three r128, metres, y = 0 ground)
- `models.js`: `createBus`, `createTrain`, `createTrack`, `createBusStop`, `createStation`, `dispose`.
- `street.js`: `createMotorbike`, `createCyclist`, `createBusLaneStop`, `createMotoUnderpass({cutaway})`, `createBikeLane`, `createViaduct`, `createViaductStation`.
- `signs3d.js`: `createStationPylon`, `createWayfindingSign`, `createStopTotem` (`.userData.kit.update(rows)`).
- `city.js`: `createShophouseRow`, `createTower`, `createRainTree`, `createStreetLight`, `createCar`, `buildCity`.
Models merge by material (few draw calls). Clone a built group to repeat it; clones share geometry.
