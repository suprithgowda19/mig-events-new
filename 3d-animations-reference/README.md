# 3D Graphics & Animation Reference (Extracted & Analyzed via REA)

Inspected from `https://edifyschoolbengaluru.com/` using REA (`reverse-engineer-anything`) methodology.

## Extracted Files (`extracted/`)

- [`extracted/hero3d.js`](extracted/hero3d.js) — Hero text split-character entrance, spring animations, clip-path tagline wipe, idle wave/color-sweep, magnetic pointer repulsion, scroll-linked fade/parallax, and lazy 3D scene loader (`Motion One` + `IntersectionObserver`).
- [`extracted/bg3d.js`](extracted/bg3d.js) — Full-page fixed background `<canvas id="h3d-bg">` controller; pauses while the hero covers the viewport and adapts 3D fog color (`#101f4d` ↔ `#f4f6fb`) as dark/light sections scroll past center.
- [`extracted/scene.min.js`](extracted/scene.min.js) — Bundled **Three.js** (`three/build/three.module.js`) + custom procedural `initScene` builder:
  - `WebGLRenderer` (`ACESFilmicToneMapping`, `RoomEnvironment` IBL via `PMREMGenerator`)
  - Procedural `CanvasTexture` 3D globe (`SphereGeometry(1.7, 64, 40)`) with pulsing orange pin at `12.84°N`, `TorusGeometry` orbital ring, and orbiting satellite sphere
  - 66 floating procedural 3D objects (`block`, `pencil`, `book`, `star`, `ball`, `cap`) distributed from `z = 3` to `z = -132`
  - Scroll-driven camera `z` travel (`12` → `-12`), `pointermove` parallax, adaptive DPR throttling, and off-screen `IntersectionObserver` pause/resume.
- [`extracted/motion.js`](extracted/motion.js) — Bundled **Motion One** (`window.Motion`: `animate`, `scroll`, `stagger`, `spring`, `transform`).
- [`extracted/acc.js`](extracted/acc.js) — Section animations & DOM enhancements:
  - `.h3c__g` Bento gallery `IntersectionObserver` reveal + desktop 3D perspective mouse tilt (`perspective(900px) rotateY/X`)
  - `.h3n` Achievements section `requestAnimationFrame` cubic ease-out counters (`2200ms`) + sequential card pulse
  - `.drs-ps` People Speak horizontal slide track (`6500ms` auto-advance)
  - `.drs-why` staggered reveal (`IntersectionObserver`).
- [`extracted/kit-header.js`](extracted/kit-header.js) — Responsive navigation toggle, mobile bottom bar injection (`Menu` + `Admissions`), and form label/submit enhancements.
- [`extracted/animations.css`](extracted/animations.css) — Extracted `@keyframes` (`h3dSheen`, `h3dPulse`, `h3dDrip`, `drsPhotoScroll`, `h3nd1`, `h3nd2`, `h3ns`, `h3nf`, `h3tm`, `drsIconFloat`, `drsShine`, `drsSlideInUp`, `drsWrFloat`, `drsWrTwinkle`, `move_wave`, `marquee`) and custom section styles.
- [`rea-summary.json`](rea-summary.json) — Summary envelope from `rea-agents@6.7.0 analyze-javascript-application`.

## Adapting for MIG Events & Productions

When redesigning `mig-events-new`:
1. Keep the **exact Motion One + Three.js + CSS architecture** (`hero3d.js` + `bg3d.js` + `scene.min.js` + `acc.js`).
2. Replace Edify's procedural school meshes (`pencil`, `book`, `cap`, `A/B/C` blocks) with **event & production procedural meshes** (e.g., stage spotlights, trusses/lighting rigs, clapperboards, sound waves, stars, or MIG-branded cubes + globe/Bengaluru pin) while keeping all **MIG Events** exact copy and downloaded assets in `assets/images/`.
