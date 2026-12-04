import { SoloDemo } from './SoloDemo'

export function SlidesContent() {
  return (
    <>


    {/* ============================================================= */}
    {/* SLIDE 1: Title Slide (Fullscreen Overview) */}
    {/* ============================================================= */}
    <section className="slide hero-slide active" data-part="intro" data-speaker="Project Introduction">
      <div className="hero-globe-bg" aria-hidden="true">
        <div className="hero-globe-canvas" data-globe-mount="true" aria-label="3D globe preview"></div>
      </div>
      <div className="hero-copy hero-copy-front">
        <div className="hero-overline">WebGL ? Three.js ? Academic Project</div>
        <h1 className="hero-main-title">GeoGuess <span className="hero-title-gradient">Globe 3D</span></h1>
        <p className="hero-sub-text">
          An interactive 3D geography game where players explore satellite photos, place a guess on the globe, and score by proximity.
        </p>
      </div>

      <div className="team-cards-row">
        <div className="team-card m1">
          <span className="member-title">Mallahi Mohammed</span>
          <span className="member-role-title">Game Logic & Modes</span>
          <p className="member-desc">5-Round Solo Loop ? 1v1 Arena Rules ? Persistence</p>
        </div>

        <div className="team-card m2">
          <span className="member-title">Sayerh Abdelhak</span>
          <span className="member-role-title">3D Globe & WebGL</span>
          <p className="member-desc">Three.js Core ? Multi-Textures ? GLSL Rim Lighting</p>
        </div>

        <div className="team-card m3">
          <span className="member-title">Azzahidi Aymen</span>
          <span className="member-role-title">Math, Raycasting & VFX</span>
          <p className="member-desc">Spherical Math ? Haversine Distance ? Cloth Waves</p>
        </div>
      </div>
    </section>

    {/* ============================================================= */}
    {/* SLIDE 2: High-Level System Architecture */}
    {/* ============================================================= */}
    <section className="slide" data-part="intro" data-speaker="Project Overview">
      <div className="slide-header">
        <span className="slide-speaker-tag"><span className="badge-num">Overview</span> System Pipeline</span>
        <h2 className="slide-title">End-to-End Project Architecture</h2>
      </div>

      <div className="slide-body">
        <div className="layout-quad">
          <div className="card">
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px'}}>
              <span className="pill">Presentation Layer</span>
              <span style={{fontSize: '22px'}}>🎮</span>
            </div>
            <h3 style={{marginBottom: '6px'}}>React 19 UI & Client HUD</h3>
            <p>Controls user interactions, navigation, modals, audio triggers, and responsive HUD overlays.</p>
            <ul className="feature-list" style={{marginTop: '8px'}}>
              <li><span className="bullet-check">✔</span> Dynamic mystery photo viewer with high-res lightbox zoom.</li>
              <li><span className="bullet-check">✔</span> Live round timer, animated score counter, and audio soundscapes.
              </li>
            </ul>
          </div>

          <div className="card">
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px'}}>
              <span className="pill green">3D Graphics Core</span>
              <span style={{fontSize: '22px'}}>🌐</span>
            </div>
            <h3 style={{marginBottom: '6px'}}>GlobeEngine (Three.js)</h3>
            <p>Autonomous imperative 3D engine encapsulating scene, camera, lights, models, and interaction.</p>
            <ul className="feature-list" style={{marginTop: '8px'}}>
              <li><span className="bullet-check">✔</span> High-resolution sphere geometry with multi-texture presets.</li>
              <li><span className="bullet-check">✔</span> Smooth touch/mouse orbit controls, pitch, and zoom limits.</li>
            </ul>
          </div>

          <div className="card">
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px'}}>
              <span className="pill yellow">GPU Shader Layer</span>
              <span style={{fontSize: '22px'}}>✨</span>
            </div>
            <h3 style={{marginBottom: '6px'}}>WebGL Canvas & Shaders</h3>
            <p>Hardware-accelerated GPU pipeline powering realistic lighting and visual animations.</p>
            <ul className="feature-list" style={{marginTop: '8px'}}>
              <li><span className="bullet-check">✔</span> Custom GLSL atmospheric rim shader with Fresnel falloff.</li>
              <li><span className="bullet-check">✔</span> Procedural cloth waving on 3D flag pins via vertex displacement.
              </li>
            </ul>
          </div>

          <div className="card">
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px'}}>
              <span className="pill coral">Data & Persistence</span>
              <span style={{fontSize: '22px'}}>💾</span>
            </div>
            <h3 style={{marginBottom: '6px'}}>Accounts, Ranks & Persistence</h3>
            <p>Manages player profiles, high score tracking, leaderboards, and multiplayer duels.</p>
            <ul className="feature-list" style={{marginTop: '8px'}}>
              <li><span className="bullet-check">✔</span> Persistent user profiles, explorer avatars, and personal best
                records.</li>
              <li><span className="bullet-check">✔</span> Global competitive leaderboards and instant 1v1 invite links.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>


    {/* ============================================================= */}
    {/* SLIDE 3: Part 1 - Solo Game Logic (NEW) */}
    {/* ============================================================= */}
    <section className="slide" data-part="1" data-speaker="Mallahi Mohammed: Game Logic">
      <div className="slide-header">
        <span className="slide-speaker-tag"><span className="badge-num">Part 1</span> Mallahi Mohammed ? Solo Game Logic</span>
        <h2 className="slide-title">How the Solo Game Works</h2>
      </div>
      <div className="slide-body">
        <div className="layout-split">
          <div className="card">
            <span className="pill green">Core Loop</span>
            <h3 style={{marginTop: '10px'}}>The player journey (single round)</h3>
            <ul className="feature-list">
              <li><span className="bullet-check">1</span> <strong>See a mystery photo:</strong> A real-world location image is shown with no country/city name.</li>
              <li><span className="bullet-check">2</span> <strong>Investigate clues:</strong> Player looks for language, architecture, roads, landscape, climate, and landmarks.</li>
              <li><span className="bullet-check">3</span> <strong>Place a pin on the 3D globe:</strong> Player rotates/zooms the globe and clicks the suspected location.</li>
              <li><span className="bullet-check">4</span> <strong>Confirm guess:</strong> The guess is locked and the real answer is revealed.</li>
              <li><span className="bullet-check">5</span> <strong>Get score:</strong> Distance between guess and answer is measured; closer guess = more points.</li>
            </ul>
          </div>
          <div className="card">
            <span className="pill">Game Rules</span>
            <h3 style={{marginTop: '10px'}}>Scoring & progression</h3>
            <ul className="feature-list">
              <li><span className="bullet-check">?</span> <strong>5 rounds per game:</strong> Each round uses a different mystery location.</li>
              <li><span className="bullet-check">?</span> <strong>5,000 points max / round:</strong> Total possible score is 25,000.</li>
              <li><span className="bullet-check">?</span> <strong>Distance-based score:</strong> Haversine distance (km) determines how accurate the guess is.</li>
              <li><span className="bullet-check">?</span> <strong>Immediate feedback:</strong> Player sees the real location, distance, and earned points after each round.</li>
              <li><span className="bullet-check">?</span> <strong>Final summary:</strong> After round 5, the game shows total score and performance.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    {/* ============================================================= */}
    {/* SLIDE 4: Part 1 - Solo Gameplay Demo (NEW) */}
    {/* ============================================================= */}
    <section className="slide" data-part="1" data-speaker="Mallahi Mohammed: Gameplay Demo">
      <div className="slide-header">
        <span className="slide-speaker-tag"><span className="badge-num">Part 1</span> Mallahi Mohammed ? Live Gameplay Demo</span>
        <h2 className="slide-title">Solo Round Demo: Guess, Confirm, Reveal</h2>
      </div>
      <div className="slide-body">
        <SoloDemo />
      </div>
    </section>
    {/* ============================================================= */}
    {/* SLIDE 3: Mallahi Mohammed - 5-Round Match Flow & Gameplay */}
    {/* ============================================================= */}
    <section className="slide" data-part="1" data-speaker="Mallahi Mohammed: 5-Round Match">
      <div className="slide-header">
        <span className="slide-speaker-tag"><span className="badge-num">Part 1</span> Mallahi Mohammed ? Core
          Gameplay</span>
        <h2 className="slide-title">5-Round Match Flow & Interactive Guessing</h2>
      </div>

      <div className="slide-body">
        <div className="layout-split">
          <div className="card">
            <h3>🌍 5-Round Solo Exploration</h3>
            <p>
              Each game challenges the explorer across 5 distinct satellite mystery destinations worldwide:
            </p>
            <ul className="feature-list" style={{marginTop: '10px'}}>
              <li><span className="bullet-check">1</span> <strong>Mystery Location:</strong> High-res photo loads with
                lightbox zoom for architectural, terrain, and road clues.</li>
              <li><span className="bullet-check">2</span> <strong>Active 3D Exploration:</strong> Spin, tilt, and zoom the
                3D globe to pinpoint the exact location on Earth.</li>
              <li><span className="bullet-check">3</span> <strong>Pin Lock-in:</strong> Confirm your guess flag; timer
                freezes and controls lock to prevent accidental movement.</li>
              <li><span className="bullet-check">4</span> <strong>Cinematic Reveal:</strong> Camera swoops dynamically to
                the actual location, vaulting a 3D distance arc.</li>
              <li><span className="bullet-check">5</span> <strong>Evaluation & Recap:</strong> Distance calculation in km,
                animated score count-up, and final match report.</li>
            </ul>
          </div>

          <div className="card" style={{background: '#fafcfe'}}>
            <h3>🎯 Precision Proximity Scoring</h3>
            <p>Score scales exponentially with distance up to <strong>5,000 points</strong> per round (25,000 max
              total):</p>
            <ul className="feature-list" style={{marginTop: '10px'}}>
              <li><span className="bullet-check">✔</span> <strong>&lt; 25 km:</strong> 5,000 Points ? Bullseye Tier!
              </li>
              <li><span className="bullet-check">✔</span> <strong>&lt; 250 km:</strong> 4,500 – 4,950 Points ?
                Exceptional Guess</li>
              <li><span className="bullet-check">✔</span> <strong>&lt; 1,000 km:</strong> 3,000 – 4,200 Points ? Great
                Proximity</li>
              <li><span className="bullet-check">✔</span> <strong>&gt; 5,000 km:</strong> Steep score decay</li>
              <li><span className="bullet-check">✔</span> <strong>Performance Badges:</strong> Bronze, Silver, and Gold
                medals awarded at podium finish.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    {/* ============================================================= */}
    {/* SLIDE 4: Mallahi Mohammed - User Accounts, Leaderboards & Persistence */}
    {/* ============================================================= */}
    <section className="slide" data-part="1" data-speaker="Mallahi Mohammed: Accounts & Leaderboard">
      <div className="slide-header">
        <span className="slide-speaker-tag"><span className="badge-num">Part 1</span> Mallahi Mohammed ? Accounts &
          Persistence</span>
        <h2 className="slide-title">User Accounts, Leaderboards & Data Persistence</h2>
      </div>

      <div className="slide-body">
        <div className="layout-triple">
          <div className="card">
            <span className="pill">Player Identity</span>
            <h3 style={{marginTop: '10px'}}>👤 User Accounts & Profiles</h3>
            <p>Player identification and customizable explorer profiles:</p>
            <ul className="feature-list" style={{marginTop: '10px'}}>
              <li><span className="bullet-check">✔</span> <strong>Custom Avatars:</strong> Choose from unique explorer &
                astronaut avatars.</li>
              <li><span className="bullet-check">✔</span> <strong>Personal Statistics:</strong> Tracks games played, win
                rate, high scores, and bullseye rate.</li>
              <li><span className="bullet-check">✔</span> <strong>Pre-Seeded Users:</strong> Instant access via pre-seeded
                test accounts.</li>
            </ul>
          </div>

          <div className="card">
            <span className="pill green">Data Storage</span>
            <h3 style={{marginTop: '10px'}}>💾 Persistence of Data</h3>
            <p>Reliable state saving across browsing sessions:</p>
            <ul className="feature-list" style={{marginTop: '10px'}}>
              <li><span className="bullet-check">✔</span> <strong>Match History:</strong> Completed match scores
                automatically saved to database.</li>
              <li><span className="bullet-check">✔</span> <strong>Session Persistence:</strong> Players remain securely
                signed in across browser visits.</li>
              <li><span className="bullet-check">✔</span> <strong>Preference Storage:</strong> Saves favorite globe texture
                preset and audio volume.</li>
            </ul>
          </div>

          <div className="card">
            <span className="pill yellow">Rankings</span>
            <h3 style={{marginTop: '10px'}}>🏆 Global Leaderboard</h3>
            <p>Competitive ladder celebrating the top geography explorers:</p>
            <ul className="feature-list" style={{marginTop: '10px'}}>
              <li><span className="bullet-check">✔</span> <strong>Live Standings:</strong> Real-time ranked ladder showing
                top scores worldwide.</li>
              <li><span className="bullet-check">✔</span> <strong>Podium Rankings:</strong> Highlights gold, silver, and
                bronze championship ranks.</li>
              <li><span className="bullet-check">✔</span> <strong>Instant Sync:</strong> Leaderboard updates immediately
                after completing a match.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    {/* ============================================================= */}
    {/* SLIDE 5: Mallahi Mohammed - Multiplayer 1v1 Battle Arena */}
    {/* ============================================================= */}
    <section className="slide" data-part="1" data-speaker="Mallahi Mohammed: 1v1 Arena">
      <div className="slide-header">
        <span className="slide-speaker-tag"><span className="badge-num">Part 1</span> Mallahi Mohammed ? Multiplayer
          Duels</span>
        <h2 className="slide-title">1v1 Battle Arena & Competitive Multiplayer</h2>
      </div>

      <div className="slide-body">
        <div className="stat-row">
          <div className="stat-box">
            <span className="stat-val coral">5,000 HP</span>
            <span className="stat-label">Starting Health Pool</span>
          </div>
          <div className="stat-box">
            <span className="stat-val yellow">15s</span>
            <span className="stat-label">Turn Countdown Timer</span>
          </div>
          <div className="stat-box">
            <span className="stat-val green">1.0x ? 1.5x</span>
            <span className="stat-label">Pressure Multiplier</span>
          </div>
          <div className="stat-box">
            <span className="stat-val">Δ Distance</span>
            <span className="stat-label">HP Damage Inflicted</span>
          </div>
        </div>

        <div className="layout-split">
          <div className="card">
            <h3>⚔️ Real-Time Combat & Health Rules</h3>
            <p>
              Two explorers clash head-to-head on identical mystery locations. Proximity dictates survival:
            </p>
            <ul className="feature-list" style={{marginTop: '10px'}}>
              <li><span className="bullet-check">✔</span> <strong>Distance Delta Damage:</strong> Whichever player is
                further takes damage equal to the difference in kilometers: <strong>|Dist<sub>P1</sub> ?
                  Dist<sub>P2</sub>| ? Multiplier</strong>.</li>
              <li><span className="bullet-check">✔</span> <strong>15-Second Turn Timer:</strong> Rapid decision-making.
                Failing to lock in defaults to the antipodal point (maximum distance penalty).</li>
              <li><span className="bullet-check">✔</span> <strong>Sudden Death:</strong> Damage escalates to 1.5x in Round
                4+ to force aggressive, thrilling endgame finishes.</li>
            </ul>
          </div>

          <div className="card" style={{background: '#fafcfe'}}>
            <h3>🌐 Matchmaking & Opponents</h3>
            <p>
              Jump into battle against friends or practice against intelligent bots:
            </p>
            <ul className="feature-list" style={{marginTop: '10px'}}>
              <li><span className="bullet-check">✔</span> <strong>1-Click Friend Invites:</strong> Share a `/invite/[uuid]`
                link with any friend for instant 1v1 lobby entry.</li>
              <li><span className="bullet-check">✔</span> <strong>Synchronized Rounds:</strong> Both competitors explore the
                exact same satellite mystery photos in identical sequence.</li>
              <li><span className="bullet-check">✔</span> <strong>AI Bot Sparring:</strong> Practice against 3 bot tiers
                (Casual, Master, Grandmaster).</li>
              <li><span className="bullet-check">✔</span> <strong>Victory Screen:</strong> Match concludes when a player
                reaches 0 HP, presenting battle stats and rematch options.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    {/* ============================================================= */}
    {/* SLIDE 6: Sayerh Abdelhak - Three.js WebGL Pipeline */}
    {/* ============================================================= */}
    <section className="slide" data-part="2" data-speaker="Sayerh Abdelhak: WebGL Scene">
      <div className="slide-header">
        <span className="slide-speaker-tag"><span className="badge-num">Part 2</span> Sayerh Abdelhak ? Three.js Graphics
          Pipeline</span>
        <h2 className="slide-title">WebGL Scene Setup & Camera Rigging</h2>
      </div>

      <div className="slide-body">
        <div className="layout-split">
          <div className="card">
            <h3>🎮 Three.js Rendering Configuration</h3>
            <p>
              The renderer is configured for maximum visual fidelity and optimal GPU resource management:
            </p>
            <ul className="feature-list" style={{marginTop: '14px'}}>
              <li><span className="bullet-check">✔</span> <strong>ACES Filmic Tone Mapping:</strong> Simulates high dynamic
                range (HDR) film response to avoid blown-out highlights.</li>
              <li><span className="bullet-check">✔</span> <strong>Clamped DPR:</strong> `Math.min(devicePixelRatio, 2)`
                prevents 3x/4x mobile screens from dropping frames.</li>
              <li><span className="bullet-check">✔</span> <strong>SRGB Color Space:</strong> Ensures texture colors render
                true-to-life without gamma degradation.</li>
            </ul>
          </div>

          <div className="code-box">
            <span className="com">// Three.js WebGLRenderer Setup</span>
            <span className="kw">this</span>.renderer = <span className="kw">new</span> THREE.<span
              className="fn">WebGLRenderer</span>(&#123;
            antialias: <span className="kw">true</span>,
            alpha: <span className="kw">true</span>,
            powerPreference: <span className="str">'high-performance'</span>,
            &#125;)
            <span className="kw">this</span>.renderer.<span className="fn">setPixelRatio</span>(
            Math.<span className="fn">min</span>(window.devicePixelRatio || <span className="num">1</span>, <span
              className="num">2</span>)
            )
            <span className="kw">this</span>.renderer.outputColorSpace = THREE.SRGBColorSpace
            <span className="kw">this</span>.renderer.toneMapping = THREE.ACESFilmicToneMapping
            <span className="kw">this</span>.renderer.toneMappingExposure = <span className="num">1.18</span>
          </div>
        </div>
      </div>
    </section>

    {/* ============================================================= */}
    {/* SLIDE 7: Sayerh Abdelhak - Globe Model & Texture Presets */}
    {/* ============================================================= */}
    <section className="slide" data-part="2" data-speaker="Sayerh Abdelhak: Globe Textures">
      <div className="slide-header">
        <span className="slide-speaker-tag"><span className="badge-num">Part 2</span> Sayerh Abdelhak ? 3D Models &
          Textures</span>
        <h2 className="slide-title">Globe Sphere Geometry & Anisotropic Textures</h2>
      </div>

      <div className="slide-body">
        <div className="banner-card">
          <span className="banner-icon">🌐</span>
          <div>
            <h3>High-Resolution Sphere Geometry</h3>
            <p>Radius of 5.0 units with 72 horizontal and 72 vertical segments (5,184 quads / 10,368 triangles)
              providing seamless curvature at any zoom distance.</p>
          </div>
        </div>

        <div className="layout-triple">
          <div className="card">
            <span className="pill">Preset 1</span>
            <h3 style={{marginTop: '10px'}}>Day Satellite</h3>
            <p>Natural daylight photography with crisp continent vegetation and ocean depth contrasts.</p>
            <ul className="feature-list" style={{marginTop: '10px'}}>
              <li><span className="bullet-check">✔</span> High dynamic range landmasses.</li>
              <li><span className="bullet-check">✔</span> Crisp border visibility for gameplay.</li>
            </ul>
          </div>

          <div className="card">
            <span className="pill green">Preset 2</span>
            <h3 style={{marginTop: '10px'}}>NASA Blue Marble</h3>
            <p>Vibrant azure oceans, lush emerald continents, and high-contrast coastlines.</p>
            <ul className="feature-list" style={{marginTop: '10px'}}>
              <li><span className="bullet-check">✔</span> True orbital photographic palette.</li>
              <li><span className="bullet-check">✔</span> Ocean depth and bathymetry relief.</li>
            </ul>
          </div>

          <div className="card">
            <span className="pill yellow">Preset 3</span>
            <h3 style={{marginTop: '10px'}}>Cartographic Atlas</h3>
            <p>Geographical terrain elevation relief with clean graticule latitude/longitude coordinates.</p>
            <ul className="feature-list" style={{marginTop: '10px'}}>
              <li><span className="bullet-check">✔</span> Illustrated topographical elevation.</li>
              <li><span className="bullet-check">✔</span> Graticule lines for navigation clues.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    {/* ============================================================= */}
    {/* SLIDE 8: Sayerh Abdelhak - Custom GLSL Atmospheric Shader */}
    {/* ============================================================= */}
    <section className="slide" data-part="2" data-speaker="Sayerh Abdelhak: GLSL Shaders">
      <div className="slide-header">
        <span className="slide-speaker-tag"><span className="badge-num">Part 2</span> Sayerh Abdelhak ? Custom GLSL
          Shaders</span>
        <h2 className="slide-title">Atmospheric Glow via Custom GLSL Rim Shader</h2>
      </div>

      <div className="slide-body">
        <div className="layout-split">
          <div className="card">
            <h3>✨ Fresnel Rim Physics</h3>
            <p>
              An inverted outer sphere (scale 1.14x) uses a custom GLSL shader that calculates the angle between vertex
              normals and the camera view vector:
            </p>
            <ul className="feature-list" style={{marginTop: '14px'}}>
              <li><span className="bullet-check">✔</span> <strong>`THREE.BackSide`:</strong> Renders only the outer rim
                shell without obscuring continental maps.</li>
              <li><span className="bullet-check">✔</span> <strong>Additive Blending:</strong> Glow smoothly layers over the
                sky background.</li>
              <li><span className="bullet-check">✔</span> <strong>Exponential Falloff:</strong> Soft $(0.62 - \mathbf&#123;n&#125;
                \cdot \mathbf&#123;v&#125;)^&#123;3.2&#125;$ creates a realistic planetary atmosphere.</li>
            </ul>
          </div>

          <div className="code-box">
            <span className="com">// GLSL Fragment Shader</span>
            <span className="kw">uniform</span> vec3 glowColor;
            <span className="kw">uniform</span> <span className="kw">float</span> intensity;
            <span className="kw">varying</span> vec3 vNormal;

            <span className="kw">void</span> <span className="fn">main</span>() &#123;
            <span className="com">// Dot product between normal and camera gaze</span>
            <span className="kw">float</span> rim = <span className="fn">pow</span>(
            <span className="num">0.62</span> - <span className="fn">dot</span>(vNormal, <span className="fn">vec3</span>(<span
              className="num">0.0</span>, <span className="num">0.0</span>, <span className="num">1.0</span>)),
            <span className="num">3.2</span>
            );
            gl_FragColor = <span className="fn">vec4</span>(glowColor, <span className="num">1.0</span>) *
            <span className="fn">clamp</span>(rim * intensity, <span className="num">0.0</span>, <span className="num">1.0</span>);
            &#125;
          </div>
        </div>
      </div>
    </section>

    {/* ============================================================= */}
    {/* SLIDE 9: Sayerh Abdelhak - 3-Point Lighting Rig */}
    {/* ============================================================= */}
    <section className="slide" data-part="2" data-speaker="Sayerh Abdelhak: Lighting Rig">
      <div className="slide-header">
        <span className="slide-speaker-tag"><span className="badge-num">Part 2</span> Sayerh Abdelhak ? 3D
          Illumination</span>
        <h2 className="slide-title">Multi-Source 3-Point Lighting Rig</h2>
      </div>

      <div className="slide-body">
        <div className="stat-row">
          <div className="card" style={{padding: '14px'}}>
            <span className="pill">Light 1</span>
            <h3 style={{fontSize: '15px', margin: '6px 0 2px'}}>Ambient Light</h3>
            <p style={{fontSize: '12.5px'}}>White fill light (intensity: 1.3) eliminating pitch-black shadows.</p>
          </div>

          <div className="card" style={{padding: '14px'}}>
            <span className="pill green">Light 2</span>
            <h3 style={{fontSize: '15px', margin: '6px 0 2px'}}>Hemisphere Light</h3>
            <p style={{fontSize: '12.5px'}}>Sky/ground gradient (0xffffff / 0xcbe8ff) simulating planetary bounce.</p>
          </div>

          <div className="card" style={{padding: '14px'}}>
            <span className="pill yellow">Light 3</span>
            <h3 style={{fontSize: '15px', margin: '6px 0 2px'}}>Dual Suns</h3>
            <p style={{fontSize: '12.5px'}}>Two opposing directional lights (front & back) keeping both sides lit.</p>
          </div>

          <div className="card" style={{padding: '14px'}}>
            <span className="pill coral">Light 4</span>
            <h3 style={{fontSize: '15px', margin: '6px 0 2px'}}>Camera Headlight</h3>
            <p style={{fontSize: '12.5px'}}>Directional light mounted to camera so user gaze is always illuminated.</p>
          </div>
        </div>

        <div className="card" style={{background: '#fafcfe'}}>
          <h3>🎯 Visual Goal</h3>
          <p>
            In real astrophysics, one hemisphere of Earth is always plunged into darkness. In an educational game,
            players must rotate freely to inspect geography without continents disappearing into black silhouettes.
          </p>
          <ul className="feature-list" style={{marginTop: '14px'}}>
            <li><span className="bullet-check">✔</span> Consistent 360? visibility for all continents, islands, and
              borders.</li>
            <li><span className="bullet-check">✔</span> High dynamic contrast highlighting mountain ridges and ocean
              trenches.</li>
            <li><span className="bullet-check">✔</span> Soft directional specularity giving the ocean water a realistic
              liquid sheen.</li>
          </ul>
        </div>
      </div>
    </section>

    {/* ============================================================= */}
    {/* SLIDE 10: Azzahidi Aymen - Spherical Coordinates & Math */}
    {/* ============================================================= */}
    <section className="slide" data-part="3" data-speaker="Azzahidi Aymen: Spherical Math">
      <div className="slide-header">
        <span className="slide-speaker-tag"><span className="badge-num">Part 3</span> Azzahidi Aymen ? Spherical
          Mathematics</span>
        <h2 className="slide-title">Converting Latitude & Longitude to 3D Cartesian Space</h2>
      </div>

      <div className="slide-body">
        <div className="layout-split">
          <div className="card">
            <h3>📐 Spherical Coordinate Transformation</h3>
            <p>
              Spherical trigonometry translates polar angle $\phi$ (latitude) and azimuthal angle $\theta$ (longitude)
              to 3D $(x, y, z)$ on the globe:
            </p>
            <div className="code-box" style={{marginTop: '12px', height: '260px'}}>
              <span className="kw">export function</span> <span className="fn">latLonToVector3</span>(lat, lon, radius) &#123;
              <span className="kw">const</span> phi = THREE.MathUtils.<span className="fn">degToRad</span>(<span
                className="num">90</span> - lat)
              <span className="kw">const</span> theta = THREE.MathUtils.<span className="fn">degToRad</span>(lon + <span
                className="num">180</span>)

              <span className="kw">return new</span> THREE.<span className="fn">Vector3</span>(
              -radius * Math.<span className="fn">sin</span>(phi) * Math.<span className="fn">cos</span>(theta),
              radius * Math.<span className="fn">cos</span>(phi),
              radius * Math.<span className="fn">sin</span>(phi) * Math.<span className="fn">sin</span>(theta)
              )
              &#125;
            </div>
          </div>

          <div className="card" style={{background: '#fafcfe'}}>
            <h3>🧭 Inverse Vector3 to Lat/Lon</h3>
            <p>When the user clicks the 3D globe, the inverse function extracts real-world geographical coordinates:</p>
            <div className="code-box" style={{marginTop: '10px', height: '160px'}}>
              <span className="kw">const</span> lat = <span className="num">90</span> - radToDeg(Math.<span
                className="fn">acos</span>(p.y))
              <span className="kw">let</span> lon = radToDeg(Math.<span className="fn">atan2</span>(p.z, -p.x)) - <span
                className="num">180</span>
              <span className="kw">if</span> (lon &lt; -<span className="num">180</span>) lon += <span className="num">360</span>
            </div>
            <ul className="feature-list" style={{marginTop: '12px'}}>
              <li><span className="bullet-check">✔</span> Continuous wrap-around handling at meridian boundaries.</li>
              <li><span className="bullet-check">✔</span> Precision within 0.001 degrees of true geographic position.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    {/* ============================================================= */}
    {/* SLIDE 11: Azzahidi Aymen - Haversine Distance Physics */}
    {/* ============================================================= */}
    <section className="slide" data-part="3" data-speaker="Azzahidi Aymen: Distance Physics">
      <div className="slide-header">
        <span className="slide-speaker-tag"><span className="badge-num">Part 3</span> Azzahidi Aymen ? Geodesic
          Physics</span>
        <h2 className="slide-title">Great-Circle Haversine Formula & Scoring Curve</h2>
      </div>

      <div className="slide-body">
        <div className="layout-split">
          <div className="card">
            <h3>📏 Great-Circle Haversine Equation</h3>
            <p>Computes shortest surface distance over the Earth ($R = 6,371\text&#123; km&#125;$):</p>
            <div className="code-box" style={{marginTop: '12px', height: '150px'}}>
              a = sin²(Δlat/2) + cos(lat₁) ? cos(lat₂) ? sin²(Δlon/2)
              distance = 2 ? R ? arcsin(√a)</div>
            <p style={{marginTop: '14px', fontSize: '13.5px', color: 'var(--ink-soft)'}}>
              Accurate across the International Date Line and Polar regions, avoiding Mercator projection distortions.
            </p>
          </div>

          <div className="card">
            <h3>🎯 Exponential Score Falloff Curve</h3>
            <p>Score decays non-linearly with distance to reward razor-sharp precision:</p>
            <ul className="feature-list" style={{marginTop: '12px'}}>
              <li><span className="bullet-check">✔</span> <strong>&lt; 25 km:</strong> 5,000 Points (Bullseye tier)</li>
              <li><span className="bullet-check">✔</span> <strong>&lt; 500 km:</strong> 4,000 &ndash; 4,800 Points (Great
                guess)</li>
              <li><span className="bullet-check">✔</span> <strong>&lt; 2,000 km:</strong> 2,000 &ndash; 3,500 Points (Decent
                guess)</li>
              <li><span className="bullet-check">✔</span> <strong>&gt; 5,000 km:</strong> Heavy damage dealt in 1v1 battle
                duel</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    {/* ============================================================= */}
    {/* SLIDE 12: Azzahidi Aymen - Raycasting & Surface Pins */}
    {/* ============================================================= */}
    <section className="slide" data-part="3" data-speaker="Azzahidi Aymen: Raycasting & Pins">
      <div className="slide-header">
        <span className="slide-speaker-tag"><span className="badge-num">Part 3</span> Azzahidi Aymen ? Interactions &
          Raycasting</span>
        <h2 className="slide-title">Raycasting & Normal Surface Alignment</h2>
      </div>

      <div className="slide-body">
        <div className="layout-split">
          <div className="card">
            <h3>🎯 Screen-to-World Raycasting</h3>
            <p>
              Transforms pointer coordinates into a 3D ray through the perspective frustum:
            </p>
            <div className="code-box" style={{marginTop: '10px', height: '280px'}}>
              <span className="kw">this</span>.raycaster.<span className="fn">setFromCamera</span>(<span
                className="kw">this</span>.pointer, <span className="kw">this</span>.camera)
              <span className="kw">const</span> hits = <span className="kw">this</span>.raycaster.<span
                className="fn">intersectObject</span>(<span className="kw">this</span>.globe)

              <span className="kw">if</span> (hits.length &gt; <span className="num">0</span>) &#123;
              <span className="kw">const</span> point = hits[<span className="num">0</span>].point
              flag.position.<span className="fn">copy</span>(point)
              <span className="com">// Align flag pole to sphere surface normal</span>
              flag.quaternion.<span className="fn">setFromUnitVectors</span>(
              Y_AXIS, point.<span className="fn">clone</span>().<span className="fn">normalize</span>()
              )
              &#125;
            </div>
          </div>

          <div className="card">
            <h3>🚩 Composite 3D Flag Mesh</h3>
            <p>Built from 4 modular Three.js primitives:</p>
            <ul className="feature-list" style={{marginTop: '12px'}}>
              <li><span className="bullet-check">✔</span> <strong>Pole:</strong> `CylinderGeometry(0.024, 0.024, 1.0, 8)`
              </li>
              <li><span className="bullet-check">✔</span> <strong>Finial Ball:</strong> `SphereGeometry(0.055, 14, 14)`</li>
              <li><span className="bullet-check">✔</span> <strong>Cloth:</strong> `PlaneGeometry(0.66, 0.42, 12, 5)`</li>
              <li><span className="bullet-check">✔</span> <strong>Base Ring:</strong> `RingGeometry(0.11, 0.145, 36)`</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    {/* ============================================================= */}
    {/* SLIDE 13: Azzahidi Aymen - Procedural Cloth Wave Animation */}
    {/* ============================================================= */}
    <section className="slide" data-part="3" data-speaker="Azzahidi Aymen: Cloth Waves">
      <div className="slide-header">
        <span className="slide-speaker-tag"><span className="badge-num">Part 3</span> Azzahidi Aymen ? Procedural
          Animation</span>
        <h2 className="slide-title">Real-Time Procedural Cloth Wave Animation</h2>
      </div>

      <div className="slide-body">
        <div className="banner-card">
          <span className="banner-icon">🚩</span>
          <div>
            <h3>Dynamic Vertex Mesh Displacement</h3>
            <p>Every frame of the requestAnimationFrame loop, each vertex of the 12?5 subdivided cloth mesh is
              displaced dynamically along the Z-axis using traveling sine waves:</p>
          </div>
        </div>

        <div className="card">
          <div className="code-box">
            <span className="kw">function</span> <span className="fn">waveFlag</span>(flag, time) &#123;
            <span className="kw">const</span> pos = flag.userData.cloth.geometry.attributes.position

            <span className="kw">for</span> (<span className="kw">let</span> i = <span className="num">0</span>; i &lt; pos.count; i++)
              &#123; <span className="kw">const</span> x = pos.<span className="fn">getX</span>(i)
              <span className="com">// Propagating wave: amplitude scales with distance from pole (x / FLAG_W)</span>
              <span className="kw">const</span> z = Math.<span className="fn">sin</span>(x * <span className="num">11</span> - time
              * <span className="num">5.5</span>) * <span className="num">0.05</span> * (x / FLAG_W)
              pos.<span className="fn">setZ</span>(i, z)
              &#125;

              pos.needsUpdate = <span className="kw">true</span>
              geometry.<span className="fn">computeVertexNormals</span>()
              &#125;
          </div>
        </div>
      </div>
    </section>

    {/* ============================================================= */}
    {/* SLIDE 14: Azzahidi Aymen - 3D Geodesic Arcs & Camera Flights */}
    {/* ============================================================= */}
    <section className="slide" data-part="3" data-speaker="Azzahidi Aymen: 3D Arcs & Camera">
      <div className="slide-header">
        <span className="slide-speaker-tag"><span className="badge-num">Part 3</span> Azzahidi Aymen ? Visual Effects &
          Camera</span>
        <h2 className="slide-title">Geodesic 3D Arcs & Adaptive Camera Reveal</h2>
      </div>

      <div className="slide-body">
        <div className="layout-split">
          <div className="card">
            <h3>🌈 Elevated Catmull-Rom Arcs</h3>
            <p>Interpolates points along the sphere surface and elevates them into a vaulting 3D tube:</p>
            <div className="code-box" style={{marginTop: '10px', height: '260px'}}>
              <span className="kw">const</span> points = []
              <span className="kw">for</span> (<span className="kw">let</span> i = <span className="num">0</span>; i &lt;= <span
                className="num">64</span>; i++) &#123;
                <span className="kw">const</span> t = i / <span className="num">64</span>
                <span className="kw">const</span> p = start.<span className="fn">clone</span>().<span
                  className="fn">lerp</span>(end, t).<span className="fn">normalize</span>()
                .<span className="fn">multiplyScalar</span>(GLOBE_RADIUS + Math.<span className="fn">sin</span>(Math.PI * t) *
                height)
                points.<span className="fn">push</span>(p)
                &#125;
                <span className="kw">const</span> curve = <span className="kw">new</span> THREE.<span
                  className="fn">CatmullRomCurve3</span>(points)
                <span className="kw">const</span> tube = <span className="kw">new</span> THREE.<span
                  className="fn">TubeGeometry</span>(curve, <span className="num">90</span>, <span className="num">0.038</span>,
                <span className="num">8</span>)
            </div>
          </div>

          <div className="card">
            <h3>🎬 Cinematic Camera Flight</h3>
            <ul className="feature-list" style={{marginTop: '8px'}}>
              <li><span className="bullet-check">✔</span> <strong>SLERP Arc Interpolation:</strong> Smoothly orbits toward
                the midpoint between pins.</li>
              <li><span className="bullet-check">✔</span> <strong>Adaptive Distance Framing:</strong> Camera automatically
                zooms out for distant guesses (up to 20,000 km) to frame both pins in view.</li>
              <li><span className="bullet-check">✔</span> <strong>Multiplayer Triangulation:</strong> Simultaneously
                highlights Player 1, Player 2, and the Answer pin.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    {/* ============================================================= */}
    {/* SLIDE 15: Tech Stack & Performance Summary */}
    {/* ============================================================= */}
    <section className="slide" data-part="conclusion" data-speaker="Project Summary">
      <div className="slide-header">
        <span className="slide-speaker-tag"><span className="badge-num">Summary</span> Technical Highlights</span>
        <h2 className="slide-title">Technology Stack & Key Features Summary</h2>
      </div>

      <div className="slide-body">
        <div className="stat-row">
          <div className="stat-box">
            <span className="stat-val green">Three.js</span>
            <span className="stat-label">v0.187 WebGL2</span>
          </div>
          <div className="stat-box">
            <span className="stat-val">React 19</span>
            <span className="stat-label">Concurrent Mode</span>
          </div>
          <div className="stat-box">
            <span className="stat-val yellow">Full-Stack</span>
            <span className="stat-label">Modern Web App</span>
          </div>
          <div className="stat-box">
            <span className="stat-val coral">60 FPS</span>
            <span className="stat-label">Hardware Accelerated</span>
          </div>
        </div>

        <div className="layout-split">
          <div className="card">
            <h3>🎮 Core Gameplay Highlights</h3>
            <ul className="feature-list" style={{marginTop: '10px'}}>
              <li><span className="bullet-check">✔</span> <strong>5-Round Solo Mode:</strong> Proximity scoring up to 25,000
                points with accuracy tiers.</li>
              <li><span className="bullet-check">✔</span> <strong>1v1 Battle Arena:</strong> 5,000 HP combat, 15s turn
                timer, and distance delta damage.</li>
              <li><span className="bullet-check">✔</span> <strong>Accounts & Leaderboards:</strong> Persistent player
                profiles, stats, and live rankings.</li>
              <li><span className="bullet-check">✔</span> <strong>Instant Invites:</strong> Shareable `/invite/[uuid]`
                challenge links for 1-click matches.</li>
            </ul>
          </div>

          <div className="card" style={{background: '#fafcfe'}}>
            <h3>🌐 3D Graphics & Engineering</h3>
            <ul className="feature-list" style={{marginTop: '10px'}}>
              <li><span className="bullet-check">✔</span> <strong>High-Fidelity 3D Globe:</strong> Decoupled Three.js engine
                maintaining smooth 60 FPS.</li>
              <li><span className="bullet-check">✔</span> <strong>Spherical Math:</strong> Trigonometric conversions &
                Haversine geodesic distance physics.</li>
              <li><span className="bullet-check">✔</span> <strong>Custom GLSL Shaders:</strong> Atmospheric rim glow and
                procedural waving flag cloth.</li>
              <li><span className="bullet-check">✔</span> <strong>Cinematic VFX:</strong> Vaulting 3D Catmull-Rom arcs and
                dynamic camera flight orbits.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    {/* ============================================================= */}
    {/* SLIDE 16: Closing & Q&A Slide */}
    {/* ============================================================= */}
    <section className="slide hero-slide" data-part="conclusion" data-speaker="Q&A & Demo">
      <div className="hero-overline">WebGL ? Project Demonstration</div>
      <h2 className="hero-main-title">Thank You! Any <span className="hero-title-gradient">Questions?</span></h2>
      <p className="hero-sub-text">
        Interactive 3D WebGL Globe ? Fullstack Next.js ? Scan or click below to play live
      </p>

      <div className="cta-showcase-card">
        <div className="cta-qr-col">
          <div className="cta-qr-box">
            <img
              src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAPAAAADwAQMAAAAEm3vRAAAABlBMVEX///8AAABVwtN+AAAACXBIWXMAAA7EAAAOxAGVKw4bAAABXElEQVRYhe2YsRHCMAxFzblwmRE8SkZLRvMoHoEyRQ6hL8kGDiigtKwiBD9XOv0vRSHM+CdWkrjJn0wHfvSIzqFxwUG8Bdr5dZGbtOMs+caZ8xMla2vtN4muEwM/VdDET1nbyoqzb0n1hpvGqLD1fJfgaFiLRL0lW1oeheMVP2IjxiFaU3oLX1iydkY8S0AnOi8EPdXl8Ix5WFEXwc3KT77JmG86xzasiPtek+mL6tI0Nijm/iKX4LPiLVY4arluMZ9JJ4K3mIjEfZvl+sRQTsIbZ43H2NRmlG49TnGBi/SsHfFVY65xRNYwzqFBk4ksjY6D+KzoqTVjmVGCY9xDRWTzmjZjx3jV4tEvHSySbHmS34Z/X7ggOc1nUVeWtcU5zrYx2VsGVWNknWh4TEVGN3jLLhfPiftqQD72ZLhNvrGJSLbQoW9M6qcltSOsmrJiQgVhNUC9mJziGb/HHfyed/QEahEmAAAAAElFTkSuQmCC"
              alt="Scan QR code to play GeoGuess Globe 3D" className="cta-qr-img" />
          </div>
          <span className="cta-qr-caption">Scan with phone camera</span>
        </div>

        <div className="cta-content-col">
          <span className="cta-badge">Live Production Game</span>
          <h3 className="cta-headline">Ready to Test Your Geography?</h3>
          <p className="cta-description">
            Explore satellite mystery views on a 3D WebGL globe with atmospheric GLSL shaders and real-time multiplayer duels.
          </p>

          <ul className="cta-features-list">
            <li><span className="bullet-check">✔</span> <strong>5-Round Solo Mode:</strong> Proximity distance scoring up to 25,000 pts</li>
            <li><span className="bullet-check">✔</span> <strong>1v1 Battle Arena:</strong> Real-time HP combat with instant invite links</li>
            <li><span className="bullet-check">✔</span> <strong>Instant Web Access:</strong> Smooth 60 FPS on mobile and desktop browsers</li>
          </ul>

          <div className="cta-actions-row">
            <a href="https://guess-geo.vercel.app/" target="_blank" rel="noopener noreferrer" className="cta-launch-btn">
              <span>Play GeoGuess 3D</span>
              <span className="cta-btn-arrow">?</span>
            </a>
            <a href="https://guess-geo.vercel.app/" target="_blank" rel="noopener noreferrer" className="cta-url-subtext">
              guess-geo.vercel.app ↗
            </a>
          </div>
        </div>
      </div>
    </section>

  
    </>
  )
}
