import * as THREE from 'three';
import { highwayZ, highwayAngle, lrtZ, subZ, subAngle, mergeColoredParts } from './klangValley.js';

/**
 * Jalan Kita v2 — Crisp, Cute Low-Poly Instanced Malaysian Fleet (~8 draws, <12k tris!)
 *
 * Matches src/play3d.js toy-diorama charm:
 *   - Chunky RapidKL Cobalt-and-White buses (gliding smoothly in 2036, stuck in 2026 jam)
 *   - Cute colourful mini Malaysian sedans (packed jam in 2026 -> calm free-flow in 2036)
 *   - Zippy amber-jacket kapcai motorbike riders
 *   - Emerald protected-lane cyclists
 *   - Strolling Malaysian pedestrians with cobalt rain umbrellas popping open during Hujan!
 *   - Elevated 4-car LRT Kelana Jaya train + Underground Dream Transit train in the Floating Diamond cliff cutaway!
 */
export function createMalaysianFleet(world, { isPhone = false } = {}) {
  const group = new THREE.Group();
  group.name = 'malaysianLowPolyFleet';
  world.add(group);

  const actorMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.46, metalness: 0.16 });
  const subTrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.34,
    metalness: 0.22,
    emissive: new THREE.Color(0x136e69),
    emissiveIntensity: 0.42,
  });
  const carBodyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.38, metalness: 0.24 });
  const carCabMat = new THREE.MeshStandardMaterial({ color: 0x263648, roughness: 0.22, metalness: 0.35 });
  const umbrellaMat = new THREE.MeshStandardMaterial({ color: 0x0047ab, roughness: 0.62 });

  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const cyl = (rt, rb, h, seg = 7) => new THREE.CylinderGeometry(rt, rb, h, seg);
  const sph = (r, w = 7, h = 6) => new THREE.SphereGeometry(r, w, h);

  // 1. Cute chunky RapidKL-style bus (facing +X along Federal Highway!)
  const busGeo = mergeColoredParts([
    [box(8.8, 2.35, 2.35), 0, 1.48, 0, 0xf8f5ee],            // warm white shell
    [box(8.86, 0.46, 2.40), 0, 0.78, 0, 0x0047ab],           // RapidKL cobalt stripe
    [box(7.6, 0.80, 2.39), 0.1, 1.88, 0, 0x1e354d],          // wrap-around cabin windows
    [box(0.25, 0.42, 1.8), 4.35, 2.22, 0, 0xffb259],         // amber LED destination board
    [box(1.1, 0.56, 2.44), -2.5, 0.28, 0, 0x1e242c],         // rear wheels
    [box(1.1, 0.56, 2.44), 2.5, 0.28, 0, 0x1e242c],          // front wheels
  ]);

  // 2. Cute Malaysian mini sedan (tinted per instance, facing +X, grounded wheels!)
  const carBodyGeo = mergeColoredParts([
    [box(3.5, 0.68, 1.65), 0, 0.56, 0, 0xffffff],
    [box(0.65, 0.36, 1.72), -1.05, 0.18, 0, 0x222830],
    [box(0.65, 0.36, 1.72), 1.05, 0.18, 0, 0x222830],
  ]);
  const carCabGeo = box(1.85, 0.52, 1.42).translate(-0.15, 1.12, 0);

  // 3. Zippy kapcai motorbike rider (amber hi-vis jacket)
  const motoGeo = mergeColoredParts([
    [box(1.7, 0.72, 0.58), 0, 0.42, 0, 0x242c36],
    [box(0.46, 0.68, 0.46), -0.1, 1.10, 0, 0xe08618],
    [sph(0.22, 7, 6), -0.05, 1.56, 0, 0x0047ab],
  ]);

  // 4. Emerald cyclist
  const bikeGeo = mergeColoredParts([
    [box(1.45, 0.76, 0.38), 0, 0.44, 0, 0x0e7c59],
    [box(0.40, 0.62, 0.40), -0.05, 1.12, 0, 0xf3eee4],
    [sph(0.20, 7, 6), 0, 1.55, 0, 0xd92332],
  ]);

  // 5. Pedestrian + pop-open cobalt umbrella
  const pedGeo = mergeColoredParts([
    [cyl(0.20, 0.24, 1.10, 7), 0, 0.58, 0, 0x0047ab],
    [sph(0.18, 7, 6), 0, 1.32, 0, 0xc99368],
  ]);
  const umbrellaGeo = new THREE.ConeGeometry(0.62, 0.26, 8).translate(0, 1.66, 0);

  // 6. Sleek 4-car LRT Kelana Jaya coach (facing +X) + Dream Transit Teal & Brass underground express coach!
  const trainGeo = mergeColoredParts([
    [box(10.5, 2.5, 2.5), 0, 1.4, 0, 0xf5f2eb],
    [box(10.56, 0.42, 2.54), 0, 0.68, 0, 0xd92332],
    [box(10.56, 0.34, 2.54), 0, 1.08, 0, 0x0047ab],
    [box(9.2, 0.78, 2.53), 0, 1.85, 0, 0x20384e],
  ]);
  const subTrainGeo = mergeColoredParts([
    [box(9.6, 2.35, 2.35), 0, 1.32, 0, 0x0f6e6a],            // deep Transit Teal express body
    [box(9.66, 0.36, 2.40), 0, 0.76, 0, 0xc9a24a],           // architectural Brass accent band
    [box(8.4, 0.80, 2.39), 0, 1.76, 0, 0xffe29e],            // warm glowing passenger cabin windows!
  ]);

  // Allocate actor pools
  const CAR_COUNT = isPhone ? 44 : 76;
  const BUS_COUNT = 10;
  const MOTO_COUNT = isPhone ? 18 : 28;
  const BIKE_COUNT = isPhone ? 10 : 16;
  const PED_COUNT = isPhone ? 18 : 30;
  const LRT_COACHES = 4;
  const SUB_COACHES = 8; // 2 four-car underground Dream Transit trains (Eastbound + Westbound!)

  const carBodyInst = new THREE.InstancedMesh(carBodyGeo, carBodyMat, CAR_COUNT);
  const carCabInst = new THREE.InstancedMesh(carCabGeo, carCabMat, CAR_COUNT);
  const busInst = new THREE.InstancedMesh(busGeo, actorMat, BUS_COUNT);
  const motoInst = new THREE.InstancedMesh(motoGeo, actorMat, MOTO_COUNT);
  const bikeInst = new THREE.InstancedMesh(bikeGeo, actorMat, BIKE_COUNT);
  const pedInst = new THREE.InstancedMesh(pedGeo, actorMat, PED_COUNT);
  const umbInst = new THREE.InstancedMesh(umbrellaGeo, umbrellaMat, PED_COUNT);
  const trainInst = new THREE.InstancedMesh(trainGeo, actorMat, LRT_COACHES);
  const subTrainInst = new THREE.InstancedMesh(subTrainGeo, subTrainMat, SUB_COACHES);
  subTrainInst.renderOrder = 8;

  [carBodyInst, carCabInst, busInst, motoInst, bikeInst, pedInst, umbInst, trainInst, subTrainInst].forEach((im) => {
    im.frustumCulled = false;
    im.castShadow = false;
    group.add(im);
  });

  const CAR_COLORS = [0xd92332, 0xf2eee6, 0x3b526b, 0xd4a448, 0x2a6d75, 0x566270, 0x0047ab].map((h) => new THREE.Color(h));

  // Spawn cars along both directions of Federal Highway
  const cars = [];
  for (let i = 0; i < CAR_COUNT; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const laneIdx = Math.floor(i / 2) % 2; // inner lane 0, outer lane 1
    const x = -106 + ((i * 212) / CAR_COUNT) + (i % 3) * 1.4;
    cars.push({
      x,
      dir,
      laneIdx,
      keepIn2036: i % 3 === 0, // ~33% cars remain flowing smoothly in 2036
      speed: 14 + (i % 4) * 2.2,
    });
    carBodyInst.setColorAt(i, CAR_COLORS[i % CAR_COLORS.length]);
  }
  if (carBodyInst.instanceColor) carBodyInst.instanceColor.needsUpdate = true;

  // Spawn RapidKL buses (bus[0] is the hero ride-along bus!)
  const buses = [];
  for (let i = 0; i < BUS_COUNT; i++) {
    const dir = i === 0 ? 1 : (i % 2 === 0 ? 1 : -1);
    buses.push({
      x: i === 0 ? -42 : (-102 + i * 21),
      dir,
      speed: 18.5,
      onlyIn2036: i >= 3,
    });
  }

  // Spawn kapcai motorbike riders
  const motos = [];
  for (let i = 0; i < MOTO_COUNT; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    motos.push({
      x: -104 + ((i * 208) / MOTO_COUNT),
      dir,
      speed: 20 + (i % 3) * 2.0,
    });
  }

  // Spawn protected-lane cyclists (2036)
  const bikes = [];
  for (let i = 0; i < BIKE_COUNT; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    bikes.push({
      x: -98 + ((i * 196) / BIKE_COUNT),
      dir,
      speed: 7.5 + (i % 2) * 1.4,
    });
  }

  // Spawn pedestrians along kaki lima shophouses, Station City plaza & Section 13 shared park
  const peds = [];
  for (let i = 0; i < PED_COUNT; i++) {
    const zone = i % 3;
    if (zone === 0) {
      // Federal Highway kaki lima promenade
      peds.push({ zone, x: -44 + (i * 4.2) % 92, side: i % 2 ? 1 : -1, dir: i % 2 ? 1 : -1, speed: 1.5, only2036: i % 4 === 0 });
    } else if (zone === 1) {
      // Section 13 Shared Park
      const ang = (i * 0.9) % (Math.PI * 2);
      peds.push({ zone, cx: -72, cz: 42, r: 5 + (i % 5) * 2.1, ang, speed: 0.22, only2036: true });
    } else {
      // KL Sentral plaza
      const ang = (i * 1.1) % (Math.PI * 2);
      peds.push({ zone, cx: 64, cz: 18, r: 4 + (i % 4) * 2.2, ang, speed: 0.25, only2036: true });
    }
  }

  let lrtX = -46;
  let subEastX = -58;
  let subWestX = 76;
  let subDwellE = 0;
  let subDwellW = 0;
  const dummy = new THREE.Object3D();

  // Gently fade surface fleet in X-Ray mode while keeping underground Dream Transit trains 100% opaque & vivid!
  const surfaceFleetMats = [actorMat, carBodyMat, carCabMat, umbrellaMat];
  let lastFleetXray = -1;
  function setXrayFactor(xT) {
    const k = Math.max(0, Math.min(1, xT));
    if (Math.abs(k - lastFleetXray) < 0.004) return;
    lastFleetXray = k;
    const ghost = k > 0.02;
    const op = 1.0 - 0.80 * k;
    for (let i = 0; i < surfaceFleetMats.length; i++) {
      const m = surfaceFleetMats[i];
      if (m.transparent !== ghost) { m.transparent = ghost; m.needsUpdate = true; }
      m.opacity = op;
      m.depthWrite = !ghost;
    }
    subTrainMat.emissiveIntensity = 0.42 + k * 0.55;
  }

  function update(dt, { yearT = 1, busLaneOn = true, motoLaneOn = true, dreamTransitOn = true, rainFactor = 0, reducedMotion = false } = {}) {
    const move = reducedMotion ? 0 : dt;
    const busExpress = busLaneOn ? yearT : 0;
    const motoSafe = motoLaneOn ? yearT : 0;
    const carFlowSpeed = 0.14 + 0.86 * yearT; // crawls in 2026 jam -> flows smoothly in 2036

    // 1. Cars
    for (let i = 0; i < cars.length; i++) {
      const c = cars[i];
      c.x += c.dir * c.speed * carFlowSpeed * move;
      if (c.x > 110) c.x = -110;
      if (c.x < -110) c.x = 110;

      const vis = c.keepIn2036 ? 1 : Math.max(0, 1 - yearT * 1.35);
      const laneOff = (c.dir > 0 ? 1 : -1) * (c.laneIdx === 0 ? 2.1 : 5.0);
      const z = highwayZ(c.x) + laneOff;
      const ang = highwayAngle(c.x) + (c.dir < 0 ? Math.PI : 0);
      dummy.position.set(c.x, 0.24, z);
      dummy.rotation.set(0, ang, 0);
      dummy.scale.setScalar(vis > 0.05 ? vis : 0.0001);
      dummy.updateMatrix();
      carBodyInst.setMatrixAt(i, dummy.matrix);
      carCabInst.setMatrixAt(i, dummy.matrix);
    }
    carBodyInst.instanceMatrix.needsUpdate = true;
    carCabInst.instanceMatrix.needsUpdate = true;

    // 2. RapidKL Buses (crawl at 0.16x in 2026 jam; glide at full speed in 2036 cobalt lane!)
    const busSpeedMult = 0.16 + 0.84 * busExpress;
    for (let i = 0; i < buses.length; i++) {
      const b = buses[i];
      b.x += b.dir * b.speed * busSpeedMult * move;
      if (b.x > 108) b.x = -108;
      if (b.x < -108) b.x = 108;

      const vis = b.onlyIn2036 ? Math.max(0, Math.min(1, busExpress * 1.4)) : 1;
      const zOff = (b.dir > 0 ? 1 : -1) * (busExpress > 0.3 ? 7.6 : 5.0);
      const z = highwayZ(b.x) + zOff;
      const ang = highwayAngle(b.x) + (b.dir < 0 ? Math.PI : 0);
      dummy.position.set(b.x, 0.24, z);
      dummy.rotation.set(0, ang, 0);
      dummy.scale.setScalar(vis > 0.04 ? vis : 0.0001);
      dummy.updateMatrix();
      busInst.setMatrixAt(i, dummy.matrix);
    }
    busInst.instanceMatrix.needsUpdate = true;

    // 3. Kapcai Motorbike Riders
    for (let i = 0; i < motos.length; i++) {
      const m = motos[i];
      const sp = m.speed * (0.42 + 0.58 * motoSafe);
      m.x += m.dir * sp * move;
      if (m.x > 108) m.x = -108;
      if (m.x < -108) m.x = 108;
      // In 2026 riders squeeze between cars; in 2036 they cruise safely in their own 3.3m amber lane
      const zOff = (m.dir > 0 ? 1 : -1) * (motoSafe > 0.35 ? 10.6 : 3.4);
      const z = highwayZ(m.x) + zOff;
      const ang = highwayAngle(m.x) + (m.dir < 0 ? Math.PI : 0);
      dummy.position.set(m.x, 0.24, z);
      dummy.rotation.set(0, ang, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      motoInst.setMatrixAt(i, dummy.matrix);
    }
    motoInst.instanceMatrix.needsUpdate = true;

    // 4. Protected Bike Track Cyclists (emerge with 2036)
    const bikeVis = Math.max(0, Math.min(1, (yearT - 0.15) * 1.4));
    for (let i = 0; i < bikes.length; i++) {
      const b = bikes[i];
      b.x += b.dir * b.speed * move;
      if (b.x > 104) b.x = -104;
      if (b.x < -104) b.x = 104;
      const zOff = (b.dir > 0 ? 1 : -1) * 13.0;
      const z = highwayZ(b.x) + zOff;
      const ang = highwayAngle(b.x) + (b.dir < 0 ? Math.PI : 0);
      dummy.position.set(b.x, 0.24, z);
      dummy.rotation.set(0, ang, 0);
      dummy.scale.setScalar(bikeVis > 0.04 ? bikeVis : 0.0001);
      dummy.updateMatrix();
      bikeInst.setMatrixAt(i, dummy.matrix);
    }
    bikeInst.instanceMatrix.needsUpdate = true;

    // 5. Pedestrians + Pop-open umbrellas during 4:30 p.m. Hujan rain!
    const showUmb = rainFactor > 0.15;
    umbInst.visible = showUmb;
    for (let i = 0; i < peds.length; i++) {
      const p = peds[i];
      const vis = p.only2036 ? Math.max(0, Math.min(1, (yearT - 0.2) * 1.5)) : 1;
      let px, pz, ry;
      if (p.zone === 0) {
        p.x += p.dir * p.speed * move;
        if (p.x > 52) p.dir = -1;
        if (p.x < -46) p.dir = 1;
        px = p.x;
        pz = highwayZ(p.x) + p.side * 15.2;
        ry = highwayAngle(p.x) + (p.dir < 0 ? Math.PI : 0);
      } else {
        p.ang += p.speed * move;
        px = p.cx + Math.cos(p.ang) * p.r;
        pz = p.cz + Math.sin(p.ang) * p.r;
        ry = -p.ang;
      }
      dummy.position.set(px, 0.24, pz);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.setScalar(vis > 0.04 ? vis : 0.0001);
      dummy.updateMatrix();
      pedInst.setMatrixAt(i, dummy.matrix);
      if (showUmb) umbInst.setMatrixAt(i, dummy.matrix);
    }
    pedInst.instanceMatrix.needsUpdate = true;
    if (showUmb) umbInst.instanceMatrix.needsUpdate = true;

    // 6. Elevated LRT Kelana Jaya 4-car train
    lrtX += 24 * move;
    if (lrtX > 96) lrtX = -52;
    for (let c = 0; c < 4; c++) {
      const cx = lrtX - c * 11.2;
      const inRange = cx > -54 && cx < 95;
      const cz = lrtZ(cx);
      const ang = Math.atan2(-(lrtZ(cx + 1) - lrtZ(cx - 1)), 2);
      dummy.position.set(cx, 7.65, cz);
      dummy.rotation.set(0, ang, 0);
      dummy.scale.setScalar(inRange ? 1 : 0.0001);
      dummy.updateMatrix();
      trainInst.setMatrixAt(c, dummy.matrix);
    }
    trainInst.instanceMatrix.needsUpdate = true;

    // 7. Full Subterranean Dream Transit Express Trains (Eastbound + Westbound, pausing briefly at Subang/PJ -22 & KL Sentral +60!)
    const subOn = dreamTransitOn && yearT > 0.15;
    if (subOn && move > 0) {
      if (subDwellE > 0) {
        subDwellE -= move;
      } else {
        const prevE = subEastX;
        subEastX += 22 * move;
        if ((prevE < -22 && subEastX >= -22) || (prevE < 60 && subEastX >= 60)) subDwellE = 1.25;
        if (subEastX > 108) subEastX = -76;
      }
      if (subDwellW > 0) {
        subDwellW -= move;
      } else {
        const prevW = subWestX;
        subWestX -= 22 * move;
        if ((prevW > 60 && subWestX <= 60) || (prevW > -22 && subWestX <= -22)) subDwellW = 1.25;
        if (subWestX < -88) subWestX = 96;
      }
    }
    for (let c = 0; c < 4; c++) {
      // Eastbound train (south track -2.4m normal)
      const ex = subEastX - c * 10.2;
      const eVis = subOn && ex > -76 && ex < 92;
      const eAng = subAngle(ex);
      const eNx = Math.sin(eAng), eNz = Math.cos(eAng);
      dummy.position.set(ex - eNx * 2.4, -9.95, subZ(ex) - eNz * 2.4);
      dummy.rotation.set(0, eAng, 0);
      dummy.scale.setScalar(eVis ? 0.92 : 0.0001);
      dummy.updateMatrix();
      subTrainInst.setMatrixAt(c, dummy.matrix);

      // Westbound train (north track +2.4m normal)
      const wx = subWestX + c * 10.2;
      const wVis = subOn && wx > -76 && wx < 92;
      const wAng = subAngle(wx);
      const wNx = Math.sin(wAng), wNz = Math.cos(wAng);
      dummy.position.set(wx + wNx * 2.4, -9.95, subZ(wx) + wNz * 2.4);
      dummy.rotation.set(0, wAng + Math.PI, 0);
      dummy.scale.setScalar(wVis ? 0.92 : 0.0001);
      dummy.updateMatrix();
      subTrainInst.setMatrixAt(4 + c, dummy.matrix);
    }
    subTrainInst.instanceMatrix.needsUpdate = true;
  }

  /** Live position & heading of hero RapidKL bus[0] for crisp, unobstructed front-seat Ride-Along Bus POV! */
  function getHeroBusPose(outPos, outLook) {
    const b = buses[0];
    const bx = b.x;
    const bz = highwayZ(bx) + 6.6;
    const aheadX = bx + 34;
    const aheadZ = highwayZ(aheadX) + 6.8;
    outPos.set(bx + 3.6, 2.75, bz);
    outLook.set(aheadX, 2.0, aheadZ);
  }

  update(0, { yearT: 1, reducedMotion: true });

  return {
    group,
    update,
    setXrayFactor,
    getHeroBusPose,
  };
}
