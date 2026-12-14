# David Antwi’s portfolio

The homepage pairs a hand-built Three.js robot with a pixel landscape. Scroll or select **Open robot** to unfold the scene into engineering notes. **Explore work** goes straight to projects. Each project article has its own URL, table of contents, interactive blueprint, static HTML and Markdown version.

## Run locally

Use Node 22.12+ or Node 24 and npm.

```sh
npm ci
npm run dev -- --host localhost --port 5177
```

Open [the portfolio](http://localhost:5177/). Use **⌘K** or **Ctrl+K** to search projects, roles, article text and blueprint components. **1–7** jump between sections and **Escape** dismisses a viewer. The intro skips on input, reduced motion or a deep link to another section. Both `/` and `/#top` play the opening. [Open the drawing board](http://localhost:5177/#now) or [browse all engineering notes](http://localhost:5177/#notes).

Tap the robot or press **Enter** to say hello. Drag or use the arrow keys to rotate it. Double-click or press **Home** to reset its pose. The replay arrow restarts the sunrise, including a one-time replay with reduced motion enabled. A single frame clock drives the sunrise, robot, progress bar and reveal. Browsers without WebGL play a transparent sequence of the same robot, then show the engineering notes button.

## Add a progress note

Run `npm run note` to list project keys. Replace the quoted text below with a public update about what changed, what you measured or what you still need to learn.

```sh
npm run note -- drone-swarm "Your new finding and what you plan to check next."
```

The command changes only `src/data/updates.json`. It uses the local calendar date and keeps the newest entry for each project on the drawing board. Older entries stay under **Earlier updates** and appear in the article’s **Project updates**, static HTML and Markdown. The first entry sets the review date. For work without an article, add a dated record with `tag`, `text` and an optional `org` directly to the file, newest first.

Progress notes leave the article and its measurements intact. When an experiment changes the conclusion, update the affected chapter, figures, gallery summary and résumé as well. For the drone, the chart and drawing board both use the comparison table in `src/data/studies/drone-swarm.js`.

## Maintain the portfolio

| Editing task | Where to work |
| --- | --- |
| Headline, internships, project status, awards, links and availability | `src/data/profile.js` |
| Article registry, ordered chapters, results, status and diagrams | `src/data/cases.js` and `src/data/studies/<slug>.js` |
| Reader and interactive blueprints | `src/components/CaseStudy.jsx` and `src/components/ArchDiagram.jsx` |
| Rover, drone and article illustrations | `src/components/DrawingBoard.jsx`, `RoverSketch.jsx`, `DroneSketch.jsx` and `StudyExperiment.jsx` |
| Robot, vines, courier and camera | `src/components/probe.js`, `foliage.js`, `courier.js` and `Sculpture.jsx` |
| Sunrise, landscape and greenhouse | `src/components/Sky.jsx`, `valley.js`, `sunrise.js` and `nursery.js` |
| Landscape and model outlines | `src/components/terrainDrawing.js` and `drawing.js` |
| Palette, typography and section styles | `src/index.css` and `src/styles/` |
| Paired flight results and their interactive chart | `src/data/studies/drone-swarm.js` and `src/components/FlightResults.jsx` |
| Local interactive demos with sample data | `src/replicas/` |
| Static HTML, machine-readable files and sharing metadata | `scripts/agent-files.mjs` and `vite.config.js` |
| Printable résumé | `resume/Antwi_David_Resume.tex`, `public/Antwi_David_Resume.pdf` and `public/resume.png` |

Add a project to `projects` with a short description of your contribution, `year`, `category`, `tags` and a clear `stage`. A short entry works for an experiment or a work in progress. Use published links only. Keep names, inboxes, customer records and internal URLs out of sample data.

When there’s a problem, a decision and a result to explain, give the project a stable `slug` and attach `case: cases[slug]` plus a cover. The numeric `featured` field controls gallery order. Every study is available through the list view. Links such as `/work/drone-swarm#comparison` and `/work/eli#challenge` go directly to a section.

The three entries in `notebook` correspond to the three robot markers. Keep the résumé source, PDF and preview in sync when changing facts they share.

### Write a technical article

Start with `src/data/studies/eli.js` and register the new file in `src/data/cases.js`. The reader and agent files follow the order of `sections`. Keep existing IDs stable so links to specific chapters keep working.

- Give readers the result, your role, the date range and the limits of the evidence up front. Use `ongoing: true` for current work. The project’s `stage` describes how far it has shipped.
- The `challenge` chapter is also an engineering note. Lead with a concrete question and the observation that made it interesting. The `solution`, `architecture`, `decisions` and `status` chapters can have project-specific titles. Include extra chapters wherever the story needs them.
- A section can include a comparison table, footage, an interactive example or a link into a public repository. Use a GitHub permalink to a specific commit so line references stay accurate. Label sample data, simulation and actual deployment results separately.
- For the architecture chapter, describe the system in plain language before the diagram. List `blueprint.nodes` in walkthrough order. Give each a short `label`, `tech` and `detail`. Use `mine: true` for parts you worked on and write a short `blueprint.ownership` summary of your contribution. Label each directed edge with the data that flows across it.
- Keep component IDs stable. Selecting a part updates the share link, for example `/work/drone-swarm?component=brake#architecture`. The `mine` ID is reserved for the My work view.
- `grid` has three cells per row and `narrow` has two. Separate IDs with spaces. A period leaves a cell empty. Include each component exactly once on each layout and place connected components in adjacent cells, including diagonals.

## Refresh and verify

```sh
npm run cards
npm run verify
npm run test:browser
```

- **cards** launches a temporary local Vite server and uses Chrome to regenerate 1200 × 630 images in `public/og/`. Run this after changing titles, preview copy or demo artwork.
- Run `node scripts/render-wake.mjs` after changing the robot or its opening poses. It renders the transparent fallback in `public/images/wake/` using the same model and light rig as the live shot. Browsers with WebGL skip those files.
- **verify** lints, builds and checks project data, internal links, share cards, diagrams, SEO metadata and generated HTML, Markdown and JSON.
- **test:browser** runs against the built site using local Chrome. It checks the intro, reduced motion, the fallback without WebGL, direct chapter links, keyboard navigation, the index, mobile layouts, demo interactions and automated accessibility rules. For another installed Chromium channel set `CHROME_CHANNEL`.

The Vite plugin serves `/llms.txt`, `/llms-full.txt`, `/resume.md`, `/resume.json`, `/work/<slug>.md`, `/sitemap.xml` and `/robots.txt` in development and writes them to `dist/` at build time. The site never reads local chat history or requires a GitHub account.
