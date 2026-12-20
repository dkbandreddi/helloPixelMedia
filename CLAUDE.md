# Hello Pixel Media orbit hero

Hero animation site, now React + Vite (JavaScript). Read `README.md` first: it maps the code.

- Commands: `npm install`, `npm run dev` (http://localhost:5173, localhost only, live reload), `npm run build` (output in `dist/`), `npm run preview` (http://localhost:4173), `npm run build:static` (build + static prerender of published service pages, sitemap, robots, .htaccess; see `docs/ROUTING.md`, Stage 7).
- The Three.js scene lives in `src/scene/createHeroScene.js` and is mounted by `src/components/HeroScene.jsx`. `createHeroScene()` returns `{ dispose }`; any new listener, observer, loop or GPU resource must be released there.
- `dist/` is a normal Vite build and needs a server (it no longer opens from `file://`).
- Keep `three` pinned to exact versions (three 0.170.0): a different three can change tone mapping and the look.
- Visual check: with the dev server running, `python3 tools/screenshot.py` (needs Playwright), then look at `shots/*.png`.
- Approved direction so far: dark cinematic default, platform colours on the tiles, procedural laptop (swappable for a GLB through `buildProceduralLaptop()`), no GSAP, coins off by default, the pixel "P" screen signature.
- Brief rules to keep: don't invent statistics or results; keep headline, navigation and CTAs as HTML, never in the canvas; respect prefers-reduced-motion; don't add animation libraries without a clear reason.
- Installed on purpose: `vgpu` 0.3.1 (needed by React Bits Aero Shards) and two React Bits sources copied into `src/components/reactbits/` (AeroShards, LogoLoop, plus MaskedHeading). `puppeteer-core` (dev only, for Hallmark's rendered checks; it downloads no browser and uses the installed Chrome). Not installed at present: Tailwind, motion, shadcn runtime deps (allowed in principle under the dependency policy below, not required so far). `react-router` 8.5.4 is installed on purpose (approved for the multi-page service architecture; see `docs/ROUTING.md`). The homepage is one scrolling page at `/`; service pages are `/services` and `/services/:slug`.

## React Bits integration

- React Bits is available through the configured shadcn MCP server, using the `@react-bits` registry (see `components.json`).
- Use the MCP server to discover, search and inspect available components.
- Prefer the `-JS-CSS` variants (for example `Aurora-JS-CSS`), because this project uses React, JavaScript and plain CSS.
- If MCP returns only component metadata, get the full source from `https://reactbits.dev/r/{ComponentName}-JS-CSS.json`.
- Before installing a component, inspect its source, dependencies, customization options (props) and cleanup logic.
- Don't fetch registry-wide example responses (`get_item_examples_from_registries` can return megabytes) unless really needed; look up a single item instead.
- Dependency policy (given 2026-12-19, saved in project memory as `dependency-policy`; it replaces the earlier blanket ban). Tailwind CSS, Motion, Lucide React, shadcn/ui, Radix UI, Kokonut UI, Watermelon UI and other well-maintained libraries may be used when a task justifies them. This is not a blanket approval: install only what a task needs; before a significant dependency, check compressed size, tree-shaking, route-specific loading, runtime cost, maintenance, security, licence and overlap with existing code, and report name, version, reason, where used and the measured bundle impact. Tailwind, if ever added, must coexist with the existing CSS (no preflight reset, no override of the Obsidian Violet tokens, Cinzel/Instrument Sans, glass materials, header, footer, service dock, opening, Aero Shards or blog typography). Keep GSAP where it works and never let two animation libraries drive the same element or property. Never commit, push or deploy without explicit approval.
- Preserve the existing Three.js animation and the website's styling.
- Before integrating an animated component, check its WebGL usage (an extra context next to the hero scene), mobile performance, accessibility and `prefers-reduced-motion` support.
- Install only components relevant to the requested design.
- Customize components to match the site's brand identity (lavender and violet palette, Instrument Sans) instead of keeping the default styling.

## Homepage (Midnight Studio direction)

- Sections in order: Hero, About, Services, Process, Clients, Reviews, Blogs, Contact Hub (`ContactHub.jsx`: CSS 3D phone, four contact cards, GSAP choreography in `src/lib/contactFx.js`, data in `src/data/contact.js`), footer. Each is its own component in `src/components/`, fed by data in `src/data/`.
- `AeroBackground` (mounted in `RootLayout`) is the global WebGPU background; with no WebGPU or on error it falls back to a CSS gradient. The hero Three.js canvas is transparent so the shards show through; the hero glow and vignette live in `src/styles/hero.css`.
- Reviews and blog posts are clearly labelled placeholders. Never publish invented reviews, ratings or articles.
- Client logos in `public/clients/` are temporary PDF extractions (see `public/clients/SOURCES.md`).

## Design and development workflow

Use these resources deliberately, not just because they exist. After each stage, report which ones were actually used and what they contributed. Never claim a skill or tool was used unless it was loaded or called.

**For every new section or redesign, in this order:**
1. **Research (only what the section needs).** React Bits through the shadcn MCP (`@react-bits`, `-JS-CSS` variants, see the React Bits section below) for interaction components. Kokonut UI, 21st.dev and Watermelon (all read-only) for layout and interaction references only: most of their code is Tailwind-based, so take structure and ideas, not code. Use `mcp__21st__check` to review UI code you wrote. Don't fetch components "just in case".
2. **Implement** inside the existing system: tokens in `src/styles/tokens.css`, one component per section in `src/components/`, content in `src/data/`. Keep the approved Midnight Studio direction.
3. **Unslop polish.** Load the `unslop` skill and go through its `references/signs.md`. Use polish mode on this site: fix the signs found, keep the palette, type and layout, and put bigger ideas in the report. Don't swap one trend for another.
4. **Hallmark checks.** Load the `hallmark` skill and run its linter as an audit or polish pass, never as a full redesign or theme deal unless asked (that would replace the approved direction).
   - Static: `node ~/.claude/plugins/cache/hallmark/hallmark/2.0.0/hallmark/scripts/sloplint.mjs src/styles/*.css src/components/*.jsx index.html --genre atmospheric`
   - Rendered (dev server running): from a scratch folder outside the repo, so `.hallmark/` is not created here: `HALLMARK_PUPPETEER="<project path>" node <skill-dir>/scripts/sloplint.mjs <project css, jsx and index.html> --genre atmospheric --render --url http://localhost:5173/`
   - Fix real findings. Don't change an intentional design decision only to satisfy a rule: record it as a waiver or dismissal in the stamp at the top of `src/styles/tokens.css`, or in the exceptions list below.
5. **Agent Skills.** Read and apply the relevant ones: `frontend-ui-engineering` while building, `accessibility-engineering` before calling a section done, `performance-optimization` before launch and after adding heavy effects (the shards plus the hero are two GPU contexts), `code-review-and-quality` before a milestone.
6. **Browser testing with Playwright** (the existing setup, run in a venv outside the repo): console errors, no horizontal overflow at 320, 390, 768, 1024, 1440 and 1920 px, keyboard tab order, `prefers-reduced-motion`, anchors, and the 15-cycle hero mount/unmount leak check. Inject `axe-core` for accessibility. Playwright's Chromium has no real GPU, so frame rates from it are not representative.
7. **Puppeteer** (`puppeteer-core`) is only for Hallmark's rendered checks. Don't use it for general testing.
8. **Claude Mem and Headroom** work in the background. Search Claude Mem when you need earlier decisions. GetLayers is not authenticated: skip it unless the user says otherwise.

**Known, justified Hallmark exceptions (do not "fix" without asking):**
- Gate 67 (uppercase, letter-spaced labels): the eyebrow labels, hero tagline, step numbers, chips and post meta are part of the approved design system. Hallmark counts these as FAIL; they are intentional.
- Gate 58 (word counts) and the 20-word hero paragraph: the hero and About copy is client-supplied (`copy: verbatim`).
- Gate 19 buzzword "Empower": from the client's mission statement.
- `#8B5CF6`: the client brief's proposed token. Client logos are the original JPEG/PNG artwork (white backgrounds included) on neutral pearl tiles.

## Graphify workflow (project overrides)

Global `~/.claude/CLAUDE.md` defines the graphify commands. The rules below take precedence for this project: use the graph only when it saves effort, and do not rebuild it after every edit.

1. Graphify: architectural discovery, dependency tracing, cross-component debugging, impact analysis.
2. Claude-Mem: history and earlier decisions (why something was built that way).
3. ripgrep and targeted reads: verify what the graph or memory suggests.
4. Skip graph queries for simple, isolated edits (one file, one rule, one string).
5. Never load all of `graph.json` or the whole report; use scoped commands (`def`, `callers`, `query --budget`). Do not rerun the same query.
6. Graph updates: git hooks rebuild it automatically (code only, no LLM, in the background) after `git commit`, a branch switch (`post-checkout`), a merge, and a finished rebase (`post-rewrite`; amends are covered by `post-commit`). They skip during a rebase or merge in progress and when `GRAPHIFY_SKIP_HOOK=1`. Uncommitted work is never picked up automatically, so run `graphify update .` by hand only before a graph query that depends on significant uncommitted architectural changes (new, moved or renamed modules, changed imports). Not after routine edits.
7. Save tokens, never quality: read the source lines you will change.
8. The source code is the final source of truth; if graph and code disagree, the code wins.
9. The graph covers code only (`.graphifyignore` excludes Markdown, docs, `public/`, images, video). CSS and GLSL shaders are not represented adequately either: use ripgrep and targeted reads for them, plus Markdown and documentation.

`graphify-out/` is git-ignored (local, regenerable). `.graphifyignore` is tracked.
