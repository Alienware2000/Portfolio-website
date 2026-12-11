// Case studies for the projects in "Selected work", keyed by project slug.
// Each one follows the same shape so a reader can jump straight to what they care about:
// scope (who did what, when), problem, built, hardPart, results, arch (diagram), decisions.
// Only claim what the repo shows, and only what David built.

export const cases = {
  "benmp-partner-platform": {
    oneLiner: "The partner management platform an international organization runs on: admins at 110+ hubs upload, clean, and manage partner records across 30+ countries.",
    scope: "Software Engineer (part-time volunteer) · Jul 2026 to now",
    problem:
      "BENMP's partners span 30+ countries, but their records lived in spreadsheets kept by hub leaders, with inconsistent names, phone formats, and church lists. The office could not reliably tell who had given, reach partners, or trust the legacy data.",
    built: [
      "The hub portal and a four-step Excel/CSV import wizard: pick columns so headers never matter, fix flagged rows in place, and keep an audit trail of the original file.",
      "Validation that runs identically in the browser and on the server: branch matching against each hub's approved list, country-aware WhatsApp parsing, and a name-and-number identity rule so nobody is overwritten on a name alone.",
      "A data-driven region model (region, hub, branch, partner): adding a country is a seed entry plus an idempotent SQL migration, with no deploy.",
      "Phone-based payment reconciliation, WhatsApp and SMS sending behind swappable provider adapters with preview and explicit confirm, and a read-only assistant where code computes every figure and the model only explains it.",
    ],
    hardPart:
      "Getting clean data from more than a hundred non-technical admins who type phone numbers the way people in their own country do. The first Malawi upload failed row after row because numbers were read as Ghanaian, so a local number could silently become a wrong +233 number. I made the hub's country drive phone parsing, accepted every shape Excel produces (stripped '+', dropped leading 0), and ran the exact same checks in the browser preview and on save, so admins fix rows in place and nothing invalid is ever written.",
    results: [
      { value: "17,000+", label: "partners on the platform" },
      { value: "30+", label: "countries" },
      { value: "110+", label: "regional hubs using it" },
      { value: "26,000+", label: "legacy records archived with zero loss" },
    ],
    decisions: [
      "Regions as data, not code: a new country is a seed entry and an idempotent SQL migration, so the platform grew from Ghana to 30+ countries without a deploy per country.",
      "A partner is matched on name and number together, never name alone, so two people with the same name can't overwrite each other.",
      "Sending goes through swappable provider adapters with a preview, an explicit confirm, and an allowlist, so switching WhatsApp providers never changes how a send is approved.",
    ],
    arch: {
      nodes: [
        { id: "sheets", label: "Hub spreadsheets", tech: "Excel / CSV" },
        { id: "wizard", label: "Import wizard", tech: "Next.js", mine: true },
        { id: "rules", label: "Shared validation", tech: "browser + server", mine: true },
        { id: "db", label: "Partner database", tech: "Supabase Postgres" },
        { id: "console", label: "Office console", tech: "reconciliation", mine: true },
        { id: "msg", label: "Messaging adapters", tech: "WhatsApp / SMS", mine: true },
        { id: "ask", label: "Read-only assistant", tech: "code computes", mine: true },
      ],
      edges: [
        { from: "sheets", to: "wizard", label: "upload" },
        { from: "wizard", to: "rules", label: "check rows" },
        { from: "rules", to: "db", label: "clean rows" },
        { from: "db", to: "console", label: "statements" },
        { from: "console", to: "msg", label: "send" },
        { from: "db", to: "ask", label: "figures" },
      ],
      caption: "Invariant: one set of rules decides what is valid, so the preview an admin sees is exactly what gets saved.",
    },
  },

  "cloud-coding-agent": {
    oneLiner: "A cloud coding agent that never grades its own homework: a separate, read-only verifier tests the running app and shows evidence for every check.",
    scope: "Solo, on top of an open-source agent scaffold · Jul 2026",
    problem:
      "Coding agents often say a task is done when the app does not actually work, so people end up re-checking everything themselves. Trust needs proof the model cannot fake, not a confident summary.",
    built: [
      "A turn pipeline: a fresh model call writes a browser-checkable definition of done, the builder works in an E2B cloud sandbox, then a verifier with fresh context and read-only tools tests the running app.",
      "Trust lives in the harness, not the model: screenshots are captured server-side at the moment of each assertion, verdicts are computed by code, and 'unable to verify' is an honest outcome.",
      "Fix and re-verify loops: a fix gets the failing checks plus the verifier's evidence, then every item is re-checked, because fixes can break things that passed before.",
      "A small eval that grades the verifier itself, with ground-truth HTTP probes, repeated trials, a no-verify baseline, and fault injection.",
    ],
    hardPart:
      "Making a 'verified' badge mean something when the verifier is itself a model. I moved every trust-bearing output into code, then built an eval that fact-checks the verifier with HTTP probes independent of both agents. Its first full run caught a false pass: after the app server was killed, the browser cache still served the page, so the verifier saw a working app that was not there. I fixed it mechanically with cache-busting navigation, and the re-run scored 8 of 8 verdicts correct with zero false passes.",
    results: [
      { value: "1", label: "real false pass caught by the eval on its first run" },
      { value: "8 / 8", label: "verdicts correct after the fix" },
      { value: "0", label: "false passes on the re-run" },
      { value: "1 day", label: "to build the verify loop and eval" },
    ],
    decisions: [
      "Verdicts are computed by code from recorded checks, not written by a model, so a model can't talk its way into a pass.",
      "The verifier starts with fresh context and read-only tools instead of sharing the builder's, so it can't inherit the builder's assumptions or quietly fix things.",
      "'Unable to verify' is a real outcome, not a forced pass or fail, so an honest gap is never dressed up as a result.",
    ],
    arch: {
      nodes: [
        { id: "ui", label: "Chat UI", tech: "Next.js" },
        { id: "route", label: "Turn orchestrator", tech: "streamed route", mine: true },
        { id: "plan", label: "Definition of done", tech: "fresh model call", mine: true },
        { id: "builder", label: "Builder agent", tech: "Claude" },
        { id: "verifier", label: "Verifier agent", tech: "read-only", mine: true },
        { id: "sandbox", label: "Running app", tech: "E2B sandbox" },
        { id: "db", label: "Evidence + traces", tech: "Neon Postgres", mine: true },
      ],
      edges: [
        { from: "ui", to: "route", label: "task" },
        { from: "route", to: "plan", label: "checklist" },
        { from: "route", to: "builder", label: "build" },
        { from: "route", to: "verifier", label: "verify" },
        { from: "builder", to: "sandbox", label: "write, run" },
        { from: "verifier", to: "sandbox", label: "browser checks" },
        { from: "route", to: "db", label: "verdicts" },
      ],
      caption: "Tradeoff: verification makes every turn slower, but a pass now means something because no model writes its own verdict.",
    },
  },

  "better-office-hours": {
    oneLiner: "A voice tutor that teaches on a live whiteboard and the student's own notes, and gives hints instead of answers.",
    scope: "I built the voice loop, the whiteboard engine, and the workspace · Sep to Oct 2026",
    problem:
      "Office hours are crowded and intimidating, and generic AI tutors tend to solve the problem instead of teaching it. A 2025 PNAS field study found unguarded AI help raised practice scores but cut later unassisted exam performance by 17 percent.",
    built: [
      "A custom SVG whiteboard engine: progressive handwriting reveal, LaTeX typeset locally, generated animations with play, pause and scrub, and separate tutor and student ink layers.",
      "The voice loop: on-device speech detection, ElevenLabs transcription and speech, and tap-to-interrupt that stops speech and freezes the animation without losing the board.",
      "A PDF desk where the tutor points and highlights, and sees page and board snapshots that include the student's own marks.",
      "Two model lanes: a fast model acknowledges and routes, and a reasoning model returns a teaching move plus up to three narrated drawing beats, with guards that hold back answers on graded work.",
    ],
    hardPart:
      "Keeping generated drawings in step with a voice that is synthesized, buffered, and interruptible. Model output streams faster than speech plays, so drawing immediately would show the picture (or the answer) before the tutor said it. I queued each visual command behind the words before it and released it only when that audio actually started playing. A playback epoch means an interruption cancels every pending visual, and late results are ignored.",
    results: [
      { value: "1st", label: "place, YaleAI x SpaceXAI Cursor Build Challenge" },
      { value: "2 days", label: "to the winning prototype" },
    ],
    decisions: [
      "Drawings are released by the audio's own playing event, not by timers, because synthesized speech starts and buffers unpredictably.",
      "Two model lanes: a fast model acknowledges right away while a reasoning model plans the lesson, so the tutor never sits silent.",
      "Math is typeset locally with a pinned MathJax build instead of a CDN, so the board renders the same way every time.",
    ],
    arch: {
      nodes: [
        { id: "mic", label: "Mic + speech detection", tech: "Silero VAD", mine: true },
        { id: "stt", label: "Transcription", tech: "ElevenLabs" },
        { id: "route", label: "Agent route", tech: "Next.js", mine: true },
        { id: "fast", label: "Fast lane", tech: "route + acknowledge" },
        { id: "deep", label: "Reasoning lane", tech: "teaching beats" },
        { id: "queue", label: "Speech-synced queue", tech: "ElevenLabs TTS", mine: true },
        { id: "desk", label: "Whiteboard + PDF desk", tech: "SVG, PDF.js", mine: true },
      ],
      edges: [
        { from: "mic", to: "stt", label: "utterance" },
        { from: "stt", to: "route", label: "transcript" },
        { from: "route", to: "fast" },
        { from: "fast", to: "queue", label: "quick reply" },
        { from: "route", to: "deep", label: "lesson" },
        { from: "deep", to: "queue", label: "speech + visuals" },
        { from: "queue", to: "desk", label: "on playback" },
      ],
      caption: "Invariant: nothing appears on the board before the tutor says it.",
    },
  },

  "mars-rover-autonomy": {
    oneLiner: "Autonomy for Yale's Mars rover: the planning, driving and mission code, and a simulator that runs that same code on survey data of the real competition site, so it's tested before the rover can drive.",
    scope: "Autonomy Lead · Yale Mars Rover Team · Sep 2026 to now · 70+ merged PRs · tested in simulation",
    problem:
      "In the University Rover Challenge the rover crosses hilly desert on its own and has to stop within 1 m of each target post. Our rover's chassis is still being built, so the autonomy code couldn't be tested on hardware, and nobody knew whether it could handle the real Utah hills.",
    built: [
      "The rover's autonomy as ROS 2 nodes: route planning (A* with rules for steep ground and ditches, and a clearance cost), a pure pursuit follower, a camera-guided final approach to the target post, a keep-in boundary, and a mission runner with GPS goals, cancel, and abort-and-return.",
      "A MuJoCo simulator of our rover (swerve drive, rocker suspension, simulated GPS, IMU, wheel odometry and stereo camera) that drives through those same nodes, so what passes in simulation is the code that will run on the rover.",
      "Sim Lab, an app on top of it: a Plan screen that proposes rule-accurate missions on the real site's survey, a strict referee that scores runs from the rover's true position, and same-seed comparisons of old code against new.",
      "A fairness check for the tests themselves: it applies the planner's own rules to the true ground, plus camera errors measured over 331 runs, to flag courses the rover can't pass reliably, so a failure means a bug and not an impossible test.",
      "Long-route planning around hills, so the rover takes the drivable way up instead of the steep direct line.",
      "One-command startup for the rover, and CI that runs the simulator tests on every pull request.",
      "Earlier: a camera-mount study in simulation (hard tests from 60 to 79 of 80) that the mechanical team adopted, and the mission coordinator (91 tests).",
    ],
    hardPart:
      "Driving slower made the rover worse. At 0.3 m/s it passed 1 of 20 runs on the hardest course, far fewer than at full speed, which made no sense. I added a decision log and found the camera was counting the same view up to 15 times as the rover crept along, until sensor noise added up to walls that weren't there. Counting one vote per new viewpoint fixed it: 1 to 16 of 20 on that course and 3 to 13 on the other. Separately, I worked out from the motor and gearbox specs that the 0.3 m/s limit was only a software cap, and the hardware should manage about 2.3 m/s.",
    results: [
      { value: "1/3 → 3/3", label: "on the hardest fair mission on the real site, after long-route planning around the hill" },
      { value: "1,807 of 1,811", label: "routes arrived across all 225 tiles of the real competition site" },
      { value: "1 → 16", label: "of 20 slow-speed runs passed after the camera fix" },
      { value: "3 of 10", label: "test courses my fairness check flagged as impossible to pass reliably" },
    ],
    media: [
      { img: "/videos/rover/plan-mission.jpg", alt: "Sim Lab Plan screen showing a two-target mission on survey data of the competition site, with steep ground shaded red", caption: "The Plan screen: a rule-accurate mission on the real site's survey, with ground too steep to drive in red and stretches out of radio range marked." },
      { img: "/videos/rover/site-mission-pass.jpg", alt: "Sim Lab result for a passing two-target mission, stopping 0.82 m and 0.87 m from the posts", caption: "A passing mission on the real site: the referee scores it from the rover's true position, 0.82 m and 0.87 m from the two posts." },
      { img: "/videos/rover/site-coverage.jpg", alt: "Grid of 225 tiles over the competition site, nearly all green", caption: "Every 100 m tile of the competition site: 1,807 of the 1,811 drivable routes arrived." },
      { img: "/videos/rover/fair-missions.jpg", alt: "Map of 36 test missions on 12 hills of the competition site, half marked for tuning and half held out", caption: "The benchmark I'm building next: 36 missions on 12 hills that passed the fairness check, half for tuning and half held out, so the code isn't tuned to its own test. Lines are straight, not driven routes." },
      { video: "/videos/rover/crater-wall.mp4", poster: "/videos/rover/crater-wall.jpg", caption: "The 3D view at 10x speed: the rover plans a route (blue) around a crater wall, drives it (yellow) and stops at the goal (green). Terrain: Marsyard 2022 from the open-source LeoRover simulator (MIT)." },
    ],
    next: "Run the held-out benchmark, then the rover's first drive under its own code once the chassis is assembled, with the camera on the onboard computer.",
    decisions: [
      "Test the real code, not a copy: the simulator drives the same ROS 2 nodes the rover will run.",
      "A referee scores every run from the rover's true position, and new code is compared with old on the same seeds, so a better number means better code, not a luckier run.",
      "Settle hardware questions in simulation early: the camera mount came from a sweep of 12 positions, not a guess.",
    ],
    arch: {
      nodes: [
        { id: "sim", label: "Rover simulator", tech: "MuJoCo + sensors", mine: true },
        { id: "map", label: "Terrain map", tech: "camera votes" },
        { id: "mission", label: "Mission runner", tech: "GPS goals, abort", mine: true },
        { id: "plan", label: "Route planner", tech: "A*, clearance", mine: true },
        { id: "follow", label: "Path follower", tech: "pure pursuit", mine: true },
        { id: "approach", label: "Final approach", tech: "camera to post", mine: true },
        { id: "chassis", label: "Swerve chassis", tech: "team drivers" },
      ],
      edges: [
        { from: "sim", to: "map", label: "camera" },
        { from: "map", to: "plan", label: "terrain" },
        { from: "mission", to: "plan", label: "goal" },
        { from: "plan", to: "follow", label: "route" },
        { from: "follow", to: "approach", label: "last metres" },
        { from: "approach", to: "chassis", label: "drive" },
      ],
      caption: "The terrain mapper, localization and chassis are teammates' work; the simulator runs everything together, so each part is tested against the others before the rover drives.",
    },
  },

  "ymau-registration-desk": {
    oneLiner: "Conference site, Stripe registration, and a staff review desk for Yale Model African Union's sixth conference in Addis Ababa, used by 6,000+ delegates.",
    scope: "Lead Developer · Aug 2026 to now",
    problem:
      "YMAU VI takes applications from thousands of young delegates across Africa, with fees, financial aid, documents, and delegations that pay as a group. The Secretariat needed one system to register and charge delegates, review aid fairly, and never mark someone paid by mistake.",
    built: [
      "A rebuilt yalemodelau.org (with French and Amharic pages) and a seven-step applicant portal with autosave, document uploads, and email sign-in links.",
      "Stripe Checkout for single and whole-delegation payments, with webhook reconciliation, refund and dispute flags, PDF visa letters, and a guard that turns payments off if Stripe's mode and the database disagree.",
      "A Secretariat desk with roles, an audit log, and blind financial aid review: an officer sees other reviewers' scores only after saving their own, so nobody anchors on someone else's number.",
      "Row-level security on every table, and CI/CD that gives every pull request its own preview deploy.",
    ],
    hardPart:
      "Weeks before the financial aid deadline, document uploads started failing: the database had used 13.7 GB of a 5.5 GB monthly traffic allowance. I traced it to three causes. Every new connection downloaded the database's type list (317,000 connections), every desk page load pulled about 5 MB, and dashboards polled every 30 seconds. I turned off the type download, made each server reuse one desk snapshot for as long as a cheap one-row change check says nothing has moved (capped at 5 minutes), and limited polling to the moments a payment is pending. An edit from another connection still shows up in about 2 seconds.",
    results: [
      { value: "6,000+", label: "delegates signed up for YMAU VI" },
      { value: "171", label: "delegations" },
      { value: "1,324", label: "financial aid applications in the review desk" },
      { value: "3", label: "languages on the site" },
    ],
    decisions: [
      "The desk reuses one snapshot until a one-row change check says something moved, instead of reloading everything on every view or polling on a timer.",
      "Payments switch off automatically if Stripe's test or live mode disagrees with the database, so a test charge can never mark a real delegate paid.",
      "Reviewers score aid blind, seeing others' scores only after saving their own, so the first number doesn't set the rest.",
    ],
    arch: {
      nodes: [
        { id: "auth", label: "Email sign-in", tech: "Auth.js + Resend" },
        { id: "portal", label: "Applicant portal", tech: "Next.js", mine: true },
        { id: "stripe", label: "Checkout + webhooks", tech: "Stripe", mine: true },
        { id: "db", label: "Database", tech: "Postgres + RLS", mine: true },
        { id: "storage", label: "Documents", tech: "Supabase Storage" },
        { id: "desk", label: "Secretariat desk", tech: "snapshot, aid review", mine: true },
      ],
      edges: [
        { from: "auth", to: "portal", label: "sign in" },
        { from: "portal", to: "stripe", label: "pay" },
        { from: "portal", to: "storage", label: "uploads" },
        { from: "stripe", to: "db", label: "reconcile" },
        { from: "desk", to: "db", label: "decisions" },
      ],
      caption: "Invariant: a fee is marked paid only after a signed Stripe event, and payments stop if Stripe's mode and the database disagree.",
    },
  },


  intentionality: {
    oneLiner: "A productivity app for students that turns coursework into quests, with streaks, focus sessions, friends, and an AI planner.",
    scope: "Solo, design to deploy · 193 commits · Dec 2025 to Mar 2026",
    problem:
      "Students juggle coursework, calendars and habits across separate tools, and a plain to-do list makes procrastination easy. Intentionality makes the work feel like progress, and plans from the student's real calendar and courses.",
    built: [
      "Quests, XP and levels, achievements, daily habits and streaks, a focus timer, analytics, friends, groups, and leaderboards.",
      "A Postgres schema of 46 tables across 44 migrations, with row-level security on every table.",
      "Kofi, an AI assistant for chat, a daily briefing, and turning a brain dump into structured tasks.",
      "Calendar sync from Google Calendar and Canvas or any ICS feed.",
    ],
    hardPart:
      "Keeping the AI features usable on free-tier model quotas. I wrote a router that gives each feature a primary and a fallback provider, opens a per-provider circuit breaker after three straight failures, enforces per-user daily caps, and turns provider errors into friendly messages, so a rate limit never breaks the app.",
    results: [
      { value: "300+", label: "users" },
      { value: "46", label: "tables, all with row-level security" },
      { value: "2", label: "LLM providers with automatic failover" },
    ],
    decisions: [
      "Two free-tier providers with failover instead of one paid provider, so the app stays free to run and a rate limit never breaks it.",
      "Row-level security on every table, not just checks in API routes, so a bug in one route can't leak another student's data.",
    ],
    arch: {
      nodes: [
        { id: "app", label: "Web app", tech: "Next.js", mine: true },
        { id: "cal", label: "Calendars", tech: "Google, Canvas ICS" },
        { id: "api", label: "API routes", tech: "user-scoped", mine: true },
        { id: "db", label: "Database", tech: "Supabase + RLS", mine: true },
        { id: "router", label: "AI router", tech: "fallback, breaker", mine: true },
        { id: "llm", label: "LLM providers", tech: "Gemini, Groq" },
      ],
      edges: [
        { from: "app", to: "api" },
        { from: "cal", to: "api", label: "sync" },
        { from: "api", to: "db", label: "queries" },
        { from: "api", to: "router", label: "plans" },
        { from: "router", to: "llm", label: "failover" },
      ],
      caption: "Tradeoff: two cheaper providers with failover instead of one paid one, so the app stays free to run.",
    },
  },

  "ember-run": {
    oneLiner: "A browser parkour game where chaining moves builds flow and raises your top speed. Six characters, three chapters, and every sound made in code.",
    scope: "Solo · Aug 2026 · prototype",
    problem:
      "I wanted a platformer where speed is earned through momentum and kept by skill, with six characters whose kits each answer the course differently. Movement had to be generous enough that no character can get stuck, so difficulty comes from gaps and enemies, not impossible geometry.",
    built: [
      "A player controller with coyote time, jump buffering, variable jump height, wall jumps, dash, slide, and a flow meter that adds up to +140 top speed.",
      "Six characters with distinct kits, and three data-driven chapters with enemies, checkpoints, and a boss guarding each gate.",
      "Ghost replays of your best run, recorded at 20 Hz and smoothed to 60 fps.",
      "All music and sound effects synthesized with WebAudio, plus a Python tool that re-centers misaligned sprite sheets.",
    ],
    hardPart:
      "Ghost replays on a physics engine that is not deterministic. Phaser's arcade physics uses a variable timestep, so replaying inputs would drift. I recorded outputs instead (position, animation state, facing) at 20 Hz, smoothed them up to 60 fps, and snapped instead of smoothing across jumps over 250 px so respawns don't streak across the map. The sample stream is the same shape a live co-op mode would send over a socket.",
    results: [
      { value: "6", label: "playable characters" },
      { value: "3", label: "chapters with boss fights" },
      { value: "0", label: "audio files: all sound is synthesized" },
    ],
    decisions: [
      "Ghosts record what happened (position, animation), not the inputs, because the physics engine isn't deterministic.",
      "Characters and levels live in data files, so a new kit or chapter needs no engine changes.",
      "Every sound is synthesized with WebAudio instead of shipping audio files, so the game stays small and fully in code.",
    ],
    arch: {
      nodes: [
        { id: "input", label: "Keyboard", tech: "input buffer" },
        { id: "data", label: "Kits + levels", tech: "data files", mine: true },
        { id: "player", label: "Player controller", tech: "flow meter", mine: true },
        { id: "game", label: "Game scene", tech: "Phaser arcade", mine: true },
        { id: "ghost", label: "Ghost recorder", tech: "20 Hz samples", mine: true },
        { id: "audio", label: "Synth audio", tech: "WebAudio", mine: true },
      ],
      edges: [
        { from: "input", to: "player" },
        { from: "data", to: "game", label: "levels" },
        { from: "player", to: "game", label: "movement" },
        { from: "game", to: "ghost", label: "samples" },
        { from: "game", to: "audio", label: "cues" },
      ],
      caption: "Character sprites are licensed asset packs; the movement, levels, replays, and audio are mine.",
    },
  },

  "yais-platform": {
    oneLiner: "The website and ticketing platform for the Yale Africa Innovation Symposium. The site went live in early November, and ticket sales opened by themselves at midnight on Nov 15.",
    scope: "Chief Technology Officer · Sep 2026 to now · live at yaleafricainnovation.org",
    problem:
      "YAIS V needed a new website and its own ticketing: verified registration, student and professional pricing, a pass people can show at the door, and tools the board can run on event day. Sales had to open on a fixed date, survive a whole campus signing up at once, and never charge anyone twice or lose a ticket.",
    built: [
      "The new public website on the official domain: home, an archive of past editions with an Africa map of Innovation Lab cases, and the team page. Moving the domain didn't interrupt the organization's email.",
      "Four-step registration: details, an emailed code, the ticket, then Stripe checkout. Student pricing needs a university email, and promo codes and complimentary tickets are managed from a board desk.",
      "One signed QR pass per attendee across every purchase, with a PDF download, confirmation emails, and partial refunds that keep the rest of someone's access.",
      "A staff workspace: a registration desk, role-based access for Director, Finance, Registration and Check-in with an audit log, and a QR scanner that runs in a phone browser.",
      "A timed release: ticket links opened automatically at midnight on Nov 15, with a stop switch and a one-step rollback, so nobody had to deploy at midnight.",
      "After launch: recovery for stalled checkouts and passes, a scheduled switch from Early Bird to regular pricing that keeps quoted prices on existing reservations, and audited dashboard access for the board.",
    ],
    hardPart:
      "Launch day looks like an attack. A whole campus registering from one Wi-Fi network looks like a single abuser, so the first rate limit locked groups out after ten sign-ups. The email provider caps how fast receipts can go out, so a rush of 300 purchases would have taken more than 100 runs to confirm. And Stripe can report the same payment twice. I gave attendees their own limits and tested a 375-person burst from one network, moved receipts to bounded parallel workers so 300 clear in 5 runs, and made fulfillment idempotent in Postgres, so a repeated payment notice finds the ticket it already created instead of making a second one.",
    results: [
      { value: "75", label: "merged pull requests" },
      { value: "476", label: "automated tests, plus database race checks" },
      { value: "375", label: "people signing up from one network, tested without lockouts" },
      { value: "100+ → 5", label: "runs to send a 300-receipt rush" },
    ],
    decisions: [
      "Deny-all row-level security, with database functions as the only way in, so a missed check in an API route can't expose attendee data.",
      "One pass per person, not per ticket: the QR code stays the same when someone adds a ticket or gets a refund, so nobody arrives at the door with the wrong code.",
      "Sales opened on a timer with a stop switch instead of a midnight deploy, so launch was a setting that could be turned back, not a release that had to go right.",
    ],
    arch: {
      nodes: [
        { id: "reg", label: "Registration", tech: "Next.js", mine: true },
        { id: "api", label: "API routes", tech: "rate limits", mine: true },
        { id: "stripe", label: "Checkout", tech: "Stripe" },
        { id: "fulfill", label: "Fulfillment", tech: "webhook + cron", mine: true },
        { id: "db", label: "Database", tech: "Postgres + RLS", mine: true },
        { id: "mail", label: "Pass + email", tech: "workers", mine: true },
        { id: "staff", label: "Staff desk", tech: "QR scanner", mine: true },
      ],
      edges: [
        { from: "reg", to: "api", label: "code" },
        { from: "api", to: "stripe", label: "pay" },
        { from: "stripe", to: "fulfill", label: "signed event" },
        { from: "fulfill", to: "db", label: "one ticket" },
        { from: "db", to: "mail", label: "pass" },
        { from: "mail", to: "staff", label: "scan" },
      ],
      caption: "Invariant: however many times Stripe reports a payment, it becomes exactly one ticket and one email.",
    },
  },

  "drone-swarm": {
    oneLiner: "Reinforcement learning for a Yale drone swarm: a drone with only four narrow distance sensors and a drifting sense of where it is learns to cross obstacle fields it has never seen, and beats a classic planner with the same sensors.",
    scope: "Undergraduate Researcher, O'Hern Lab · Sep 2026 to now · simulation so far",
    problem:
      "The lab wants small Crazyflie drones to fly through cluttered spaces on their own. A real Crazyflie carries very little: four narrow distance beams and a position estimate that drifts. Real drones are fragile and slow to test, so the flying has to be learned and proven in simulation first, against fair baselines, with results that hold up when someone checks them.",
    built: [
      "A simulator fast enough to learn in: the Crazyflow flight loop (JAX + MuJoCo) rewritten as one compiled JAX program that runs thousands of worlds at once, 1,600x faster and within 0.14 micrometres of the original.",
      "A reinforcement learning task (PPO) built to match the real drone: four narrow beams, a short-term memory of what it has seen that marks empty space as well as obstacles, a nose it turns to look, and a position estimate that drifts.",
      "Fair baselines with the same sensors and the same drifting position: a classic replanning grid planner and a hand-written rule.",
      "A position estimator that uses landmarks to correct drift, in NumPy and in JAX with identical results.",
      "Level 2, building floors with walls, rooms and doorways, and a simulated spinning lidar: with no map given, the drone draws its own as it flies and holds its position to about 6 cm.",
      "Earlier: multi-drone flight where drones share their planned paths, a 220-run benchmark, and Sim Lab, a local app that replays and re-runs every flight.",
    ],
    hardPart:
      "Keeping the results honest. The first learning runs scored 92%, until the replays showed the drone flying around the obstacle field through an empty lane instead of through it. I withdrew the number and rebuilt the task one piece at a time, measuring each choice. Later audits caught a crash rule that was too lenient and comparisons that flattered the policy, so I fixed both and had seven independent reviewers trace about 880 reported numbers back to their result files. Since then, a number only goes in the write-up if a saved script produced it.",
    results: [
      { value: "94.9%", label: "of 10,000 unseen worlds reached, vs 87.2% for a planner with the same sensors" },
      { value: "60% → 99.9%", label: "arrivals in building floors once lidar corrects the drone's drift, with no retraining" },
      { value: "1,600x", label: "faster simulation, from 50x to 80,000x real time" },
      { value: "880", label: "reported numbers traced to result files by an independent audit" },
    ],
    media: [
      { video: "/videos/drone/building-floor.mp4", poster: "/videos/drone/building-floor.jpg", caption: "A policy trained only among pillars, flown through a building with no new training: the planner hands it short legs, and its own map of recent hits keeps it off the walls." },
      { img: "/videos/drone/lidar-floors.jpg", alt: "Six top-down flights through building floors comparing the true path, the drifted estimate and the lidar-corrected path", caption: "No map given: the drone builds one from lidar as it flies. Without correction it ends 59 to 95 cm off; with it, 1 to 15 cm." },
      { video: "/videos/drone/old-vs-new.mp4", poster: "/videos/drone/old-vs-new.jpg", caption: "The same world with far less to go on: the earlier version sensed everything within 1 m and knew exactly where it was; the new one carries only what a real Crazyflie does." },
      { video: "/videos/drone/rl-pilot.mp4", poster: "/videos/drone/rl-pilot.jpg", caption: "The withdrawn first result: the drone reached the goal by swinging wide around the obstacles. Catching this in the replays is what started the redesign." },
      { img: "/videos/drone/worlds.jpg", alt: "Before: obstacles only in the middle with empty lanes at the edges. Now: obstacles everywhere", caption: "The fix: obstacles everywhere, including past the edges, so there is no empty lane to exploit." },
      { video: "/videos/drone/alone-vs-shared.mp4", poster: "/videos/drone/alone-vs-shared.jpg", caption: "Earlier multi-drone work: planning alone, four drones collide (red); sharing plans and re-planning, they don't. Safe arrivals went from 10 of 55 to 50 of 55." },
      { img: "/videos/drone/speed.jpg", alt: "Chart of simulation speed: the Python loop at 50x real time, the compiled JAX loop near 80,000x with 4,096 parallel worlds", caption: "Rewriting the flight loop in JAX: from 50x real time (dashed line) to about 80,000x across 4,096 worlds on 8 CPU cores." },
    ],
    next: "Train the policy in the building floors with a real stop at the goal, then fix the multi-drone planner, then a first flight on a real Crazyflie.",
    decisions: [
      "A number counts only after I've watched the flights behind it and a saved script can reproduce it.",
      "The baselines get exactly what the policy gets: the same four beams and the same drifting position, so the comparison is fair.",
      "Training and test worlds come from separate seeds, so every score is on worlds the policy has never seen.",
    ],
    arch: {
      nodes: [
        { id: "worlds", label: "World generator", tech: "solvable random worlds", mine: true },
        { id: "sense", label: "Four beams + memory", tech: "drifting position", mine: true },
        { id: "policy", label: "Learning policy", tech: "PPO on JaxDEM", mine: true },
        { id: "ctrl", label: "Flight controller", tech: "Mellinger" },
        { id: "sim", label: "Physics", tech: "Crazyflow" },
        { id: "loop", label: "Compiled loop", tech: "JAX, 4,096 worlds", mine: true },
        { id: "exam", label: "Exam + baselines", tech: "10,000 unseen worlds", mine: true },
      ],
      edges: [
        { from: "worlds", to: "sense", label: "obstacles" },
        { from: "sense", to: "policy", label: "what it sees" },
        { from: "policy", to: "ctrl", label: "waypoint" },
        { from: "ctrl", to: "sim", label: "commands" },
        { from: "sim", to: "loop", label: "compiled" },
        { from: "loop", to: "exam", label: "every flight" },
      ],
      caption: "The compiled loop runs sensing, policy, controller and physics as one program, so thousands of worlds train and get tested at once.",
    },
  },


  ticketdodge: {
    oneLiner: "A map that scores parking-ticket risk street by street from real NYC violation data, for how long you plan to park.",
    scope: "One-day hackathon · I built the map app, the data pipeline, and the risk score · Jul 2026",
    problem:
      "Drivers in Manhattan guess whether a spot is safe and pay $65 to $115 when they guess wrong. NYC publishes every parking violation as open data, but raw records don't answer 'is this street risky right now, for as long as I'll park?'",
    built: [
      "The map app: a full-screen Leaflet map with geolocation, street search or map click, and a parking-duration picker.",
      "A data script that queries NYC's Parking Violations dataset and builds street, weekday and hour profiles, with fines from the city's official schedule.",
      "The risk score: normalized hourly citation intensity, compounded over the planned stay, with a breakdown of what drove it.",
    ],
    hardPart:
      "Turning sparse, bursty citation records into a number a driver can act on without overclaiming. The city's API does the aggregation into weekday and hour profiles per street, and each hour's normalized intensity becomes an exposure rate compounded over the stay as 1 - (1 - p)^hours. The score is labeled a heuristic, not a probability of getting a ticket.",
    results: [
      { value: "Best Use", label: "of Cursor, Ramp Builders Cup" },
      { value: "1 day", label: "from idea to live" },
    ],
    decisions: [
      "The city's API does the aggregation into street, day and hour profiles, so the app never downloads raw violation records.",
      "The score is labeled a heuristic with a breakdown, not presented as a probability, because the data can't support one.",
    ],
    arch: {
      nodes: [
        { id: "nyc", label: "NYC Open Data", tech: "Socrata API" },
        { id: "script", label: "Aggregate script", tech: "street x day x hour", mine: true },
        { id: "geo", label: "Where + how long", tech: "search, geolocation", mine: true },
        { id: "score", label: "Risk model", tech: "score.ts", mine: true },
        { id: "ui", label: "Map UI", tech: "Leaflet", mine: true },
      ],
      edges: [
        { from: "nyc", to: "script", label: "queries" },
        { from: "script", to: "score", label: "profiles" },
        { from: "geo", to: "score" },
        { from: "score", to: "ui", label: "0 to 100" },
      ],
      caption: "The score is labeled a heuristic, not a probability of getting a ticket.",
    },
  },
};
