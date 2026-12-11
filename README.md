# Hello Pixel Media: orbit hero prototype

**To view it, run `npm run dev` and open http://localhost:5173.** It is a React + Vite app; three.js, lil-gui and the fonts are bundled locally, so it needs no internet connection.

## Editing

```
npm install        # once
npm run dev        # http://localhost:5173, reloads on save
npm run build      # production build into dist/
npm run preview    # serve dist/ at http://localhost:4173
```

## Folder

```
index.html                 Vite entry
vite.config.js             dev server 127.0.0.1:5173, preview 127.0.0.1:4173
public/fonts/              Instrument Sans woff2 400-700, OFL
src/scene/createHeroScene.jsx, App.jsx      entry and page composition
src/layout/AppLayout.jsx   shared shell; `background` prop reserved for a persistent animated background
src/components/            AeroBackground, Nav, Hero, About/Services/Process/Clients/Reviews/Blog sections, ClosingCta, Footer, TunePanel, HeroScene (mounts the scene)
src/components/reactbits/  official React Bits sources (AeroShards, LogoLoop)
src/data/                  site, services, process, clients, reviews, posts content
public/clients/            client logos (temporary) + SOURCES.md
src/scene/createHeroScene.js   the whole Three.js scene and playground, with dispose()
src/scene/icon-paths.json  brand SVG paths from Simple Icons (CC0)
src/styles/                global, hero, sections, tune CSS (unchanged from the original page)
tools/screenshot.py        Playwright: desktop and phone screenshots into shots/
reference.png              original reference image
```

## Where things are in src/scene/createHeroScene.js

| Section | What it does |
|---|---|
| `DEFAULTS` | The full config. Paste JSON from the playground's "Copy config as JSON" button here. |
| `buildProceduralLaptop()` | The laptop. To swap in a GLB, return `{group, lid, screen, screenAnchor}` from a loader instead. `screenAnchor` is an Object3D at the screen centre whose +z axis points out of the screen. |
| `drawScreen()` | The screen content: the pixel "P" mark that gathers, holds and scatters on a 9-second cycle. |
| `LAYERS` | Inner, middle and outer orbits: tilt, node angle, period, tile size, bob, height. |
| `DEFS`, `PRIORITY` | Which tile sits on which layer, its brand colours, and which tiles drop out first when you lower the icon count. |
| `drawGlyph()`, `drawFace()` | Tile artwork. LinkedIn is hand-drawn because Simple Icons doesn't include it. |
| `RINGS` | The three light trails. They are shader-driven, and travelling highlights run along them. |
| Particles | Drifting dust and bokeh, square pixels emitted from the screen, glossy spheres, crystal fragments, optional coins. |
| `step()` | The per-frame update: camera, laptop, orbits, the text keep-out zone, cursor push, scroll dispersal. |
| Playground | lil-gui panel set up at the bottom of the file. |

## Behaviour already built in

- Entrance of about 1.8 seconds. The HTML headline and buttons are visible and usable from the first frame.
- Damped cursor parallax, with each layer moving at a different rate. Tiles near the cursor move out of the way.
- Scroll dispersal that reverses on scroll-up, without hijacking scrolling.
- Tiles fade when they pass behind the headline or navigation.
- Rendering pauses when the hero is offscreen or the tab is hidden.
- `prefers-reduced-motion` gets a still frame.
- Phones get a lower pixel ratio and fewer icons and particles.

## Next steps (from the proposal)

1. Tune the look in the playground and paste the JSON into `DEFAULTS` in `src/scene/createHeroScene.js`.
2. (Done) Ported to React + Vite. The scene is still imperative Three.js; React Three Fiber and TypeScript are optional later steps.
3. Add lazy loading behind a poster image, a no-WebGL fallback image, and clean-up on unmount.
4. Review each platform's brand guidelines before using their logos in production.
