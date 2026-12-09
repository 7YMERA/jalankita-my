import * as THREE from 'three';

/**
 * Living Map Mode ground heatmaps ('none' | 'noise' | 'heat' | 'danger').
 * ONE single draw call (a subdivided ground overlay plane with custom fragment shader).
 * Reacts live to 2026 <-> 2036 transformation (`uYear`) and active proposal layers!
 * Strictly Section 5 palette: Signal Red (#D92332), Amber (#FFB259), Emerald (#0E7C59),
 * Transit Teal (#0f6e6a), Cobalt (#0047AB). ZERO purple/magenta/pink.
 */
export function createHeatmaps() {
  const geo = new THREE.PlaneGeometry(340, 520, 1, 1);
  geo.rotateX(-Math.PI / 2);

  const uniforms = {
    uMode: { value: 0 },        // 0 = none, 1 = noise, 2 = heat/shade, 3 = danger
    uYear: { value: 1.0 },      // 0 = 2026, 1 = 2036
    uOpacity: { value: 0.0 },
    uTime: { value: 0.0 },
    uBusLane: { value: 1.0 },
    uGreenHwy: { value: 1.0 },
    uShared: { value: 1.0 },
    uCrossing: { value: 1.0 },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -5,
    polygonOffsetUnits: -5,
    vertexShader: `
      varying vec3 vWorld;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uMode;
      uniform float uYear;
      uniform float uOpacity;
      uniform float uTime;
      uniform float uBusLane;
      uniform float uGreenHwy;
      uniform float uShared;
      uniform float uCrossing;
      varying vec3 vWorld;

      void main() {
        if (uMode < 0.5 || uOpacity < 0.01) discard;
        vec2 p = vWorld.xz;

        // Distance fields to key Klang Valley corridor zones
        float dBlvd = abs(p.x);                             // Main boulevard (x = 0)
        float dHwy = abs(p.x + 28.6);                       // Elevated highway (x = -28.6)
        float dStop = length(p - vec2(15.6, 40.0));         // Old Klang Rd / island stop
        float dPark = length((p - vec2(-115.0, 38.0)) * vec2(0.8, 1.0)); // Hypermarket car park -> Shared park
        float dCross = length(p - vec2(62.5, 74.0));        // Residential crossing
        float dStation = length((p - vec2(66.0, -128.0)) * vec2(0.9, 0.7)); // Station city
        float dRiver = abs(p.x + 94.0);                     // Klang River bank

        // Strict Section 5 colours (zero purple/magenta/pink)
        vec3 colRed = vec3(0.851, 0.137, 0.196);            // #D92332 Signal Red
        vec3 colAmber = vec3(1.000, 0.698, 0.349);          // #FFB259 Golden Sky
        vec3 colEmerald = vec3(0.055, 0.486, 0.349);        // #0E7C59 Tropical Emerald
        vec3 colTeal = vec3(0.059, 0.431, 0.416);           // #0f6e6a Transit Teal
        vec3 colBlue = vec3(0.000, 0.278, 0.671);           // #0047AB RapidKL Cobalt

        float severity = 0.0;
        float mask = 0.0;

        if (uMode < 1.5) {
          // 1. NOISE: roaring highway & boulevard edge in 2026 -> dampened behind green noise wall & greened piers in 2036
          float bandHwy = exp(-pow(dHwy / 26.0, 2.0));
          float bandBlvd = exp(-pow(dBlvd / 24.0, 2.0));
          mask = clamp(max(bandHwy, bandBlvd), 0.0, 1.0);
          float relief = uYear * (0.45 * uBusLane + 0.35 * uGreenHwy + 0.12);
          severity = clamp(mask * (1.0 - relief * 0.76), 0.0, 1.0);
        } else if (uMode < 2.5) {
          // 2. HEAT & SHADE: scorching asphalt & hypermarket car park in 2026 -> cool tree shade & river park in 2036
          float hotRoad = exp(-pow(dBlvd / 28.0, 2.0)) * 0.92;
          float hotPark = exp(-pow(dPark / 48.0, 2.0)) * 1.0;
          float hotStation = exp(-pow(dStation / 46.0, 2.0)) * 0.85;
          float coolRiver = exp(-pow(dRiver / 22.0, 2.0)) * 0.65;
          mask = clamp(max(max(hotRoad, hotPark), max(hotStation, coolRiver)), 0.0, 1.0);
          float shadeGain = uYear * (0.42 * uBusLane + 0.36 * uShared + 0.22 * uGreenHwy);
          severity = clamp(max(hotRoad, max(hotPark * (1.0 - uYear * uShared * 0.88), hotStation * (1.0 - uYear * 0.65))) * (1.0 - shadeGain * 0.62) - coolRiver * 0.35 * uYear, 0.0, 1.0);
        } else {
          // 3. DANGER: crash hotspots at exposed stops, motorbike weave, residential crossing in 2026 -> safe separated network in 2036
          float hStop = exp(-pow(dStop / 24.0, 2.0));
          float hCross = exp(-pow(dCross / 24.0, 2.0));
          float hWeave = exp(-pow((dBlvd - 11.5) / 10.0, 2.0)) * 0.85;
          mask = clamp(max(max(hStop, hCross), hWeave), 0.0, 1.0);
          float pulse = 0.92 + 0.08 * sin(uTime * 3.0);
          float safety = uYear * (0.55 * uBusLane + 0.35 * uCrossing + 0.10);
          severity = clamp(mask * (1.0 - safety * 0.86) * pulse, 0.0, 1.0);
        }

        // Smooth edge fade of the whole overlay rectangle
        float edgeX = 1.0 - smoothstep(130.0, 168.0, abs(p.x));
        float edgeZ = 1.0 - smoothstep(200.0, 255.0, abs(p.y + 40.0));
        float a = mask * edgeX * edgeZ * uOpacity * 0.52;
        if (a < 0.01) discard;

        // Map severity 0 (safe/cool/quiet) -> 1 (danger/hot/loud) cleanly through Emerald -> Teal/Amber -> Red
        vec3 col = severity < 0.38
          ? mix(colEmerald, colTeal, severity / 0.38)
          : (severity < 0.68
            ? mix(colAmber, colRed, (severity - 0.38) / 0.30)
            : mix(colRed, colRed * 1.15, (severity - 0.68) / 0.32));
        if (uMode > 2.5 && severity < 0.25) col = mix(colBlue, colEmerald, severity / 0.25);

        gl_FragColor = vec4(col, a);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, 0.34, -40);
  mesh.renderOrder = 4;
  mesh.visible = false;

  let targetMode = 0;
  let currentOpacity = 0;

  return {
    mesh,
    setMode(mode) {
      targetMode = mode === 'noise' ? 1 : mode === 'heat' ? 2 : mode === 'danger' ? 3 : 0;
      if (targetMode > 0) uniforms.uMode.value = targetMode;
    },
    update(dt, yearT, layers, reducedMotion) {
      const wantOp = targetMode > 0 ? 1 : 0;
      const rate = reducedMotion ? 1 : 1 - Math.exp(-6.0 * dt);
      currentOpacity += (wantOp - currentOpacity) * rate;
      uniforms.uOpacity.value = currentOpacity;
      uniforms.uYear.value = yearT;
      if (!reducedMotion) uniforms.uTime.value = (uniforms.uTime.value + dt) % 1000;
      if (layers) {
        uniforms.uBusLane.value = layers.busLane ? 1 : 0;
        uniforms.uGreenHwy.value = layers.greenHighway ? 1 : 0;
        uniforms.uShared.value = layers.sharedParks ? 1 : 0;
        uniforms.uCrossing.value = layers.safeCrossing ? 1 : 0;
      }
      mesh.visible = currentOpacity > 0.015;
    },
  };
}
