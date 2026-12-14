# Service animations (Phase 2+)

Drop a module named after a service's `animation` id (see `src/data/services.js`) here, for example `seo.jsx`.
It must default-export a React component that fills its parent (`position:absolute; inset:0`) and releases everything it creates on unmount
(GSAP timelines, observers, renderers, geometries, materials, textures). `ServiceVisual` loads it with `import.meta.glob`, so each file becomes
its own chunk that is requested only on that service's page; the static image shows until it renders and if it fails.
