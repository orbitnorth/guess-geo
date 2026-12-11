import { SoloDemo } from './SoloDemo'
import { TextureRevealDemo, LightingDemo } from './Part2Demos'

/* ------------------------------------------------------------------ */
/* Slide primitives — every content slide uses the same shell so the   */
/* deck reads as one system: kicker + speaker row, title, lead, body.  */
/* ------------------------------------------------------------------ */

const PART_LABEL = {
  intro: 'Overview',
  1: 'Part 1',
  2: 'Part 2',
  3: 'Part 3',
  conclusion: 'Summary',
}

function Slide({ part, title, speaker, topic, lead, children }) {
  return (
    <section className="slide" data-part={part} data-title={title} data-speaker={speaker}>
      <div className="slide-head">
        <div className="head-row">
          <span className="kicker">
            {PART_LABEL[part] || part}
            {topic && <span className="kicker-name">{topic}</span>}
          </span>
          <span className="head-speaker">{speaker}</span>
        </div>
        <h2 className="slide-title">{title}</h2>
        {lead && <p className="slide-lead">{lead}</p>}
      </div>
      <div className="slide-body">{children}</div>
    </section>
  )
}

function Card({ icon, title, pill, pillCls = '', children }) {
  return (
    <div className="card">
      {pill && <span className={`pill ${pillCls}`}>{pill}</span>}
      {title && (
        <h3>
          {icon && <span className="card-icon">{icon}</span>}
          {title}
        </h3>
      )}
      {children}
    </div>
  )
}

function Ticks({ items }) {
  return (
    <ul className="ticks">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  )
}

function Steps({ items }) {
  return (
    <ol className="steps">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ol>
  )
}

function CodeBox({ label, html }) {
  return (
    <div className="code">
      <div className="code-bar">
        <span className="code-dot r" />
        <span className="code-dot y" />
        <span className="code-dot g" />
        <span>{label}</span>
      </div>
      <pre>
        <code dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
    </div>
  )
}

function Stat({ value, label, cls = '' }) {
  return (
    <div className="stat">
      <b className={cls}>{value}</b>
      <span>{label}</span>
    </div>
  )
}

function Banner({ icon, title, children }) {
  return (
    <div className="banner">
      <span className="banner-icon">{icon}</span>
      <div>
        <h3>{title}</h3>
        {children}
      </div>
    </div>
  )
}

function VisualCard({ title, children, caption, formula }) {
  return (
    <div className="visual-card">
      <h3>{title}</h3>
      {children}
      {caption && <p>{caption}</p>}
      {formula && <div className="formula">{formula}</div>}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Slides                                                              */
/* ------------------------------------------------------------------ */

export function SlidesContent() {
  return (
    <>

    {/* 1 — Title */}
    <section className="slide hero-slide active" data-part="intro" data-title="GeoGuess Globe 3D" data-speaker="Project Introduction">
      <div className="hero-grid">
        <div className="hero-copy">
          <span className="hero-overline">WebGL · Three.js · Academic Project</span>
          <h1 className="hero-title">
            GeoGuess
            <br />
            <span className="grad">Globe 3D</span>
          </h1>
          <p className="hero-sub">
            An interactive 3D geography game where players explore satellite photos, place a guess on the globe, and score by proximity.
          </p>
          <div className="hero-chips">
            <span className="hero-chip">🎮 Solo mode</span>
            <span className="hero-chip">⚔️ 1v1 duels</span>
            <span className="hero-chip">🌐 Real-time 3D globe</span>
          </div>
        </div>
      </div>
      <div className="team-row">
        <div className="team-card m1">
          <span className="team-name">Mallahi Mohammed</span>
          <span className="team-role">Game Logic &amp; Modes</span>
          <span className="team-desc">5-Round Solo Loop · 1v1 Arena Rules · Persistence</span>
        </div>
        <div className="team-card m2">
          <span className="team-name">Sayerh Abdelhak</span>
          <span className="team-role">3D Globe &amp; WebGL</span>
          <span className="team-desc">Three.js Core · Multi-Textures · GLSL Rim Lighting</span>
        </div>
        <div className="team-card m3">
          <span className="team-name">Azzahidi Aymen</span>
          <span className="team-role">Math, Raycasting &amp; VFX</span>
          <span className="team-desc">Spherical Math · Haversine Distance · Cloth Waves</span>
        </div>
      </div>
    </section>

    {/* 2 — Architecture */}
    <Slide part="intro" title="End-to-End Project Architecture" speaker="Project Overview" topic="System Pipeline"
      lead="Four layers, one loop: the browser renders, the GPU shades, and the server remembers.">
      <div className="grid-2">
        <Card pill="Presentation Layer" icon="🎮" title="React 19 UI & Client HUD">
          <p>Controls user interactions, navigation, modals, audio triggers, and responsive HUD overlays.</p>
          <Ticks items={[
            <>Dynamic mystery photo viewer with high-res lightbox zoom.</>,
            <>Live round timer, animated score counter, and audio soundscapes.</>,
          ]} />
        </Card>
        <Card pill="3D Graphics Core" pillCls="green" icon="🌐" title="GlobeEngine (Three.js)">
          <p>Autonomous imperative 3D engine encapsulating scene, camera, lights, models, and interaction.</p>
          <Ticks items={[
            <>High-resolution sphere geometry with multi-texture presets.</>,
            <>Smooth touch/mouse orbit controls, pitch, and zoom limits.</>,
          ]} />
        </Card>
        <Card pill="GPU Shader Layer" pillCls="yellow" icon="✨" title="WebGL Canvas & Shaders">
          <p>Hardware-accelerated GPU pipeline powering realistic lighting and visual animations.</p>
          <Ticks items={[
            <>Custom GLSL atmospheric rim shader with Fresnel falloff.</>,
            <>Procedural cloth waving on 3D flag pins via vertex displacement.</>,
          ]} />
        </Card>
        <Card pill="Data & Persistence" pillCls="coral" icon="💾" title="Accounts, Ranks & Persistence">
          <p>Manages player profiles, high score tracking, leaderboards, and multiplayer duels.</p>
          <Ticks items={[
            <>Persistent user profiles, explorer avatars, and personal best records.</>,
            <>Global competitive leaderboards and instant 1v1 invite links.</>,
          ]} />
        </Card>
      </div>
    </Slide>

    {/* 3 — Solo: how it works */}
    <Slide part="1" title="How the Solo Game Works" speaker="Mallahi Mohammed: Game Logic" topic="Solo Game Logic"
      lead="One round, five beats — from a nameless photo to a score.">
      <div className="grid-2">
        <Card pill="Core Loop" pillCls="green" icon="🧭" title="The player journey (single round)">
          <Steps items={[
            <><strong>See a mystery photo:</strong> a real-world location image with no country or city name.</>,
            <><strong>Investigate clues:</strong> language, architecture, roads, landscape, climate, landmarks.</>,
            <><strong>Place a pin on the 3D globe:</strong> rotate and zoom to the suspected location, then click.</>,
            <><strong>Confirm guess:</strong> the guess locks in and the real answer is revealed.</>,
            <><strong>Get score:</strong> closer to the answer means more points.</>,
          ]} />
        </Card>
        <Card pill="Game Rules" icon="🎯" title="Scoring & progression">
          <Ticks items={[
            <><strong>5 rounds per game:</strong> each round uses a different mystery location.</>,
            <><strong>5,000 points max per round:</strong> 25,000 total possible.</>,
            <><strong>Distance-based score:</strong> Haversine distance (km) decides accuracy.</>,
            <><strong>Immediate feedback:</strong> real location, distance, and points after every round.</>,
            <><strong>Final summary:</strong> total score and performance after round 5.</>,
          ]} />
        </Card>
      </div>
    </Slide>

    {/* 4 — Solo demo */}
    <Slide part="1" title="Solo Round Demo: Guess, Confirm, Reveal" speaker="Mallahi Mohammed: Gameplay Demo" topic="Live Gameplay Demo"
      lead="Watch a full round play out on the real globe engine — observe, pin, confirm, reveal.">
      <SoloDemo />
    </Slide>

    {/* 5 — Solo match flow + scoring */}
    <Slide part="1" title="5-Round Match Flow & Interactive Guessing" speaker="Mallahi Mohammed: 5-Round Match" topic="Core Gameplay"
      lead="Each game sends the explorer to five distinct satellite destinations around the world.">
      <div className="grid-2">
        <Card icon="🌍" title="5-Round Solo Exploration">
          <Steps items={[
            <><strong>Mystery Location:</strong> high-res photo with lightbox zoom for architectural, terrain, and road clues.</>,
            <><strong>Active 3D Exploration:</strong> spin, tilt, and zoom the globe to pinpoint the place.</>,
            <><strong>Pin Lock-in:</strong> confirm the flag; controls lock so the guess cannot drift.</>,
            <><strong>Cinematic Reveal:</strong> the camera swoops to the answer along a 3D distance arc.</>,
            <><strong>Evaluation &amp; Recap:</strong> distance in km, animated score count-up, final report.</>,
          ]} />
        </Card>
        <Card icon="🎯" title="Precision Proximity Scoring">
          <p>Score decays exponentially with distance — up to <strong>5,000 points</strong> per round (25,000 max total), computed by the game&apos;s real formula <code>5000 · e^(−km/1500)</code>:</p>
          <Ticks items={[
            <><strong>&lt; 25 km:</strong> 4,917 – 5,000 pts — Bullseye tier</>,
            <><strong>&lt; 250 km:</strong> 4,232 – 4,917 pts — exceptional guess</>,
            <><strong>&lt; 1,000 km:</strong> 2,567 – 4,232 pts — great proximity</>,
            <><strong>&gt; 5,000 km:</strong> under ~180 pts — steep decay</>,
            <><strong>Performance badges:</strong> bronze, silver, and gold medals at podium finish.</>,
          ]} />
        </Card>
      </div>
    </Slide>

    {/* 5b - GlobeEngine structure (first presenter) */}
    <Slide part="1" title="Inside GlobeEngine: Anatomy of the 3D Engine" speaker="Mallahi Mohammed: Engine Structure" topic="Engine Structure"
      lead="One file owns every pixel of WebGL. React never touches Three.js directly.">
      <h3 className="mini-section">Anatomy of GlobeEngine.js</h3>
      <div className="mini-grid">
        <div className="mini-card"><span className="mini-icon">🛠️</span><h4>1 · Setup</h4><p>Renderer, camera, lights, damped orbit controls.</p></div>
        <div className="mini-card"><span className="mini-icon">🌐</span><h4>2 · Globe build</h4><p>Sphere mesh, atmosphere shells, cloud layer.</p></div>
        <div className="mini-card"><span className="mini-icon">🗺️</span><h4>3 · Textures</h4><p>Async loader with cache. One call swaps the skin.</p></div>
        <div className="mini-card"><span className="mini-icon">🚩</span><h4>4 · Markers &amp; arcs</h4><p>Cloth flags, elevated arcs, traveling dots.</p></div>
        <div className="mini-card"><span className="mini-icon">🎯</span><h4>5 · Picking</h4><p>Raycast to surface, normal-aligned pins.</p></div>
        <div className="mini-card"><span className="mini-icon">🎬</span><h4>6 · Camera flights</h4><p>Eased moves framing one pin, or three in duels.</p></div>
        <div className="mini-card"><span className="mini-icon">♻️</span><h4>7 · Loop &amp; cleanup</h4><p>Delta-timed tick, resize observer, full dispose.</p></div>
      </div>
      <h3 className="mini-section">Concepts it relies on</h3>
      <div className="mini-grid concepts">
        <div className="mini-card"><span className="mini-icon">🔌</span><h4>Decoupled engine</h4><p>React owns rules, engine owns pixels, callbacks bridge them.</p></div>
        <div className="mini-card"><span className="mini-icon">☁️</span><h4>Procedural clouds</h4><p>Painted on a canvas at runtime. No asset file needed.</p></div>
        <div className="mini-card"><span className="mini-icon">✨</span><h4>GLSL Fresnel shader</h4><p>Rim glow computed per fragment from the view angle.</p></div>
        <div className="mini-card"><span className="mini-icon">🌈</span><h4>Interpolation</h4><p>Surface paths and Catmull-Rom curves for arcs and camera.</p></div>
        <div className="mini-card"><span className="mini-icon">📐</span><h4>Raycast + normals</h4><p>Clicks become lat/lon; pins align to the sphere.</p></div>
        <div className="mini-card"><span className="mini-icon">🌊</span><h4>Vertex displacement</h4><p>Cloth waves by moving vertices every frame.</p></div>
        <div className="mini-card"><span className="mini-icon">🧹</span><h4>Lifecycle</h4><p>Cached textures, full disposal, safe async teardown.</p></div>
      </div>
    </Slide>

    {/* 6 — Accounts */}
    <Slide part="1" title="User Accounts, Leaderboards & Data Persistence" speaker="Mallahi Mohammed: Accounts & Leaderboard" topic="Accounts & Persistence"
      lead="Profiles, preferences, and rankings survive across sessions in SQLite.">
      <div className="grid-3">
        <Card pill="Player Identity" icon="👤" title="User Accounts & Profiles">
          <p>Player identification and customizable explorer profiles:</p>
          <Ticks items={[
            <><strong>Custom avatars:</strong> pick an explorer portrait (16 in the catalogue).</>,
            <><strong>Personal statistics:</strong> games played, average, and top score.</>,
            <><strong>Guest play:</strong> instant access without an account; scores still rank as “Guest Explorer”.</>,
          ]} />
        </Card>
        <Card pill="Data Storage" pillCls="green" icon="💾" title="Persistence of Data">
          <p>Reliable state saving across browsing sessions:</p>
          <Ticks items={[
            <><strong>Match history:</strong> completed scores saved to the database automatically.</>,
            <><strong>Session persistence:</strong> players stay signed in across visits (30-day token).</>,
            <><strong>Preference storage:</strong> favorite globe texture and audio settings.</>,
          ]} />
        </Card>
        <Card pill="Rankings" pillCls="yellow" icon="🏆" title="Global Leaderboard">
          <p>A competitive ladder celebrating the top geography explorers:</p>
          <Ticks items={[
            <><strong>Live standings:</strong> real-time ranked ladder of top scores.</>,
            <><strong>Podium rankings:</strong> gold, silver, and bronze championship ranks.</>,
            <><strong>Instant sync:</strong> the board updates right after a match ends.</>,
          ]} />
        </Card>
      </div>
    </Slide>

    {/* 7 — Duel arena */}
    <Slide part="1" title="1v1 Battle Arena & Competitive Multiplayer" speaker="Mallahi Mohammed: 1v1 Arena" topic="Multiplayer Duels"
      lead="Same photos, same order, fifteen seconds — proximity becomes damage.">
      <div className="stats">
        <Stat value="5,000 HP" label="Starting Health Pool" cls="c-coral" />
        <Stat value="15s" label="Turn Countdown Timer" cls="c-yellow" />
        <Stat value="1x – 2x" label="Damage Multiplier" cls="c-green" />
        <Stat value="Δ Distance" label="HP Damage Inflicted" cls="" />
      </div>
      <div className="grid-2">
        <Card icon="⚔️" title="Real-Time Combat & Health Rules">
          <p>Two explorers clash head-to-head on identical mystery locations:</p>
          <Ticks items={[
            <><strong>Distance-delta damage:</strong> the further player loses <strong>|Dist P1 − Dist P2| × Multiplier</strong> HP.</>,
            <><strong>15-second timer:</strong> missing the lock-in defaults to the antipodal point — maximum penalty.</>,
            <><strong>Sudden death:</strong> 1.5× damage in rounds 3–4, 2× in the final round.</>,
          ]} />
        </Card>
        <Card icon="🌐" title="Matchmaking & Opponents">
          <p>Battle a friend or spar against bots of three skill tiers:</p>
          <Ticks items={[
            <><strong>1-click friend invites:</strong> share an <code>/invite/[uuid]</code> link to enter a lobby instantly.</>,
            <><strong>Synchronized rounds:</strong> identical photos in identical order, seeded by the room code.</>,
            <><strong>AI bot sparring:</strong> Felix (easy), Aneka (medium), Captain Magellan (hard).</>,
            <><strong>Victory screen:</strong> match ends at 0 HP with battle stats and a rematch option.</>,
          ]} />
        </Card>
      </div>
    </Slide>

    {/* 8 — WebGL pipeline */}
    <Slide part="2" title="WebGL Scene Setup & Camera Rigging" speaker="Sayerh Abdelhak: WebGL Scene" topic="Three.js Graphics Pipeline"
      lead="The renderer is tuned for fidelity on desktop and mercy on mobile GPUs.">
      <div className="grid-2">
        <Card icon="🎮" title="Three.js Rendering Configuration">
          <Ticks items={[
            <><strong>ACES Filmic tone mapping:</strong> HDR film response avoids blown-out highlights.</>,
            <><strong>Clamped pixel ratio:</strong> <code>Math.min(devicePixelRatio, 2)</code> keeps 3×/4× phone screens at full frame rate.</>,
            <><strong>sRGB color space:</strong> textures render true-to-life, no gamma wash-out.</>,
          ]} />
        </Card>
        <CodeBox label="GlobeEngine.js — renderer setup" html={`<span class="com">// Three.js WebGLRenderer Setup</span>
<span class="kw">this</span>.renderer = <span class="kw">new</span> THREE.<span class="fn">WebGLRenderer</span>({
  antialias: <span class="kw">true</span>,
  alpha: <span class="kw">true</span>,
  powerPreference: <span class="str">'high-performance'</span>,
})

<span class="kw">this</span>.renderer.<span class="fn">setPixelRatio</span>(
  Math.<span class="fn">min</span>(window.devicePixelRatio || <span class="num">1</span>, <span class="num">2</span>)
)
<span class="kw">this</span>.renderer.outputColorSpace = THREE.SRGBColorSpace
<span class="kw">this</span>.renderer.toneMapping = THREE.ACESFilmicToneMapping
<span class="kw">this</span>.renderer.toneMappingExposure = <span class="num">1.18</span>`} />
      </div>
    </Slide>

    {/* 9 — Textures */}
    <Slide part="2" title="Globe Sphere Geometry & Anisotropic Textures" speaker="Sayerh Abdelhak: Globe Textures" topic="3D Models & Textures"
      lead="One sphere, three planets — the skin changes, the geometry never does.">
      <Banner icon="🌐" title="High-Resolution Sphere Geometry">
        <p>Radius of 5.0 units with 72 × 72 segments (5,184 quads / 10,368 triangles) for seamless curvature at any zoom distance.</p>
      </Banner>
      <div className="grid-3">
        <Card pill="Preset 1" icon="☀️" title="Day Satellite">
          <p>Natural daylight photography with crisp continent vegetation and ocean depth contrasts.</p>
          <Ticks items={[<>High dynamic range landmasses.</>, <>Crisp border visibility for gameplay.</>]} />
        </Card>
        <Card pill="Preset 2" pillCls="green" icon="🌊" title="NASA Blue Marble">
          <p>Vibrant azure oceans, lush emerald continents, and high-contrast coastlines.</p>
          <Ticks items={[<>True orbital photographic palette.</>, <>Ocean depth and bathymetry relief.</>]} />
        </Card>
        <Card pill="Preset 3" pillCls="yellow" icon="🗺️" title="Cartographic Atlas">
          <p>Terrain elevation relief with clean graticule latitude/longitude coordinates.</p>
          <Ticks items={[<>Illustrated topographical elevation.</>, <>Graticule lines as navigation clues.</>]} />
        </Card>
      </div>
    </Slide>

    {/* 10 — GLSL */}
    <Slide part="2" title="Atmospheric Glow via Custom GLSL Rim Shader" speaker="Sayerh Abdelhak: GLSL Shaders" topic="Custom GLSL Shaders"
      lead="A second, inverted sphere fakes the planet&apos;s atmosphere with one cheap fragment shader.">
      <div className="grid-2">
        <Card icon="✨" title="Fresnel Rim Physics">
          <p>An inverted outer sphere (scale 1.14×) runs a custom GLSL shader that measures the angle between vertex normals and the camera view vector:</p>
          <Ticks items={[
            <><strong><code>THREE.BackSide</code>:</strong> renders only the outer rim shell, never covering the continents.</>,
            <><strong>Additive blending:</strong> the glow layers smoothly over the sky background.</>,
            <><strong>Exponential falloff:</strong> <code>(0.62 − n·v)^3.2</code> gives a realistic planetary limb.</>,
          ]} />
        </Card>
        <CodeBox label="atmosphere.frag — rim glow" html={`<span class="com">// GLSL Fragment Shader — Atmosphere rim glow</span>
<span class="kw">uniform</span> vec3 glowColor;
<span class="kw">uniform</span> <span class="kw">float</span> intensity;
<span class="kw">varying</span> vec3 vNormal;

<span class="kw">void</span> <span class="fn">main</span>() {
  <span class="kw">float</span> rim = <span class="fn">pow</span>(
    <span class="num">0.62</span> - <span class="fn">dot</span>(vNormal, <span class="fn">vec3</span>(<span class="num">0.0</span>, <span class="num">0.0</span>, <span class="num">1.0</span>)),
    <span class="num">3.2</span>
  );

  gl_FragColor = <span class="fn">vec4</span>(glowColor, <span class="num">1.0</span>)
    * <span class="fn">clamp</span>(rim * intensity, <span class="num">0.0</span>, <span class="num">1.0</span>);
}`} />
      </div>
    </Slide>

    {/* 11 — Lighting rig */}
    <Slide part="2" title="Multi-Source 3-Point Lighting Rig" speaker="Sayerh Abdelhak: Lighting Rig" topic="3D Illumination"
      lead="Four lights, one rule: no continent ever disappears into blackness.">
      <div className="grid-4">
        <Card pill="Light 1" title="Ambient Light">
          <p>White fill that eliminates pitch-black shadows.</p>
        </Card>
        <Card pill="Light 2" pillCls="green" title="Hemisphere Light">
          <p>Sky/ground gradient simulating planetary bounce light.</p>
        </Card>
        <Card pill="Light 3" pillCls="yellow" title="Dual Suns">
          <p>Two opposing directional lights keep both hemispheres lit.</p>
        </Card>
        <Card pill="Light 4" pillCls="coral" title="Camera Headlight">
          <p>A camera-mounted light so the user&apos;s gaze is always illuminated.</p>
        </Card>
      </div>
      <Card icon="🎯" title="Visual Goal">
        <p>In real astrophysics one hemisphere is always in darkness — unplayable in a game about rotating a globe. So the rig guarantees:</p>
        <Ticks items={[
          <>Consistent 360° visibility for every continent, island, and border.</>,
          <>High dynamic contrast on mountain ridges and ocean trenches.</>,
          <>A soft specular sheen that makes the oceans look liquid.</>,
        ]} />
      </Card>
    </Slide>

    {/* 12 — Visual concepts (Part 2) */}
    <Slide part="2" title="Rendering Concepts, Visualized" speaker="Sayerh Abdelhak: Visual Concepts" topic="Visual Concepts"
      lead="The three ideas behind the globe&apos;s look, drawn simply.">
      <div className="grid-3">
        <VisualCard title="3-Point Lighting Setup"
          caption="Key gives shape, fill softens shadows, rim separates the globe from the background.">
          <svg className="visual-svg" viewBox="0 0 320 220" role="img" aria-label="Three point lighting diagram">
            <defs>
              <radialGradient id="gGlow" cx="35%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#9be7ff" /><stop offset="100%" stopColor="#2b86b8" />
              </radialGradient>
            </defs>
            <rect width="320" height="220" fill="#f7fcff" />
            <line x1="54" y1="46" x2="121" y2="73" stroke="#f2a93b" strokeWidth="4" strokeLinecap="round" />
            <line x1="266" y1="46" x2="199" y2="73" stroke="#5bb7e6" strokeWidth="4" strokeLinecap="round" />
            <line x1="262" y1="166" x2="206" y2="138" stroke="#9b7bff" strokeWidth="4" strokeLinecap="round" />
            <circle cx="160" cy="112" r="63" fill="none" stroke="#cfeafd" strokeWidth="5" opacity="0.6" />
            <circle cx="160" cy="112" r="56" fill="url(#gGlow)" stroke="#7fc6e8" strokeWidth="2" />
            <path d="M203 64 A64 64 0 0 1 203 160" fill="none" stroke="#9b7bff" strokeWidth="5" strokeLinecap="round" />
            <text x="160" y="116" textAnchor="middle" fontSize="12" fill="#ffffff" fontWeight="700">Globe</text>
            <circle cx="44" cy="38" r="11" fill="#ffd38a" stroke="#e89b1c" strokeWidth="2" />
            <text x="44" y="22" textAnchor="middle" fontSize="11" fill="#b97a00" fontWeight="800">Key light</text>
            <circle cx="276" cy="38" r="10" fill="#d9f3ff" stroke="#5bb7e6" strokeWidth="2" />
            <text x="276" y="22" textAnchor="middle" fontSize="11" fill="#1a7fb3" fontWeight="800">Fill light</text>
            <circle cx="272" cy="176" r="10" fill="#efe9ff" stroke="#9b7bff" strokeWidth="2" />
            <text x="272" y="202" textAnchor="middle" fontSize="11" fill="#6f56d8" fontWeight="800">Rim light</text>
            <text x="230" y="116" fontSize="10.5" fill="#6f56d8" fontWeight="700">edge glow</text>
          </svg>
        </VisualCard>

        <VisualCard title="Fresnel Atmosphere Rim" formula="rim = pow(0.62 − dot(N, V), 3.2)">
          <svg className="visual-svg" viewBox="0 0 320 220" role="img" aria-label="Fresnel rim diagram">
            <defs>
              <radialGradient id="earth2" cx="35%" cy="35%" r="70%">
                <stop offset="0%" stopColor="#7ed9ff" /><stop offset="100%" stopColor="#1f6fa5" />
              </radialGradient>
            </defs>
            <rect width="320" height="220" fill="#f5fbff" />
            <circle cx="128" cy="104" r="64" fill="none" stroke="#9ee8ff" strokeWidth="6" opacity="0.35" />
            <circle cx="128" cy="104" r="71" fill="none" stroke="#bff1ff" strokeWidth="5" opacity="0.18" />
            <circle cx="128" cy="104" r="58" fill="url(#earth2)" />
            <path d="M165 57 A60 60 0 0 1 165 151" fill="none" stroke="#38b6e8" strokeWidth="6" strokeLinecap="round" />
            <line x1="128" y1="104" x2="170" y2="78" stroke="#7fb8cc" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="170" cy="78" r="3.5" fill="#38b6e8" />
            <text x="198" y="72" fontSize="11" fill="#567487" fontWeight="700">stronger rim</text>
            <text x="198" y="87" fontSize="10.5" fill="#567487">at grazing angles</text>
            <text x="128" y="198" textAnchor="middle" fontSize="11" fill="#567487" fontWeight="700">center: weaker glow</text>
          </svg>
        </VisualCard>

        <VisualCard title="Texture Presets, Real Files"
          caption="Same sphere geometry; the Settings picker swaps only this texture map. Shown: the actual preset images.">
          <div className="texture-trio">
            <figure>
              <span className="texture-orb"><img src="/textures/earth-day.jpg" alt="Day Satellite texture" loading="lazy" /></span>
              <figcaption>Day Satellite</figcaption>
            </figure>
            <figure>
              <span className="texture-orb"><img src="/textures/earth-blue-marble.jpg" alt="Blue Marble texture" loading="lazy" /></span>
              <figcaption>Blue Marble</figcaption>
            </figure>
            <figure>
              <span className="texture-orb"><img src="/textures/earth-atlas.jpg" alt="Cartographic Atlas texture" loading="lazy" /></span>
              <figcaption>Atlas</figcaption>
            </figure>
          </div>
        </VisualCard>
      </div>
    </Slide>

    {/* 13 — Texture demo */}
    <Slide part="2" title="Texture Mapping, Live in Three.js" speaker="Sayerh Abdelhak: Texture Demo" topic="Texture Demo"
      lead="A plain sphere becomes Earth — live, with the game&apos;s own texture asset.">
      <div className="grid-2">
        <Card title="Solid → Textured Globe">
          <TextureRevealDemo />
        </Card>
        <Card icon="🔍" title="What this demo shows">
          <Ticks items={[
            <><strong>Base material:</strong> the globe starts as a plain solid-color sphere — no texture map.</>,
            <><strong>Texture reveal:</strong> the day texture sweeps in progressively.</>,
            <><strong>Real asset:</strong> the same Earth daytime texture the game globe uses.</>,
            <><strong>Result:</strong> identical geometry, but texture mapping makes it look like Earth.</>,
          ]} />
        </Card>
      </div>
    </Slide>

    {/* 14 — Lighting demo */}
    <Slide part="2" title="Three.js Lighting, Live Example" speaker="Sayerh Abdelhak: Lighting Demo" topic="Lighting Demo"
      lead="Key, fill, and rim lights cycle on a live scene — watch the globe&apos;s shading change.">
      <div className="grid-2">
        <Card title="Key / Fill / Rim Lights">
          <LightingDemo />
        </Card>
        <Card icon="🔍" title="What this demo shows">
          <Ticks items={[
            <><strong>Key light:</strong> the main directional light defining shape and shadow.</>,
            <><strong>Fill light:</strong> a softer secondary light reducing harsh contrast.</>,
            <><strong>Rim light:</strong> a back/edge light separating the globe from the background.</>,
            <><strong>Real Three.js:</strong> <code>AmbientLight</code> + <code>DirectionalLight</code> in a live scene.</>,
          ]} />
        </Card>
      </div>
    </Slide>

    {/* 15 — Spherical math */}
    <Slide part="3" title="Converting Latitude & Longitude to 3D Cartesian Space" speaker="Azzahidi Aymen: Spherical Math" topic="Spherical Mathematics"
      lead="Two angles in, one point on the sphere out — the bridge between geography and geometry.">
      <div className="grid-2">
        <Card icon="📐" title="Spherical Coordinate Transformation">
          <p>Spherical trigonometry maps polar angle φ (latitude) and azimuthal angle θ (longitude) to 3D (x, y, z):</p>
          <CodeBox label="geo.js — latLonToVector3" html={`<span class="kw">export function</span> <span class="fn">latLonToVector3</span>(lat, lon, radius) {
  <span class="kw">const</span> phi   = THREE.MathUtils.<span class="fn">degToRad</span>(<span class="num">90</span> - lat)
  <span class="kw">const</span> theta = THREE.MathUtils.<span class="fn">degToRad</span>(lon + <span class="num">180</span>)

  <span class="kw">return new</span> THREE.<span class="fn">Vector3</span>(
    -radius * Math.<span class="fn">sin</span>(phi) * Math.<span class="fn">cos</span>(theta),
     radius * Math.<span class="fn">cos</span>(phi),
     radius * Math.<span class="fn">sin</span>(phi) * Math.<span class="fn">sin</span>(theta)
  )
}`} />
        </Card>
        <Card icon="🧭" title="Inverse: Vector3 → Lat/Lon">
          <p>When the user clicks the globe, the inverse extracts real-world coordinates:</p>
          <CodeBox label="geo.js — vector3ToLatLon" html={`<span class="kw">const</span> p   = point.<span class="fn">clone</span>().<span class="fn">normalize</span>()
<span class="kw">const</span> lat = <span class="num">90</span> - <span class="fn">radToDeg</span>(Math.<span class="fn">acos</span>(p.y))
<span class="kw">let</span>   lon = <span class="fn">radToDeg</span>(Math.<span class="fn">atan2</span>(p.z, -p.x)) - <span class="num">180</span>

<span class="kw">if</span> (lon &lt; -<span class="num">180</span>) lon += <span class="num">360</span>`} />
          <Ticks items={[
            <>Continuous wrap-around handling at the meridian.</>,
            <>Precision within 0.001° of the true geographic position.</>,
          ]} />
        </Card>
      </div>
    </Slide>

    {/* 16 — Haversine */}
    <Slide part="3" title="Great-Circle Haversine Formula & Scoring Curve" speaker="Azzahidi Aymen: Distance Physics" topic="Geodesic Physics"
      lead="The shortest path over the Earth&apos;s surface — and the curve that turns kilometres into points.">
      <div className="grid-2">
        <Card icon="📏" title="Great-Circle Haversine Equation">
          <p>Computes the shortest surface distance over the Earth (R = 6,371 km):</p>
          <CodeBox label="haversine" html={`a = sin²(Δlat / 2) + cos(lat1) · cos(lat2) · sin²(Δlon / 2)

distance = 2 · R · arcsin(√a)

<span class="com">// R = 6371 km (Earth radius)</span>`} />
          <p>Accurate across the International Date Line and polar regions — no Mercator distortion.</p>
        </Card>
        <Card icon="🎯" title="Exponential Score Falloff Curve">
          <p>Score = <code>5000 · e^(−km/1500)</code> — non-linear decay that rewards razor-sharp precision:</p>
          <Ticks items={[
            <><strong>&lt; 25 km:</strong> 4,917 – 5,000 pts (Bullseye tier)</>,
            <><strong>&lt; 500 km:</strong> 3,583 – 4,917 pts (great guess)</>,
            <><strong>&lt; 2,000 km:</strong> 1,319 – 3,583 pts (decent guess)</>,
            <><strong>&gt; 5,000 km:</strong> under ~180 pts — heavy damage in 1v1 duels</>,
          ]} />
        </Card>
      </div>
    </Slide>

    {/* 17 — Visual concepts (Part 3) */}
    <Slide part="3" title="Math & Geometry, Visualized" speaker="Azzahidi Aymen: Visual Concepts" topic="Visual Concepts"
      lead="From angles to arcs: the geometry every guess travels through.">
      <div className="grid-3">
        <VisualCard title="Lat/Lon → XYZ"
          formula={`x = −r·sin(φ)·cos(θ)
y =  r·cos(φ)
z =  r·sin(φ)·sin(θ)`}>
          <svg className="visual-svg" viewBox="0 0 320 220" role="img" aria-label="Latitude longitude to XYZ diagram">
            <rect width="320" height="220" fill="#f7fcff" />
            <ellipse cx="145" cy="118" rx="72" ry="72" fill="#eaf7ff" stroke="#8ec9e8" strokeWidth="2" />
            <ellipse cx="145" cy="118" rx="72" ry="24" fill="none" stroke="#b7dced" strokeWidth="1.5" />
            <line x1="145" y1="30" x2="145" y2="206" stroke="#9bb4c4" strokeWidth="1.5" />
            <line x1="57" y1="118" x2="233" y2="118" stroke="#9bb4c4" strokeWidth="1.5" />
            <line x1="145" y1="118" x2="201" y2="74" stroke="#ff8a7a" strokeWidth="3" />
            <circle cx="201" cy="74" r="5" fill="#ff6a5f" />
            <path d="M145 88 A30 30 0 0 1 167 96" fill="none" stroke="#19a7e8" strokeWidth="2" />
            <text x="152" y="84" fontSize="11" fill="#19a7e8" fontWeight="800">phi</text>
            <path d="M175 118 A30 30 0 0 0 168 100" fill="none" stroke="#67c516" strokeWidth="2" />
            <text x="176" y="108" fontSize="11" fill="#58a700" fontWeight="800">theta</text>
            <text x="205" y="68" fontSize="11" fill="#d95a50" fontWeight="800">P(x,y,z)</text>
            <text x="236" y="122" fontSize="10" fill="#567487">x/z</text>
            <text x="148" y="40" fontSize="10" fill="#567487">y</text>
          </svg>
        </VisualCard>

        <VisualCard title="Haversine Distance"
          formula={`a = sin²(Δlat/2) + cos(lat1)·cos(lat2)·sin²(Δlon/2)
d = 2·R·asin(√a)`}>
          <svg className="visual-svg" viewBox="0 0 320 220" role="img" aria-label="Haversine distance diagram">
            <rect width="320" height="220" fill="#f7fcff" />
            <circle cx="150" cy="112" r="68" fill="#eaf7ff" stroke="#8ec9e8" strokeWidth="2" />
            <path d="M102 72 A90 90 0 0 0 214 132" fill="none" stroke="#19a7e8" strokeWidth="4" strokeLinecap="round" />
            <circle cx="102" cy="72" r="5" fill="#67c516" />
            <circle cx="214" cy="132" r="5" fill="#ff6a5f" />
            <line x1="102" y1="72" x2="214" y2="132" stroke="#94aab8" strokeWidth="1.5" strokeDasharray="5 4" />
            <text x="72" y="64" fontSize="11" fill="#58a700" fontWeight="800">Guess</text>
            <text x="220" y="136" fontSize="11" fill="#d95a50" fontWeight="800">Answer</text>
            <text x="128" y="96" fontSize="11" fill="#1a7fb3" fontWeight="800">great-circle arc</text>
            <text x="132" y="156" fontSize="10" fill="#7a94a3">chord (straight)</text>
          </svg>
        </VisualCard>

        <VisualCard title="Raycast + Surface Normal"
          caption="The raycast finds the hit point; the pin orients itself along the surface normal there.">
          <svg className="visual-svg" viewBox="0 0 320 220" role="img" aria-label="Raycasting and normal diagram">
            <rect width="320" height="220" fill="#f7fcff" />
            <circle cx="190" cy="120" r="58" fill="#eaf7ff" stroke="#8ec9e8" strokeWidth="2" />
            <rect x="28" y="92" width="34" height="24" rx="4" fill="#fff" stroke="#7a94a3" />
            <text x="34" y="108" fontSize="9" fill="#567487" fontWeight="700">cam</text>
            <line x1="62" y1="104" x2="146" y2="92" stroke="#f5c400" strokeWidth="3" />
            <circle cx="146" cy="92" r="4" fill="#ff6a5f" />
            <line x1="146" y1="92" x2="118" y2="58" stroke="#67c516" strokeWidth="3" />
            <polygon points="118,58 124,68 112,66" fill="#67c516" />
            <text x="82" y="54" fontSize="11" fill="#58a700" fontWeight="800">normal</text>
            <text x="70" y="128" fontSize="11" fill="#b07a00" fontWeight="700">ray</text>
            <text x="152" y="88" fontSize="10" fill="#d95a50" fontWeight="700">hit point</text>
            <text x="206" y="176" fontSize="10" fill="#567487">pin aligned to normal</text>
          </svg>
        </VisualCard>
      </div>
    </Slide>

    {/* 18 — Raycasting */}
    <Slide part="3" title="Raycasting & Normal Surface Alignment" speaker="Azzahidi Aymen: Raycasting & Pins" topic="Interactions & Raycasting"
      lead="A click becomes a ray; the ray finds the sphere; the normal plants the flag upright.">
      <div className="grid-2">
        <Card icon="🎯" title="Screen-to-World Raycasting">
          <p>Pointer coordinates become a 3D ray through the perspective frustum:</p>
          <CodeBox label="GlobeEngine.js — picking" html={`<span class="kw">this</span>.raycaster.<span class="fn">setFromCamera</span>(<span class="kw">this</span>.pointer, <span class="kw">this</span>.camera)
<span class="kw">const</span> hits = <span class="kw">this</span>.raycaster.<span class="fn">intersectObject</span>(<span class="kw">this</span>.globe)

<span class="kw">if</span> (hits.length &gt; <span class="num">0</span>) {
  <span class="kw">const</span> point = hits[<span class="num">0</span>].point
  flag.position.<span class="fn">copy</span>(point)

  <span class="com">// Align flag pole to sphere surface normal</span>
  flag.quaternion.<span class="fn">setFromUnitVectors</span>(
    Y_AXIS,
    point.<span class="fn">clone</span>().<span class="fn">normalize</span>()
  )
}`} />
        </Card>
        <Card icon="🚩" title="Composite 3D Flag Mesh">
          <p>Built from four modular Three.js primitives:</p>
          <Ticks items={[
            <><strong>Pole:</strong> <code>CylinderGeometry(0.024, 0.024, 1.0, 8)</code></>,
            <><strong>Finial ball:</strong> <code>SphereGeometry(0.055, 14, 14)</code></>,
            <><strong>Cloth:</strong> <code>PlaneGeometry(0.66, 0.42, 12, 5)</code></>,
            <><strong>Base ring:</strong> <code>RingGeometry(0.11, 0.145, 36)</code></>,
          ]} />
        </Card>
      </div>
    </Slide>

    {/* 19 — Cloth waves */}
    <Slide part="3" title="Real-Time Procedural Cloth Wave Animation" speaker="Azzahidi Aymen: Cloth Waves" topic="Procedural Animation"
      lead="No texture, no keyframes — the flag cloth is displaced by a sine wave every frame.">
      <Banner icon="🚩" title="Dynamic Vertex Mesh Displacement">
        <p>Every frame of the requestAnimationFrame loop, each vertex of the 12×5 subdivided cloth mesh moves along Z on a traveling sine wave — amplitude grows toward the free edge, so the pole end stays pinned.</p>
      </Banner>
      <Card title="waveFlag — per-frame vertex displacement">
        <CodeBox label="GlobeEngine.js — waveFlag" html={`<span class="kw">function</span> <span class="fn">waveFlag</span>(flag, time) {
  <span class="kw">const</span> pos = flag.userData.cloth.geometry.attributes.position

  <span class="kw">for</span> (<span class="kw">let</span> i = <span class="num">0</span>; i &lt; pos.count; i++) {
    <span class="kw">const</span> x = pos.<span class="fn">getX</span>(i)
    <span class="kw">const</span> z = Math.<span class="fn">sin</span>(x * <span class="num">11</span> - time * <span class="num">5.5</span>)
      * <span class="num">0.05</span> * (x / FLAG_W)

    pos.<span class="fn">setZ</span>(i, z)
  }

  pos.needsUpdate = <span class="kw">true</span>
  flag.userData.cloth.geometry.<span class="fn">computeVertexNormals</span>()
}`} />
      </Card>
    </Slide>

    {/* 20 — Arcs & camera */}
    <Slide part="3" title="Geodesic 3D Arcs & Adaptive Camera Reveal" speaker="Azzahidi Aymen: 3D Arcs & Camera" topic="Visual Effects & Camera"
      lead="The reveal is choreography: an elevated arc between pins, and a camera that frames both.">
      <div className="grid-2">
        <Card icon="🌈" title="Elevated Catmull-Rom Arcs">
          <p>Points are interpolated along the sphere, lifted into a vaulting tube:</p>
          <CodeBox label="GlobeEngine.js — arc builder" html={`<span class="kw">const</span> points = []

<span class="kw">for</span> (<span class="kw">let</span> i = <span class="num">0</span>; i &lt;= <span class="num">64</span>; i++) {
  <span class="kw">const</span> t = i / <span class="num">64</span>
  <span class="kw">const</span> p = start.<span class="fn">clone</span>().<span class="fn">lerp</span>(end, t)
    .<span class="fn">normalize</span>()
    .<span class="fn">multiplyScalar</span>(GLOBE_RADIUS + Math.<span class="fn">sin</span>(Math.PI * t) * height)

  points.<span class="fn">push</span>(p)
}

<span class="kw">const</span> curve = <span class="kw">new</span> THREE.<span class="fn">CatmullRomCurve3</span>(points)
<span class="kw">const</span> tube  = <span class="kw">new</span> THREE.<span class="fn">TubeGeometry</span>(curve, <span class="num">90</span>, <span class="num">0.038</span>, <span class="num">8</span>)`} />
        </Card>
        <Card icon="🎬" title="Cinematic Camera Flight">
          <Ticks items={[
            <><strong>SLERP arc interpolation:</strong> the camera orbits smoothly toward the midpoint between pins.</>,
            <><strong>Adaptive distance framing:</strong> far guesses (up to 20,000 km) zoom out automatically so both pins stay in view.</>,
            <><strong>Multiplayer triangulation:</strong> Player 1, Player 2, and the answer pin are framed together.</>,
          ]} />
        </Card>
      </div>
    </Slide>

    {/* 21 — Summary */}
    <Slide part="conclusion" title="Technology Stack & Key Features Summary" speaker="Project Summary" topic="Technical Highlights"
      lead="A full-stack, real-time 3D game — and every layer earns its place.">
      <div className="stats">
        <Stat value="Three.js" label="v0.187 · WebGL2" cls="c-green" />
        <Stat value="React 19" label="Concurrent Mode" cls="" />
        <Stat value="Full-Stack" label="Modern Web App" cls="c-yellow" />
        <Stat value="60 FPS" label="Hardware Accelerated" cls="c-coral" />
      </div>
      <div className="grid-2">
        <Card icon="🎮" title="Core Gameplay Highlights">
          <Ticks items={[
            <><strong>5-Round Solo Mode:</strong> proximity scoring up to 25,000 points with accuracy tiers.</>,
            <><strong>1v1 Battle Arena:</strong> 5,000 HP combat, 15s timer, distance-delta damage.</>,
            <><strong>Accounts &amp; leaderboards:</strong> persistent profiles, stats, and live rankings.</>,
            <><strong>Instant invites:</strong> shareable <code>/invite/[uuid]</code> links for 1-click matches.</>,
          ]} />
        </Card>
        <Card icon="🌐" title="3D Graphics & Engineering">
          <Ticks items={[
            <><strong>High-fidelity 3D globe:</strong> a decoupled Three.js engine holding a smooth 60 FPS.</>,
            <><strong>Spherical math:</strong> trigonometric conversions and Haversine geodesic physics.</>,
            <><strong>Custom GLSL shaders:</strong> atmospheric rim glow and procedural waving flag cloth.</>,
            <><strong>Cinematic VFX:</strong> vaulting Catmull-Rom arcs and adaptive camera flights.</>,
          ]} />
        </Card>
      </div>
    </Slide>

    {/* 22 — Closing / CTA */}
    <section className="slide hero-slide" data-part="conclusion" data-title="Play GeoGuess Globe 3D" data-speaker="Live Demo">
      <div className="cta-grid">
        <div className="cta-qr-col">
          <div className="cta-qr-box">
            <img src="/qr-app.png" alt="Scan QR code to play GeoGuess Globe 3D" className="cta-qr-img" />
          </div>
          <span className="cta-qr-caption">Scan with your phone camera</span>
        </div>
        <div>
          <span className="cta-badge">Live Production Game</span>
          <h2 className="cta-headline">Ready to Test Your Geography?</h2>
          <p className="cta-description">
            Explore satellite mystery views on a 3D WebGL globe with atmospheric GLSL shaders and real-time multiplayer duels.
          </p>
          <div style={{ marginTop: 20 }}>
            <Ticks items={[
              <><strong>5-Round Solo Mode:</strong> proximity scoring up to 25,000 pts</>,
              <><strong>1v1 Battle Arena:</strong> real-time HP combat with instant invite links</>,
              <><strong>Instant web access:</strong> smooth 60 FPS on mobile and desktop</>,
            ]} />
          </div>
          <div className="cta-actions">
            <a href="https://guess-geo.vercel.app/" target="_blank" rel="noopener noreferrer" className="cta-launch-btn">
              <span>Play GeoGuess 3D</span>
              <span className="cta-btn-arrow">→</span>
            </a>
            <a href="https://guess-geo.vercel.app/" target="_blank" rel="noopener noreferrer" className="cta-url">
              guess-geo.vercel.app ↗
            </a>
          </div>
        </div>
      </div>
    </section>

    </>
  )
}
