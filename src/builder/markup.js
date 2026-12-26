// Builder markup, injected into the mount container. Generated from the standalone page.
export const BUILDER_HTML = `
  <canvas class="builder-canvas" aria-hidden="true"></canvas>
  <div class="studio-fallback" id="studio-fallback" role="alert" hidden>
    <div>
      <h2>3D Street View Unavailable</h2>
      <p>Your browser could not start WebGL. You can still adjust all 36.0 m street controls and inspect the live corridor metrics below.</p>
    </div>
  </div>

  <div class="studio-shell">
    <!-- Top-Centre Header & 3 Malaysian Presets -->
    <section class="studio-card studio-hero" aria-labelledby="studio-title">
      <div class="studio-hero__top">
        <span class="eyebrow">36.0 m Klang Valley Right-of-Way</span>
        <h1 class="studio-title" id="studio-title">Build your <mark class="hl">Malaysian street</mark></h1>
      </div>
      <p class="studio-sub">Every metre is a real choice. Reallocate 36 metres between cars, buses, motorbikes, bikes and shaded <em>kaki lima</em>, then test it in a 4:30 p.m. downpour.</p>
      <div class="studio-presets" role="group" aria-label="Malaysian street presets">
        <button type="button" class="preset-pill" data-preset="federal" aria-pressed="false">2026 Federal Highway</button>
        <button type="button" class="preset-pill preset-pill--warn" data-preset="widen" aria-pressed="false">Add One More Car Lane</button>
        <button type="button" class="preset-pill preset-pill--good" data-preset="charter" aria-pressed="true">2036 Jalan Kita Charter</button>
      </div>
      <div class="score-pill" id="score-pill" role="status" aria-live="polite">
        <span class="score-pill__label">Street score</span>
        <strong class="score-pill__val" id="score-pill-val">0</strong>
        <span class="score-pill__tier" id="score-pill-tier">Charter grade</span>
        <span class="score-pill__best" id="score-pill-best" hidden>Best <b>0</b></span>
      </div>
    </section>

    <!-- Left Panel: Live 36m Street Allocation Controls -->
    <aside class="studio-card studio-controls" aria-label="36-metre street controls">
      <p class="studio-hdr"><span>Design the 36.0 m corridor</span><b id="row-total-readout">36.0 / 36.0 m</b></p>
      <div class="panel-tabs" role="tablist" aria-label="Studio sections" data-tabgroup="left">
        <button type="button" role="tab" class="panel-tab" data-pane="design" aria-selected="true">Design</button>
        <button type="button" role="tab" class="panel-tab" data-pane="missions" aria-selected="false">Missions <i class="tab-badge" id="badge-missions"></i></button>
        <button type="button" role="tab" class="panel-tab" data-pane="saved" aria-selected="false">Saved</button>
      </div>
      <div class="pane" data-pane="design" data-group="left">
      <div class="history-bar" role="group" aria-label="Edit history">
        <button type="button" class="history-btn" id="btn-undo" disabled>&#8630; Undo</button>
        <button type="button" class="history-btn" id="btn-redo" disabled>Redo &#8631;</button>
        <button type="button" class="history-btn" id="btn-reset">Start over</button>
      </div>

      <div class="row-budget">
        <div class="row-budget__meta">
          <span>Cross-section budget</span>
          <strong id="row-budget-status" class="is-ok">Exact 36.0 m fit</strong>
        </div>
        <div class="row-budget__bar" id="row-budget-bar" aria-hidden="true"></div>
        <p class="row-budget__note" id="row-budget-note">Both directions + median (0.4 m). Adding transit auto-trades excess car lanes to stay inside 36.0 m.</p>
      </div>

      <div class="ctrl-group">
        <div class="ctrl-row">
          <label for="ctrl-cars">Car lanes each way</label>
          <output id="out-cars" for="ctrl-cars">2 + 2 lanes (12.8 m)</output>
        </div>
        <input class="studio-range" id="ctrl-cars" type="range" min="1" max="4" step="1" value="2">
      </div>

      <div class="lane-toggles" role="group" aria-label="Dedicated transit and safety layers">
        <button type="button" class="lane-toggle" id="tog-bus" data-key="bus" aria-pressed="true" style="--sw: #0047ab;">
          <span class="lane-toggle__swatch" aria-hidden="true"></span>
          <span class="lane-toggle__text">
            <span class="lane-toggle__title">Dedicated RapidKL Bus Lane</span>
            <span class="lane-toggle__sub">3.5 m/side · cobalt paint + sheltered island stop</span>
          </span>
          <span class="lane-toggle__state">On</span>
        </button>

        <button type="button" class="lane-toggle" id="tog-moto" data-key="moto" aria-pressed="true" style="--sw: #d98218;">
          <span class="lane-toggle__swatch" aria-hidden="true"></span>
          <span class="lane-toggle__text">
            <span class="lane-toggle__title">Dedicated Motorbike Lane</span>
            <span class="lane-toggle__sub">3.3 m/side · barrier-separated, 50 km/h cap</span>
          </span>
          <span class="lane-toggle__state">On</span>
        </button>

        <button type="button" class="lane-toggle" id="tog-bike" data-key="bike" aria-pressed="true" style="--sw: #0e7c59;">
          <span class="lane-toggle__swatch" aria-hidden="true"></span>
          <span class="lane-toggle__text">
            <span class="lane-toggle__title">Protected Bike Track</span>
            <span class="lane-toggle__sub">3.0 m total (1.5 m/side) · emerald kerb-protected</span>
          </span>
          <span class="lane-toggle__state">On</span>
        </button>

        <button type="button" class="lane-toggle" id="tog-wall" data-key="wall" aria-pressed="true" style="--sw: #1c6b48;">
          <span class="lane-toggle__swatch" aria-hidden="true"></span>
          <span class="lane-toggle__text">
            <span class="lane-toggle__title">1.2 m Green Noise Wall</span>
            <span class="lane-toggle__sub">0.8 m/side · solid planted acoustic barrier</span>
          </span>
          <span class="lane-toggle__state">On</span>
        </button>
      </div>

      <div class="ctrl-group">
        <div class="ctrl-row">
          <label for="ctrl-walk">Shaded kaki lima + trees</label>
          <output id="out-walk" for="ctrl-walk">2.30 m/side</output>
        </div>
        <input class="studio-range" id="ctrl-walk" type="range" min="1.5" max="6.0" step="0.1" value="2.3">
      </div>

      <button type="button" class="rain-btn" id="tog-rain" aria-pressed="false">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"/>
          <line x1="8" y1="19" x2="7" y2="22"/><line x1="12" y1="19" x2="11" y2="22"/><line x1="16" y1="19" x2="15" y2="22"/>
        </svg>
        <span id="rain-btn-label">Test 4:30 p.m. Hujan (Rain)</span>
      </button>

      <div class="el-section" aria-label="Street elements">
        <p class="studio-hdr studio-hdr--sub"><span>Place street elements</span></p>
        <div class="el-seg-row">
          <div class="ctrl-row"><span class="ctrl-label">Island bus stops</span><output id="el-stops-note">Needs a bus lane</output></div>
          <div class="seg" role="group" aria-label="Island bus stops" data-el="stops">
            <button type="button" data-v="0">None</button><button type="button" data-v="1">One each side</button><button type="button" data-v="2">Two each side</button>
          </div>
        </div>
        <div class="el-seg-row">
          <div class="ctrl-row"><span class="ctrl-label">Raised zebra crossings</span><output id="el-zebra-note"></output></div>
          <div class="seg" role="group" aria-label="Raised zebra crossings" data-el="zebra">
            <button type="button" data-v="0">None</button><button type="button" data-v="1">1</button><button type="button" data-v="2">2</button><button type="button" data-v="3">3</button>
          </div>
        </div>
        <div class="lane-toggles" role="group" aria-label="Structures">
          <button type="button" class="lane-toggle" id="tog-tunnel" data-key="tunnel" aria-pressed="false" style="--sw: #b9680e;">
            <span class="lane-toggle__swatch" aria-hidden="true"></span>
            <span class="lane-toggle__text"><span class="lane-toggle__title">Motorbike tunnel</span><span class="lane-toggle__sub" id="sub-tunnel">Under the cross street. Needs a motorbike lane.</span></span>
            <span class="lane-toggle__state">Off</span>
          </button>
          <button type="button" class="lane-toggle" id="tog-bridge" data-key="bridge" aria-pressed="false" style="--sw: #0f6e6a;">
            <span class="lane-toggle__swatch" aria-hidden="true"></span>
            <span class="lane-toggle__text"><span class="lane-toggle__title">Footbridge with lifts</span><span class="lane-toggle__sub">Low, covered, step-free for prams and wheelchairs.</span></span>
            <span class="lane-toggle__state">Off</span>
          </button>
          <button type="button" class="lane-toggle" id="tog-lrt" data-key="lrt" aria-pressed="false" style="--sw: #0b4f9c;">
            <span class="lane-toggle__swatch" aria-hidden="true"></span>
            <span class="lane-toggle__text"><span class="lane-toggle__title">Elevated LRT and station</span><span class="lane-toggle__sub">A viaduct over the street, trains every few minutes.</span></span>
            <span class="lane-toggle__state">Off</span>
          </button>
          <button type="button" class="lane-toggle" id="tog-bikepark" data-key="bikepark" aria-pressed="false" style="--sw: #0e7c59;">
            <span class="lane-toggle__swatch" aria-hidden="true"></span>
            <span class="lane-toggle__text"><span class="lane-toggle__title">Bike &amp; Ride hub</span><span class="lane-toggle__sub" id="sub-bikepark">Covered bike parking at the stop. Needs a bike track.</span></span>
            <span class="lane-toggle__state">Off</span>
          </button>
        </div>
      </div>

      <div class="lane-toggles" role="group" aria-label="Weather">
        <button type="button" class="lane-toggle" id="tog-haze" data-key="haze" aria-pressed="false" style="--sw: #b8ae96;">
          <span class="lane-toggle__swatch" aria-hidden="true"></span>
          <span class="lane-toggle__text"><span class="lane-toggle__title">Jerebu (haze)</span><span class="lane-toggle__sub">A hazy, dusty-gold day. Tests how the street feels.</span></span>
          <span class="lane-toggle__state">Off</span>
        </button>
      </div>

      <div class="ctrl-group">
        <div class="ctrl-row"><span class="ctrl-label">Street gallery</span><output>Famous KL streets</output></div>
        <div class="tod-row gallery-row" id="gallery-row" role="group" aria-label="Street gallery">
          <button type="button" class="tod-pill gal-pill" data-gal="petaling">Jalan Petaling</button>
          <button type="button" class="tod-pill gal-pill" data-gal="bangsar">Bangsar</button>
          <button type="button" class="tod-pill gal-pill" data-gal="brickfields">Brickfields</button>
        </div>
        <p class="ctrl-note" id="gal-note"></p>
      </div>

      <div class="ctrl-group">
        <div class="ctrl-row"><span class="ctrl-label">Festive season</span></div>
        <div class="tod-row" id="fest-row" role="group" aria-label="Festive season">
          <button type="button" class="tod-pill fest-pill" data-fest="none" aria-pressed="true">Everyday</button>
          <button type="button" class="tod-pill fest-pill" data-fest="raya" aria-pressed="false">Hari Raya</button>
          <button type="button" class="tod-pill fest-pill" data-fest="cny" aria-pressed="false">CNY</button>
          <button type="button" class="tod-pill fest-pill" data-fest="deepavali" aria-pressed="false">Deepavali</button>
        </div>
      </div>

      <div class="ctrl-group">
        <div class="ctrl-row"><span class="ctrl-label">Time of day</span><output id="out-tod">Midday</output></div>
        <div class="tod-row" id="tod-row" role="group" aria-label="Time of day">
          <button type="button" class="tod-pill" data-tod="morning" aria-pressed="false">Morning rush</button>
          <button type="button" class="tod-pill" data-tod="noon" aria-pressed="true">Midday</button>
          <button type="button" class="tod-pill" data-tod="golden" aria-pressed="false">Golden hour</button>
          <button type="button" class="tod-pill" data-tod="night" aria-pressed="false">Night</button>
        </div>
      </div>
      </div>

      <div class="pane" data-pane="missions" data-group="left" hidden>
        <p class="pane-note">Real problems from Malaysian streets. Each mission loads a starting street and sets requirements. Meet them all to earn stars.</p>
        <div class="mission-active" id="mission-active" hidden></div>
        <ul class="mission-list" id="mission-list"></ul>
      </div>

      <div class="pane" data-pane="saved" data-group="left" hidden>
        <p class="pane-note">Save up to six of your designs on this device and compare them with the street you are building now.</p>
        <button type="button" class="studio-btn" id="btn-save-design">Save this street</button>
        <ul class="saved-list" id="saved-list"></ul>
      </div>
    </aside>

    <!-- Right Panel: Honest Live Civic Metrics + Share Blueprint -->
    <aside class="studio-card studio-metrics" aria-label="Live street performance metrics">
      <p class="studio-hdr"><span>Live street outcome</span><b>Illustrative model</b></p>

      <div class="panel-tabs" role="tablist" aria-label="Outcome sections" data-tabgroup="right">
        <button type="button" role="tab" class="panel-tab" data-pane="outcome" aria-selected="true">Outcome</button>
        <button type="button" role="tab" class="panel-tab" data-pane="people" aria-selected="false">Who it's for</button>
        <button type="button" role="tab" class="panel-tab" data-pane="cost" aria-selected="false">Cost</button>
      </div>
      <div class="pane" data-pane="outcome" data-group="right">
      <section class="score-card" aria-label="Street score and goals">
        <div class="score-ring" aria-hidden="true">
          <svg viewBox="0 0 100 100"><circle class="score-ring__bg" cx="50" cy="50" r="42"/><circle class="score-ring__fg" id="score-ring-fg" cx="50" cy="50" r="42" pathLength="100"/></svg>
          <b id="score-ring-val">0</b>
        </div>
        <div class="score-card__text">
          <span class="score-card__eyebrow">Street score</span>
          <strong id="score-tier">Charter grade</strong>
          <span id="score-vs" class="score-card__vs"></span>
        </div>
        <ul class="goal-list" id="goal-list" aria-label="Street goals"></ul>
        <p class="score-card__unlock" id="score-unlock" hidden></p>
      </section>

      <div aria-live="polite" aria-atomic="true">
        <div class="kpi-hero">
          <span class="kpi-hero__label">People moved / hour (both directions)</span>
          <strong class="kpi-hero__val" id="m-pph">23,600</strong>
          <div class="kpi-bar" id="m-pph-bar" aria-hidden="true"></div>
          <div class="kpi-hero__split" id="m-pph-split"></div>
        </div>

        <div class="kpi-grid" style="margin-top: 10px;">
          <div class="kpi-box" id="box-bus">
            <span class="kpi-box__label">18 km bus time</span>
            <strong class="kpi-box__val" id="m-bus">22 min*</strong>
            <span class="kpi-box__sub" id="m-bus-sub">Dedicated cobalt lane</span>
          </div>
          <div class="kpi-box" id="box-noise">
            <span class="kpi-box__label">Street-edge noise</span>
            <strong class="kpi-box__val" id="m-noise">~61 dB*</strong>
            <span class="kpi-box__sub" id="m-noise-sub">Behind 1.2 m barrier</span>
          </div>
          <div class="kpi-box" id="box-shade">
            <span class="kpi-box__label">Shade &amp; rain</span>
            <strong class="kpi-box__val" id="m-shade">88%</strong>
            <span class="kpi-box__sub" id="m-shade-sub">Dry shelter &amp; canopy</span>
          </div>
          <div class="kpi-box" id="box-safety">
            <span class="kpi-box__label">Safety grade</span>
            <strong class="kpi-box__val" id="m-safety">A</strong>
            <span class="kpi-box__sub" id="m-safety-sub">Walkers &amp; riders</span>
          </div>
        </div>

        <p class="studio-verdict is-good" id="m-verdict" style="margin-top: 10px;"></p>
      </div>

      </div>

      <div class="pane" data-pane="people" data-group="right" hidden>
        <p class="pane-note">Five people walk, ride or wait on this street every day. How does it treat them?</p>
        <ul class="persona-list" id="persona-list"></ul>
      </div>

      <div class="pane" data-pane="cost" data-group="right" hidden>
        <div class="cost-hero">
          <span class="kpi-hero__label">Build cost per kilometre</span>
          <strong class="kpi-hero__val" id="cost-total">RM 0 m</strong>
          <span class="kpi-delta" id="cost-vs"></span>
        </div>
        <ul class="cost-list" id="cost-list"></ul>
        <div class="cost-eff">
          <span class="kpi-hero__label">People moved per RM 1 million</span>
          <strong id="cost-eff">0</strong>
          <span class="kpi-delta" id="cost-eff-vs"></span>
        </div>
        <p class="pane-note">Illustrative per-kilometre costs for a 36 m urban street, in RM millions. Not a procurement estimate.</p>
      </div>

      <div class="studio-actions">
        <button type="button" class="studio-btn studio-btn--ghost" id="btn-copy-link">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
          <span>Copy Link</span>
        </button>
        <button type="button" class="studio-btn" id="btn-export-png">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          <span>Export PNG</span>
        </button>
      </div>

      <details class="formula-box">
        <summary>
          <span>Formula &amp; sources</span>
          <span aria-hidden="true">+</span>
        </summary>
        <div class="formula-box__body">
          <strong>Illustrative corridor model — not live telemetry.</strong> Every parameter traces to public transport benchmarks:
          <ul>
            <li><strong>18 km in 60 to 90 minutes:</strong> my own trip to work by bus, walking and waiting included (75 minutes in the middle). About 40* is a projection: 22 to 26 minutes on an express bus with its own lane and green lights first, plus walking and waiting.</li>
            <li><strong>Induced demand:</strong> Duranton &amp; Turner (2011, <em>American Economic Review</em>) — urban VMT grows roughly 1-for-1 with added car lanes, refilling widened roads within years.</li>
            <li><strong>Lane throughput:</strong> NACTO / ITDP ranges (~1,250 people/hr per urban mixed car lane vs ~4,500/hr/dir on a defended frequent bus lane, ~2,400/hr/dir on a steady motorbike lane, ~1,800/hr on a protected bike track).</li>
            <li><strong>Road safety:</strong> PDRM &amp; MIROS report motorcyclists represent &gt;60% of Malaysia's road fatalities; WHO data shows pedestrian survival rises sharply at &le;30 km/h with physical separation.</li>
            <li><strong>Noise hierarchy (*dB):</strong> Solid 1.2 m barrier + quieter speeds/electric buses drive the drop (~11–14 dB); trees alone cut only ~1–2 dB while cooling the footpath.</li>
          </ul>
        </div>
      </details>
    </aside>

    <!-- Bottom-Centre 3D Camera Angle Bar -->
    <p class="tour-caption" id="tour-caption" role="status" hidden></p>
    <p class="challenge-hud" id="challenge-hud" role="timer" hidden></p>
    <div class="studio-cam-bar" role="group" aria-label="3D camera view">
      <button type="button" class="cam-pill" data-view="elevated" aria-pressed="true">Overview</button>
      <button type="button" class="cam-pill" data-view="street" aria-pressed="false">Eye-Level</button>
      <button type="button" class="cam-pill" data-view="top" aria-pressed="false">Top-Down</button>
      <button type="button" class="cam-pill" data-view="tunnel" aria-pressed="false">Tunnel</button>
      <button type="button" class="cam-pill" data-view="stop" aria-pressed="false">Bus Stop</button>
      <button type="button" class="cam-pill cam-pill--ride" data-view="ride-bus" aria-pressed="false">Ride the bus</button>
      <button type="button" class="cam-pill cam-pill--ride" data-view="ride-moto" aria-pressed="false">Ride a bike</button>
      <span class="cam-hint">Drag to orbit · Scroll to zoom</span>
      <button type="button" class="cam-pill cam-pill--tool" id="btn-panels" aria-pressed="false">Hide panels</button>
      <button type="button" class="cam-pill cam-pill--tool" id="btn-help">How it works</button>
      <button type="button" class="cam-pill cam-pill--tool" id="btn-sound" aria-pressed="false">Sound</button>
      <button type="button" class="cam-pill cam-pill--tool" id="btn-tour" aria-pressed="false">Tour</button>
      <button type="button" class="cam-pill cam-pill--tool" id="btn-postcard">Postcard</button>
      <button type="button" class="cam-pill cam-pill--tool" id="btn-challenge" aria-pressed="false">Challenge</button>
    </div>

    <!-- Mobile 390px Thumb-First Switcher -->
    <nav class="studio-mobile-tabs" aria-label="Studio panel view">
      <button type="button" class="mobile-tab-btn" data-mtab="none" aria-pressed="false">3D Street</button>
      <button type="button" class="mobile-tab-btn" data-mtab="build" aria-pressed="true">Design</button>
      <button type="button" class="mobile-tab-btn" data-mtab="metrics" aria-pressed="false">Metrics</button>
    </nav>
  </div>
  <div class="coach" id="coach" role="dialog" aria-modal="false" aria-labelledby="coach-title" hidden>
    <div class="coach__card">
      <p class="coach__step" id="coach-step">Step 1 of 3</p>
      <h2 class="coach__title" id="coach-title"></h2>
      <p class="coach__body" id="coach-body"></p>
      <div class="coach__dots" id="coach-dots" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="coach__actions">
        <button type="button" class="studio-btn studio-btn--ghost" id="coach-skip">Skip</button>
        <button type="button" class="studio-btn" id="coach-next">Next</button>
      </div>
    </div>
  </div>
  <div class="charter-banner" id="charter-banner" role="status" hidden>
    <strong>Charter grade reached</strong>
    <span>Every goal met inside 36.0 m. Export the blueprint and share it.</span>
  </div>

  <div class="studio-toast" id="studio-toast" role="status" aria-live="polite" hidden></div>

`;
