# David Antwi’s portfolio

The homepage pairs a hand-built Three.js robot with a pixel landscape. Scroll or select **Open robot** to unfold the scene into engineering notes. **Explore work** goes straight to projects. Each project has a stable URL, an interactive system blueprint, static HTML and Markdown. Longer case studies also include a table of contents, results and project-specific demos.

## Run locally

Use Node 22.12+ or Node 24 and npm.

```sh
npm ci
npm run dev -- --host localhost --port 5177
```

Open [the portfolio](http://localhost:5177/). Use **⌘K** or **Ctrl+K** to search projects, roles, article text, blueprint components and steps. **1–7** jump between sections and **Escape** dismisses a viewer. The intro skips on input, reduced motion or a deep link to another section. Both `/` and `/#top` play the opening. [Open the drawing board](http://localhost:5177/#now) or browse [all blueprints](http://localhost:5177/#blueprints) and [engineering notes](http://localhost:5177/#notes).

For applications, filter **Selected work** and copy the URL. A direct link shows your name, availability and email above the work. Choose [robotics](http://localhost:5177/?focus=robotics#work), [AI](http://localhost:5177/?focus=ai#work), [products](http://localhost:5177/?focus=product#work), [games](http://localhost:5177/?focus=game#work) or the [case study list](http://localhost:5177/?view=list#work). Each topic includes related short projects below the case studies.

Tap the robot or press **Enter** to say hello. Drag or use the arrow keys to rotate it. Double-click or press **Home** to reset its pose. The replay arrow restarts the sunrise, including a one-time replay with reduced motion enabled. A single frame clock drives the sunrise, robot, progress bar and reveal. Browsers without WebGL play a transparent sequence of the same robot, then show the engineering notes button.

## Add a progress note

Run `npm run note` to list project keys for both short walkthroughs and full case studies. Replace the quoted text below with a public update about what changed, what you measured or what you still need to learn.

```sh
npm run note -- drone-swarm "Your new finding and what you plan to check next."
```

The command changes only `src/data/updates.json`. It uses the local calendar date and keeps the newest entry for each project on the drawing board. Older entries stay under **Earlier updates** and appear in the article’s **Project updates**, static HTML and Markdown. The first entry sets the review date. For work without a project page, add a dated record with `tag`, `text` and an optional `org` directly to the file, newest first.

Progress notes leave the article and its measurements intact. When an experiment changes the conclusion, update the affected chapter, figures, gallery summary and résumé as well. Keep the date and conditions of the earlier trial if they explain why you ran it again. The drone article and drawing board both use the matched flights in `src/data/studies/drone-swarm.js`. Each row of `pairs` follows one outcome with the brake off, each column an outcome with it on.

## Maintain the portfolio

| Editing task | Where to work |
| --- | --- |
| Headline, internships, project status, awards, links and availability | `src/data/profile.js` |
| Article registry, ordered chapters, results, status and diagrams | `src/data/cases.js` and `src/data/studies/<slug>.js` |
| Short project walkthroughs and the helpers that derive connections | `src/data/blueprints/` |
| Reader and interactive blueprints | `src/components/CaseStudy.jsx`, `src/components/ArchDiagram.jsx` and `src/components/blueprint/` |
| Rover, drone and article illustrations | `src/components/DrawingBoard.jsx`, `RoverSketch.jsx`, `DroneSketch.jsx` and `StudyExperiment.jsx` |
| Robot, vines, courier and camera | `src/components/probe.js`, `foliage.js`, `courier.js` and `Sculpture.jsx` |
| Sunrise, landscape and greenhouse | `src/components/Sky.jsx`, `valley.js`, `sunrise.js` and `nursery.js` |
| Landscape and model outlines | `src/components/terrainDrawing.js` and `drawing.js` |
| Palette, typography and section styles | `src/index.css` and `src/styles/` |
| Paired flight results and their interactive chart | `src/data/studies/drone-swarm.js` and `src/components/FlightResults.jsx` |
| Local interactive demos with sample data | `src/replicas/` |
| Static HTML, machine-readable files and sharing metadata | `scripts/agent-files.mjs` and `vite.config.js` |
| Printable résumé | `resume/Antwi_David_Resume.tex`, `public/Antwi_David_Resume.pdf` and `public/resume.png` |

Add a project to `projects` with a stable `slug`, a short description of your contribution, `year`, `category`, `tags` and a clear `stage`. Use public links only. Keep names, inboxes, customer records and internal URLs out of sample data.

For a short walkthrough, add a matching key in one of the modules imported by `src/data/blueprints/index.js`. When the story grows into a longer case study, keep the same slug, move the drawing into the architecture chapter and attach `case: cases[slug]` plus a cover. The numeric `featured` field controls gallery order. Every study is available through the list view. Links such as `/work/drone-swarm#comparison` and `/work/eli#challenge` go directly to a section.

The three entries in `notebook` correspond to the three robot markers and lead the reading index. Keep the résumé source, PDF and preview in sync when changing facts they share.

### Write a short walkthrough

Use `komet` in `src/data/blueprints/apps.js` as a starting point. Keep the overview and the example distinct so both the project URL and a direct `#architecture` link make sense on their own.

- Explain the product in `summary`. Use `ownership` to identify what you built, where collaborators took over, and which version the diagram represents.
- Give the reader a question in `question` and a concrete situation in `intro`. Let the first animation frame (`trace` and `example`) tell them what to follow.
- Use `caption` to answer the question. Name the technical idea after showing why it matters. For public code, link `source` to the relevant lines at a fixed commit.

- Pass `defineBlueprint` a layout, an example, `nodes` and `steps`.
- Use `built(id, sketch, label, tech, detail)` for your work and `part(...)` for other components.
- A step such as `step("Open the file", "The editor receives the selection.", ["input", "editor", "file"])` defines a directed signal and its explanation. Add another triple to show two inputs arriving together. A later step in the opposite direction becomes a reply.
- The helpers produce the same `edges` and `flow` used by full articles. Check both grid layouts and use **My work** to confirm the attribution.

### Write a technical article

Choose one question a reader can answer by the end. If a short walkthrough already answers it, keep that format. A full article earns its length when you can show what you tried, what you observed and how that changed your next decision.

Start with `src/data/studies/eli.js` and register the new file in `src/data/cases.js`. The reader and agent files use the same order. Start with `challenge`, include `architecture` in the main walkthrough and close with `status`. The site collects optional experiments after the conclusion in their original order. Keep existing IDs stable so links to specific chapters keep working.

- Give readers the result, your role, the date range and the limits of the evidence up front. Use `ongoing: true` for current work. The project’s `stage` describes how far it has shipped.
- The reading index pairs the `challenge` title with the project’s `oneLiner`. Introduce the project and its goal again in the opening scene for people arriving directly from a shared article.
- Each item in `results` needs a `value`, a `label` and a `to` matching the chapter that explains it. For example, the drone pilot’s 94.9% links to `solution`, where readers can change the time limit. Use the same chapter ID for a related Experience link via `example: { chapter, label }`. Check who authored a team change before attributing it.
- An `exercise` lets someone try different inputs. Provide a question, three column names and two or more scenarios, each with a button label, table rows, an answer and the reason. The Markdown and static HTML show every scenario.
- Put a comparison, clip or interactive example next to the choice it explains. Use `body` for what to look for and `after` for what you learned. Give each clip a caption, poster and intrinsic width and height. Link to public code at a fixed commit. Distinguish sample data, simulation and actual deployment results.
- Use `optional: true` for a side experiment someone might share separately. Give it its own title and a `kicker` if you know the date. Its direct link opens the note. Read the main story with these notes closed to check that the reasoning still holds. The index links to at most three supporting notes. Use `recommended: true` to choose which ones.
- The drone article replays the first two passes from one simulated flight. The 41 samples in `src/data/flight-trace.js` are relative to the goal and span eight seconds. The adjacent wall sketch is a calculation using the mean position error near the goal. The drone never flew through the wall. Keep the replay, the paired brake experiment and the later camera coverage test separate when updating results.

### Build a blueprint

The architecture chapter opens with an illustrated example. It plays once when the drawing and playback controls come into view. With reduced motion, it waits for **Play**. Drag the slider to follow a signal, or focus it and use the arrow keys to step, **Space** to pause or resume and **Home** to return to the overview. Select any part for its inputs and outputs. **My work** highlights the components you worked on.

- Start with a concrete example in `blueprint.example` and a short heading in `trace`. Use the chapter text to explain the decision the reader can follow through the diagram.
- List `blueprint.nodes` in inspection order. Give each a short `label`, `tech`, `detail` and a `sketch` key from `src/components/blueprint/Sketch.jsx`. A drawing takes a progress value `t` from 0 to 1. Its resting pose is 1.
- Mark the parts you worked on with `mine: true` and summarize your contribution in `blueprint.ownership`.
- Give each directed edge a unique `label` naming the data it carries. If a result travels back along the same connection, give the edge a `reply` label too. See `intentionality.js` for an example.
- Write one `flow` step per exchange. Each step has a short `title`, one or two sentences of `detail` and a `via` array of labels. Use each label once, including replies. Put simultaneous inputs together, as in `via: ["motion", "clearance"]` in the drone study.
- **Copy link** shares the current step. [The drone’s fourth step](http://localhost:5177/work/drone-swarm?step=4#architecture) opens paused where both signals reach the brake. Keep step order stable when updating the story. Static HTML and Markdown include the same ordered explanation.
- Keep component IDs stable. Selecting a part updates the share link, for example `/work/drone-swarm?component=brake#architecture`. The `mine` ID is reserved for the My work view.
- `grid` has three cells per row and `narrow` has two. Separate IDs with spaces. A period leaves a cell empty. Include each component exactly once on each layout and place connected components in adjacent cells, including diagonals.

## Refresh and verify

```sh
npm run cards
npm run verify
npm run test:browser
```

- **cards** launches a temporary local Vite server and uses Chrome to regenerate 1200 × 630 images in `public/og/`. Run this after changing titles, preview copy or demo artwork. Use `npm run cards -- --guides` to refresh only the short project cards.
- Run `node scripts/render-wake.mjs` after changing the robot or its opening poses. It renders 80 transparent frames in 40 paired WebP files in `public/images/wake/` using the same model and light rig as the live shot. Browsers with WebGL skip those files.
- **verify** lints, builds and checks project data, internal links, share cards, diagrams, SEO metadata and generated HTML, Markdown and JSON.
- **test:browser** runs against the built site using local Chrome. It checks the intro, reduced motion, the fallback without WebGL, direct chapter links, keyboard navigation, the index, mobile layouts, demo interactions and automated accessibility rules. It also checks each blueprint step, signal direction, playback, scrubbing, result links and the examples inside each article. For another installed Chromium channel set `CHROME_CHANNEL`.

The Vite plugin serves `/llms.txt`, `/llms-full.txt`, `/resume.md`, `/resume.json`, `/work/<slug>.md`, `/sitemap.xml` and `/robots.txt` in development and writes them to `dist/` at build time. The site never reads local chat history or requires a GitHub account.
