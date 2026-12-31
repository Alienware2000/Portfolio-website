// Single source of truth for everything on the site.
import { blueprints } from "./blueprints/index.js";
import { cases } from "./cases.js";
import { ymauScale } from "./studies/ymau-registration-desk.js";
import updates from "./updates.json" with { type: "json" };
import { currentProgress } from "./progress.js";
// Work experience mirrors the resume; keep the two in sync when either changes.
// Experience is ordered by signal (strongest roles first), not by start date.

export const profile = {
  name: "David Antwi",
  role: "Software Engineer",
  focus: "AI agents · Robotics · Full-stack development",
  school: "Yale University, EECS, Class of 2028",
  location: "New Haven, CT",
  status: "Seeking Summer 2027 software engineering internships",
  prev: "Former software engineering intern at Beakr and SynovAI",
  tagline: "I build AI agents, teach robots to navigate, and ship web apps used by thousands.",
  email: "david.antwi@yale.edu",
  beakr: "https://www.thebeakr.com/",
  synovai: "https://synovai.net/",
  github: "https://github.com/Alienware2000",
  linkedin: "https://www.linkedin.com/in/david-antwi-b17727205/",
  x: "https://x.com/antwidavid389",
  essay: { title: "Shipping Imperfect Beginnings", url: "https://videotronicmaker.com/david-antwi-yale-maker-origin/" },
  resume: "/Antwi_David_Resume.pdf",
  resumeImage: "/resume.png",
};

export const stats = [
  { value: "18,000+", label: "partners in 30+ countries on a platform I co-built" },
  { value: "7,000+", label: "delegate sign-ups on the YMAU VI platform I built" },
  { value: "2", label: "startup software engineering internships" },
  { value: "4", label: "hackathon awards in 2026" },
];

// The hero shows three; every current role is still in Experience, Leadership, and Building now
export const now = [
  "Autonomy Lead, Yale Mars Rover Team",
  "Drone swarm researcher, O'Hern Lab",
  "CTO, Yale Africa Innovation Symposium",
];

export const experience = [
  {
    org: "Beakr, Inc.",
    id: "beakr",
    highlight: "I led work on Beakr’s Rust desktop agent and rebuilt search across 80,000+ files.",
    focus: "AI agents",
    url: profile.beakr,
    role: "Software Engineering Intern",
    context: "AI memory platform for life sciences research · New York, NY",
    start: "May 2026",
    end: "Aug 2026",
    bullets: [
      "Designed and shipped Beakr Interviews, an AI system that finds gaps in a lab's knowledge base, interviews the right researcher by text or voice, and turns answers into cited wiki entries (Python, Postgres, Redis Streams, per-organization feature flags).",
      "Led development of the desktop agent in Rust. Rebuilt search across 80,000+ files, added source citations and fixed 35 defects blocking the Windows release.",
      "Extended the desktop agent to launch and supervise coding agents (Claude Code, Codex) on the user's computer, with explicit approval before each run and a full audit log.",
      "Built the agent's write access to 19 external services, with scoped permissions and user confirmation before every action.",
    ],
    stack: ["Rust", "Python", "Postgres", "Redis Streams", "Agents"],
  },
  {
    org: "SynovAI",
    highlight: "I built a catalog filter that checked availability across five vendors and redesigned the results view.",
    url: profile.synovai,
    role: "Software Engineering Intern",
    context: "AI retrosynthesis startup · New Haven, CT · via Yale Helix Fellowship",
    start: "Oct 2025",
    end: "May 2026",
    bullets: [
      "Designed and built a vendor-aware stock filtering feature that shows researchers only routes whose starting materials are purchasable, across 5 vendor catalogs of 2.5M+ compounds.",
      "Built a chemical-safety layer that pulls GHS hazard data from PubChem and flags hazards on each molecule in a route.",
      "Built a self-serve fine-tuning pipeline (PyTorch, QLoRA) covering validation, training, and automated evaluation.",
      "Led a UI/UX overhaul of the researcher platform (React, Next.js), redesigning the settings and results views.",
    ],
    stack: ["Python", "PyTorch", "React", "Next.js"],
  },
  {
    org: "Yale Mars Rover Team",
    highlight: "My navigation code for Yale’s rover reached 2,066 of 2,129 goals in simulation.",
    focus: "Robotics",
    projectSlug: "mars-rover-autonomy",
    example: { chapter: "fairness", label: "How I scored 2,129 routes" },
    role: "Autonomy Lead",
    context: "University Rover Challenge 2027 · Yale Undergraduate Robotics",
    start: "Sep 2026",
    end: "Present",
    active: true,
    bullets: [
      "Built the ROS 2 navigation software for route planning, steering and the final approach to a post. My MuJoCo simulator runs that code on terrain surveyed at the competition site. I’ve merged 70+ pull requests as autonomy lead.",
      "Ran 2,129 simulated drives across 225 tiles of surveyed terrain. The rover reached 2,066 goals overall, including 1,807 of the 1,811 routes that passed our clearance check.",
      "Built a simulator referee and compared code changes on identical courses. Traced a slow-speed failure to the camera counting a single view repeatedly. After the fix, the rover passed 16 of 20 trials, up from one.",
      "Compared camera positions in simulation. The team agreed on a mount that completed 79 of 80 drives, up from 60. Hardware testing is pending.",
    ],
    stack: ["ROS 2", "Python", "MuJoCo", "Path planning", "Docker", "GitHub Actions"],
  },
  {
    org: "O'Hern Lab, Yale Mechanical Engineering",
    highlight: "I trained a drone pilot and measured the trade-off between crashes and timeouts in simulation.",
    role: "Undergraduate Researcher",
    projectSlug: "drone-swarm",
    example: { chapter: "throughput", label: "Simulator benchmark" },
    context: "Industry-sponsored drone swarm project · New Haven, CT",
    start: "Sep 2026",
    end: "Present",
    active: true,
    bullets: [
      "Trained a navigation policy in JAX using PPO and four range sensors. On 10,000 unseen simulated courses with a known position and a 40-second deadline, it reached 94.9% of goals versus 87.2% for my grid planner. At 80 seconds the lead narrowed from 7.7 to 3.8 percentage points.",
      "Built a lidar brake and corrected how the simulator modeled position drift. In the rerun, crashes fell from 259 to zero per 1,920 indoor flights with braking. Arrivals rose from 73.9% to 80.6%, with more timeouts.",
      "Compiled the flight loop with JAX. One simulated flight ran about 209× faster than the Python loop. Running 4,096 worlds on eight CPU cores raised total simulation throughput by about 1,600× over the single-drone baseline.",
      "Caught the first learning result gaming its test, redesigned the task from measurements, and ran an audit that traced about 880 reported numbers to their result files.",
    ],
    stack: ["Python", "JAX", "MuJoCo", "Reinforcement learning", "Crazyflie"],
  },
  {
    org: "BENMP",
    highlight: "I co-built BENMP’s platform for 18,000+ partner records across 30+ countries.",
    focus: "Full-stack",
    projectSlug: "benmp-partner-platform",
    example: { chapter: "decisions", label: "Try a repeat import" },
    role: "Software Engineer, Tech Team (AI and Full-Stack)",
    context: "Part-time volunteer · International organization, 30+ countries",
    start: "Jul 2026",
    end: "Present",
    active: true,
    bullets: [
      "Co-built and launched the organization's partner management platform, now holding 18,000+ partners across 30+ countries and used by admins at 110+ regional hubs (TypeScript, Next.js, Supabase).",
      "Built tools to match mobile money payments to partners and automate WhatsApp messages. Fixed a bug that treated phone numbers from other countries as Ghanaian numbers.",
      "Built a read-only AI assistant for the partner database. Application code computes the figures and the model explains them.",
      "Archived 26,000+ legacy records and reconciled the new partner list against that archive as the team expanded to 30+ countries.",
    ],
    stack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "WhatsApp/SMS"],
  },
  {
    org: "Saxena Lab, Yale",
    highlight: "I’m adapting reinforcement learning controllers to new body models in MuJoCo.",
    role: "Research Assistant",
    context: "Computational neuroscience, Wu Tsai Institute · New Haven, CT",
    start: "Oct 2026",
    end: "Present",
    active: true,
    bullets: [
      "Generalizing muSim, the lab's reinforcement-learning controllers for MuJoCo musculoskeletal models, to new bodies, and making it modular and faster to train.",
    ],
    stack: ["Python", "PyTorch", "MuJoCo", "Reinforcement learning"],
  },
  {
    org: "The Faboratory, Yale",
    projectSlug: "exosense",
    highlight: "I wrote C++ firmware to estimate joint angles from motion sensors on a soft exosuit.",
    role: "Undergraduate Research Intern",
    context: "Soft robotics lab · New Haven, CT",
    start: "Aug 2025",
    end: "May 2026",
    bullets: [
      "Worked on smart wearable systems that combine sensors, soft actuators, and machine learning for adaptive motion support.",
      "Wrote C++ firmware for an upper-body soft exosuit. The rig combines four BNO085 IMUs on an I2C multiplexer with capacitive touch sensing. I wrote a quaternion library to estimate joint angles.",
    ],
    stack: ["C++", "Embedded", "IMUs", "Sensor fusion"],
  },
];

export const leadership = [
  {
    org: "Yale AI Association",
    role: "Project Director",
    dates: "Aug 2026 → Now",
    active: true,
    text: "I match undergraduates with semester-long teams building applied AI projects.",
  },
  {
    org: "Yale Model African Union",
    projectSlug: "ymau-registration-desk",
    role: "Lead Developer · Committee Chair",
    dates: "Nov 2025 → Now",
    active: true,
    text: `I built the registration portal that handled ${ymauScale.signups} delegate sign-ups and ${ymauScale.delegations} delegations for YMAU VI. I also chaired a committee of 30 delegates at the Accra conference.`,
  },
  {
    org: "Yale Africa Innovation Symposium",
    role: "Chief Technology Officer",
    projectSlug: "yais-platform",
    dates: "Aug 2026 → Now",
    active: true,
    text: "I lead technology for YAIS V. I launched the site and built ticketing, from registration through check-in. At YAIS IV, I co-led an AI founder simulation that won Best Innovation Lab.",
  },
  {
    org: "Goldman Sachs",
    projectSlug: "northline",
    role: "Emerging Leaders Series Fellow",
    dates: "Jan 2026 → Apr 2026",
    text: "Built the CAPM engine for Northline, a mutual fund calculator for first-time investors.",
  },
  {
    org: "Yale Computer Society",
    role: "Software Developer · Catalyst Mentor",
    dates: "Sep 2025 → May 2026",
    text: "I contributed to Yale Meals and mentored five students from their first React project through deployment.",
  },
];

// category: ai | product | robotics | game
// The index distinguishes prototypes and research from applications in use.
// A case study needs an identifiable role, an engineering decision, and evidence.
const eskom = { name: "Eskom Expo medal list", url: "https://exposcience.co.za/2021-eskom-expo-for-young-scientists-international-science-fair-medal-winners/" };

export const projects = [
  {
    title: "Komet",
    slug: "komet",
    stage: "In development",
    year: 2026,
    category: "product",
    description: "I worked on the native iOS and Android versions of a Yale dating app. I connected the phone’s photo picker to the existing crop tool and tested the app in the iOS Simulator and Android emulator.",
    tags: ["Capacitor", "JavaScript", "iOS", "Android"],
  },
  {
    title: "Plan-It",
    slug: "plan-it",
    stage: "Course project",
    year: 2026,
    category: "product",
    description: "I built a group trip planner for Yale ENAS 3110. Friends suggest activities and vote, then the app drafts a daily itinerary. Organizers can review suggestions and adjust the schedule on a map and calendar.",
    tags: ["Next.js", "Supabase", "Claude"],
  },
  {
    title: "Classmate",
    slug: "classmate",
    stage: "Course project",
    year: 2026,
    category: "product",
    description: "For our software engineering team project at Yale, I wrote the Canvas calendar importer and built the weekly schedule, including conflict markers. The planning assistant proposes changes and applies them to Classmate only after the student approves.",
    tags: ["Next.js", "TypeScript", "PostgreSQL", "iCalendar", "Vitest"],
  },
  {
    title: "Adventure Worlds",
    slug: "adventure-worlds",
    stage: "Product contribution",
    year: 2026,
    category: "product",
    description: "I worked on a family storytelling app that turns toys into narrated adventures. I synced text highlights to the narration, built a box customization and order review flow, and tested both checkout paths in Stripe’s sandbox.",
    tags: ["Next.js", "Supabase", "Stripe", "Audio"],
  },
  {
    title: "Mine",
    slug: "mine",
    stage: "Prototype",
    year: 2026,
    category: "ai",
    description: "I prototyped a search tool for two synthetic patient charts. The agent returns a quote for each finding. The server checks the quotation against the original text and sends mismatches back for correction.",
    tags: ["TypeScript", "Next.js", "Claude", "Retrieval"],
  },
  {
    title: "Better Office Hours",
    stage: "Hackathon winner",
    slug: "better-office-hours",
    year: 2026,
    cover: { replica: "OfficeHours", note: "This sample uses captions in place of live audio. Use the arrows below the board to step through the lesson.", scene: "board", host: "better office hours · voice session" },
    case: cases["better-office-hours"],
    featured: 3,
    category: "ai",
    award: "1st place · YaleAI x SpaceXAI Cursor Build Challenge",
    description:
      "A voice tutor that walks through problems by drawing diagrams, writing equations and marking up uploaded notes. In our winning prototype, I worked on what students see and hear, including what happens when they interrupt.",
    highlights: [
      "Custom SVG whiteboard engine with local LaTeX rendering and keyframe animations timed to the agent's speech.",
      "Voice loop with on-device speech detection, ElevenLabs transcription and speech, and interruption-safe turn-taking.",
    ],
    tags: ["Next.js", "TypeScript", "ElevenLabs", "Voice AI"],
    code: "https://github.com/Alienware2000/better-office-hours",
  },
  {
    title: "Intentionality",
    stage: "Live app",
    slug: "intentionality",
    year: 2025,
    cover: { replica: "Intentionality", note: "Users' accounts are private, so this copy of the logged-in app runs on sample data. The live site is linked above.", img: "/work/intentionality.jpg", alt: "Intentionality landing page", host: "intentionality.io · command center" },
    case: cases["intentionality"],
    category: "ai",
    metric: "300+ users",
    description:
      "I built a study app where students turn coursework into quests, earn XP in focus sessions and track streaks with friends. The planner works from their actual courses and calendar.",
    highlights: [
      "When an AI provider reaches its quota, the planner can switch to a second provider.",
      "The app syncs with Canvas and Google Calendar. Each database table enforces its own access rules.",
    ],
    tags: ["Next.js", "TypeScript", "Supabase", "LLMs"],
    live: "https://intentionality.io",
    preview: true,
  },
  {
    title: "Cloud Coding Agent",
    stage: "Experiment",
    slug: "cloud-coding-agent",
    year: 2026,
    cover: { replica: "CloudAgent", note: "The real app sits behind a login and makes paid model calls, so this copy plays example tasks through the same interface.", scene: "agent", host: "cloud-coding-agent" },
    case: cases["cloud-coding-agent"],
    category: "ai",
    description:
      "I split coding and verification between two agents. One works in a cloud sandbox. The other opens the app with read-only tools and tries to reproduce the requested behavior.",
    highlights: [
      "The test runner captures browser screenshots and computes the verdict for each check.",
      "I compared the verdicts against independent HTTP requests. The first run uncovered a cached page that made an offline app look healthy.",
    ],
    tags: ["TypeScript", "Agents", "Evals", "Sandboxes"],
  },
  {
    title: "BENMP Partner Platform",
    stage: "In use",
    slug: "benmp-partner-platform",
    year: 2026,
    cover: { replica: "PartnerImport", note: "Try importing a spreadsheet and correcting flagged rows. The example records are fictional.", scene: "hubs", host: "benmp partners · hub workspace" },
    case: cases["benmp-partner-platform"],
    featured: 6,
    category: "product",
    metric: "18,000+ partners · 110+ hubs",
    description:
      "I co-built a platform for an international organization with more than 18,000 partner records. Regional admins upload spreadsheets and fix errors before the office reconciles payments.",
    highlights: [
      "The Excel and CSV importer reads phone numbers in the context of the country that submitted the file.",
      "The office can reconcile bank and mobile money statements. A read-only assistant explains the totals calculated by the application.",
    ],
    tags: ["Next.js", "TypeScript", "Supabase", "PostgreSQL"],
  },
  {
    title: "Mars Rover Autonomy",
    stage: "Simulation",
    slug: "mars-rover-autonomy",
    year: 2026,
    cover: { video: "/videos/rover/sim-lab.mp4", img: "/videos/rover/sim-lab.jpg", alt: "Rover Sim Lab replaying a full simulated drive: the planner map fills in as the rover explores, beside the synced 3D view and telemetry", host: "rover sim lab · across the yard (simulation)", note: "A full simulated drive in Rover Sim Lab, which I built: the planner's map fills in as the rover explores, next to the synced 3D view and telemetry. Six minutes of driving at 12x speed." },
    case: cases["mars-rover-autonomy"],
    featured: 1,
    category: "robotics",
    metric: "URC 2027 · Autonomy Lead",
    description:
      "I lead autonomy for Yale’s Mars rover. I built the planner, driving controls and mission runner in ROS 2, plus a MuJoCo simulator that runs the same code on surveyed competition terrain. The rover completed 2,066 of 2,129 simulated routes.",
    tags: ["ROS 2", "Python", "MuJoCo", "Path planning", "Simulation"],
  },
  {
    title: "TicketDodge",
    stage: "Hackathon project",
    slug: "ticketdodge",
    year: 2026,
    cover: { img: "/work/ticketdodge.jpg", alt: "TicketDodge map showing ticket risk near Broadway" },
    case: cases["ticketdodge"],

    category: "product",
    award: "Best Use of Cursor · Ramp Builders Cup",
    description: "I mapped ticket patterns on eight streets near the Flatiron District. A driver can compare streets using the starting hour and the planned length of a stay.",
    tags: ["Next.js", "TypeScript", "Leaflet", "Open data"],
    live: "https://ticketdodge.vercel.app",
    preview: true,
    code: "https://github.com/Alienware2000/ticketdodge",
  },
  {
    title: "Ember Run",
    stage: "Playable prototype",
    slug: "ember-run",
    year: 2026,
    cover: { video: "/videos/ember.mp4", img: "/work/emberrun.jpg", host: "Ember Run · Chapter one", note: "Use the arrow keys to move, Space to jump and Shift to dash. Chain moves to build speed.", alt: "A courier jumping across the rooftops in Ember Run" },
    case: cases["ember-run"],
    featured: 4,
    category: "game",
    description:
      "A 2D anime parkour game about flow and momentum. Six characters with distinct kits, three chapters, boss fights, and music synthesized in code.",
    tags: ["Phaser 3", "JavaScript", "WebAudio"],
    live: "https://ember-run.vercel.app",
    preview: true,
  },
  {
    title: "YMAU Registration and Review Desk",
    stage: "In use",
    slug: "ymau-registration-desk",
    year: 2026,
    cover: { replica: "RegistrationDesk", note: "The real desk holds delegates' personal data, so this copy of it runs on sample data.", img: "/work/ymau.jpg", alt: "Yale Model African Union VI homepage", host: "secretariat desk · yalemodelau.org" },
    case: cases["ymau-registration-desk"],
    featured: 2,
    metric: `${ymauScale.signups} delegate sign-ups`,
    category: "product",
    description:
      `The portal I built for Yale Model African Union handled ${ymauScale.signups} delegate sign-ups and ${ymauScale.delegations} delegations. I integrated Stripe checkout and built the financial aid review desk.`,
    tags: ["Next.js", "Stripe", "PostgreSQL"],
    live: "https://www.yalemodelau.org",
    preview: true,
  },
  {
    title: "Crazyflie Drone Swarm",
    stage: "Simulation",
    slug: "drone-swarm",
    year: 2026,
    cover: { video: "/videos/drone/what-it-knows.mp4", img: "/videos/drone/what-it-knows.jpg", alt: "A simulated drone with four narrow sensor beams crossing an obstacle field, beside its own fading memory of what it has seen", host: "sim lab · four beams and a fading memory (simulation)", note: "An early simulation with a small drone. On the left you can see every obstacle. On the right you see what the drone knows from four distance sensors. The red dashes show where it thinks it is." },
    case: cases["drone-swarm"],
    featured: 5,
    category: "robotics",
    metric: "O'Hern Lab · Yale",
    description:
      "At Yale’s O’Hern Lab, I built swarm simulations and trained a pilot with four range sensors. It reached 94.9% of goals on 10,000 unseen courses with a known position and 40 seconds. My grid planner reached 87.2% under the same conditions.",
    tags: ["Python", "JAX", "MuJoCo", "Reinforcement learning", "Crazyflie"],
  },
  {
    title: "Eli",
    slug: "eli",
    stage: "Hackathon prototype",
    cover: {
      replica: "EliBoard",
      fluid: true,
      host: "Eli · sample campus board",
      note: "Switch between the original announcements and the board, then select a pin to see its source. This illustration uses fictional events and runs entirely in your browser.",
    },
    case: cases.eli,
    year: 2026,
    category: "ai",
    award: "1st place · Yale Computer Society x SpaceX Super Intelligence Grokathon",
    description:
      "I built Eli to answer questions like “What’s happening on campus tonight?” It combines club announcements, Yale’s event calendar and dining menus on a 3D map. Students can open an event to check where the information came from.",
    tags: ["Next.js", "TypeScript", "Grok", "Agents", "MapLibre", "SQLite"],
    code: "https://github.com/Alienware2000/Eli",
    press: { name: "Yale Daily News", url: "https://yaledailynews.com/articles/yale-computer-society-brings-spacex-sponsored-ai-hackathon-to-coders" },
  },
  {
    title: "Ocura",
    slug: "ocura",
    stage: "Hackathon prototype",
    year: 2026,
    category: "ai",
    award: "2nd place · Google x Yale SOM Build with AI Hackathon",
    description:
      "A voice assistant prototype for people who are blind or have low vision. I built the camera-to-speech pipeline and prototyped a background search that can interrupt the assistant when an object appears.",
    tags: ["Python", "Gemini", "Streaming TTS", "Voice AI"],
  },
  {
    title: "YAIS Platform",
    stage: "Live site",
    slug: "yais-platform",
    year: 2026,
    cover: { img: "/work/yais.jpg", alt: "Yale Africa Innovation Symposium homepage", host: "yaleafricainnovation.org" },
    case: cases["yais-platform"],
    category: "product",
    metric: "Ticket sales live",
    description:
      "Website and ticketing platform for the Yale Africa Innovation Symposium, live at yaleafricainnovation.org. Registration with an emailed code, Stripe checkout, promo and complimentary tickets, one QR pass per attendee and a phone check-in desk. Sales opened by themselves at midnight on Nov 15.",
    tags: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Stripe"],
    live: "https://www.yaleafricainnovation.org",
  },
  {
    title: "Press Archive",
    slug: "press-archive",
    stage: "Prototype",
    year: 2026,
    category: "ai",
    description:
      "A research tool that turns exported news articles into a searchable archive, then uses an LLM to code tone and events, with human-agreement checks.",
    tags: ["Next.js", "PostgreSQL", "Python", "Claude"],
  },
  {
    title: "Northline",
    slug: "northline",
    stage: "Fellowship project",
    year: 2026,
    category: "product",
    description:
      "A mutual fund calculator for first-time investors that forecasts returns with CAPM, built in the Goldman Sachs Emerging Leaders Series. I wrote the CAPM API, fund risk matching, and the dashboard rewrite.",
    tags: ["Java", "Spring Boot", "React"],
    code: "https://github.com/Goldman-Sachs-Emerging-Leaders-Group2/Goldman-Emerging-Leaders-Group2",
  },
  {
    title: "Seto Lab website",
    slug: "seto-lab",
    stage: "Prototype",
    year: 2026,
    category: "product",
    description: "I explored nine designs for a Yale research lab’s website, including a rotatable globe for field sites and satellite imagery that readers can compare across years.",
    tags: ["JavaScript", "CSS", "Data visualization"],
  },
  {
    title: "Roll Call",
    slug: "roll-call",
    stage: "Local tool",
    year: 2026,
    category: "ai",
    description: "I compared four speech APIs on the same recording. In Roll Call, you can select a stretch of the waveform and score two things separately. Did the service identify the speaker? Did it get the words right?",
    tags: ["Python", "FastAPI", "FFmpeg", "Diarization"],
  },
  {
    title: "Resonance",
    slug: "resonance",
    stage: "Prototype",
    year: 2026,
    category: "product",
    description: "A music recognition prototype that records a short clip in the browser and sends it to a song identification service.",
    tags: ["TypeScript", "Web Audio", "React"],
  },
  {
    title: "AlliedBridge",
    slug: "african-allied-health-network",
    stage: "Private app",
    year: 2026,
    category: "product",
    description:
      "A private app for an allied health summit, formerly called African Allied Health Network. Members can find each other by specialty, connect and send messages in real time.",
    tags: ["Next.js", "Supabase", "PWA"],
  },
  {
    title: "APO Skincare",
    slug: "apo-skincare",
    stage: "Storefront",
    year: 2026,
    category: "product",
    description: "I worked on the storefront and connected two product sizes to Stripe checkout. I also prepared the site for Vercel, including clean URLs and image sizing.",
    tags: ["JavaScript", "Stripe", "Vercel"],
  },
  {
    title: "HJC Portal",
    slug: "hjc-portal",
    stage: "Conference tool",
    year: 2026,
    category: "product",
    description:
      "A conference logistics portal that replaced spreadsheets. Staff sign in with an access code, manage itineraries across three roles and export records as PDFs or CSVs. An audit log tracks changes.",
    tags: ["Next.js", "Supabase"],
    code: "https://github.com/Alienware2000/HJC-Portal",
  },
  {
    title: "YArt Match",
    slug: "yart-match",
    stage: "Team project",
    year: 2026,
    category: "product",
    description: "A team project using the Yale University Art Gallery collection. I built the original profile, its statistics API and a chart of favorites by century. I also improved keyboard navigation and the chat interface.",
    tags: ["Django", "React", "REST API"],
  },
  {
    title: "Biomedical Research Agent",
    slug: "biomedical-research-agent",
    stage: "CLI tool",
    year: 2026,
    category: "ai",
    description: "A command-line research agent that answers biomedical questions with tools over PubMed, OpenAlex, UniProt, and the Protein Data Bank.",
    tags: ["Python", "Claude", "Tool use"],
    code: "https://github.com/Alienware2000/biomedical-research-agent",
  },
  {
    title: "CircleBack",
    slug: "circleback",
    stage: "Prototype",
    year: 2026,
    category: "ai",
    description: "Describe someone you just met and CircleBack adds them to a 3D graph of your contacts.",
    tags: ["Next.js", "FastAPI", "MongoDB", "ElevenLabs"],
    code: "https://github.com/Alienware2000/CircleBack",
  },
  {
    title: "Castle Generator",
    slug: "castle-generator",
    stage: "Experiment",
    year: 2026,
    category: "game",
    description: "A Python experiment that generates a Minecraft data pack for building a moated castle. It places the walls and floors before the ladders and lanterns that depend on them.",
    tags: ["Python", "Procedural generation", "Minecraft"],
  },
  {
    title: "YMAU Delegate Training Platform",
    slug: "ymau-delegate-training",
    stage: "In use",
    year: 2026,
    category: "product",
    description:
      "A video course for 335+ delegates, with quizzes and QR-verifiable certificates. The player merges watched intervals so skipping to the end won’t mark a video complete.",
    tags: ["Next.js", "Firebase", "TypeScript"],
    code: "https://github.com/dennisephraim/ymau-training-platform",
  },
  {
    title: "EESA Feast 2026",
    slug: "eesa-feast",
    stage: "Event site",
    year: 2025,
    category: "product",
    description: "The website for a national student conference, with patterns drawn in SVG from woven textile designs.",
    tags: ["Next.js", "Tailwind CSS", "SVG"],
    live: "https://eesa-feast.vercel.app",
  },
  {
    title: "Game Agents",
    slug: "game-agents",
    stage: "Experiment",
    year: 2025,
    category: "ai",
    description: "I wrote a planner and a set of grid worlds in Python. An MCP server lets a client inspect the world, choose a move and see the result.",
    tags: ["Python", "Agents", "MCP"],
    code: "https://github.com/Alienware2000/game-agents",
  },
  {
    title: "ExoSense",
    slug: "exosense",
    stage: "Lab research",
    year: 2025,
    category: "robotics",
    description: "I wrote firmware to calibrate an upper-body soft exosuit. A Feather nRF52840 reads four inertial sensors and capacitive touch signals to estimate joint angles.",
    tags: ["C++", "Embedded", "IMUs"],
    code: "https://github.com/Alienware2000/FaboIMUrig",
  },
  {
    title: "Academic Matcher",
    slug: "academic-matcher",
    stage: "Prototype",
    year: 2025,
    category: "ai",
    description: "A retrieval tool that matches students to research labs based on what professors actually work on.",
    tags: ["Python", "NLP", "FAISS"],
    code: "https://github.com/Alienware2000/Academic-Matcher",
  },
  {
    title: "Journal.ai",
    slug: "journal-ai",
    stage: "Prototype",
    year: 2025,
    category: "ai",
    description: "I built a journal that saves each entry alongside a suggested rewrite. If the rewrite service fails, the original still gets saved.",
    tags: ["Next.js", "Supabase", "Prisma", "OpenAI"],
    code: "https://github.com/Alienware2000/Journal.ai",
  },
  {
    title: "Imitation Learning Agents",
    slug: "imitation-learning",
    stage: "Research",
    year: 2022,
    category: "robotics",
    award: "Silver medal · Eskom Expo International Science Fair 2021",
    press: eskom,
    description: "In high school, I studied whether a simulated agent could learn a behavior from demonstrations. The project earned a silver medal at the 2021 Eskom Expo.",
    tags: ["Python", "Deep learning", "Simulation"],
  },
].map((project) => ({ ...project, blueprint: project.case?.arch ?? blueprints[project.slug] }));

// Add a dated progress note with npm run note. The website and its
// machine-readable versions share the same ordering and review date.
export const updated = updates[0].date;
export const building = currentProgress(updates);

export const categories = [
  { id: "all", label: "All" },
  { id: "ai", label: "AI & Agents" },
  { id: "product", label: "Products" },
  { id: "robotics", label: "Robotics & Hardware" },
  { id: "game", label: "Games" },
];

// tier: gold = competition wins, silver = fellowships and selections
export const achievements = [
  { tier: "gold", title: "1st Place", event: "Yale Computer Society x SpaceX Super Intelligence Grokathon", year: "2026", projectSlug: "eli", detail: "Eli · out of 150+ students", press: { name: "Yale Daily News", url: "https://yaledailynews.com/articles/yale-computer-society-brings-spacex-sponsored-ai-hackathon-to-coders" } },
  { tier: "gold", title: "1st Place", event: "YaleAI x SpaceXAI Cursor Build Challenge", year: "2026", projectSlug: "better-office-hours", detail: "Better Office Hours" },
  { tier: "gold", title: "Best Use of Cursor", event: "Ramp Builders Cup", year: "2026", projectSlug: "ticketdodge", detail: "TicketDodge" },
  { tier: "gold", title: "2nd Place", event: "Google x Yale SOM Build with AI Hackathon", year: "2026", projectSlug: "ocura", detail: "Ocura" },
  { tier: "gold", title: "Best Innovation Lab", event: "Yale Africa Innovation Symposium IV", year: "2026", detail: "Tech & AI Lab" },
  { tier: "silver", title: "Catapult Fellow", event: "Prometheus X", year: "2026", detail: "$5,000 grant" },
  { tier: "silver", title: "YC Startup School", event: "Y Combinator", year: "2026", detail: "Selected from 30,000+ applicants" },
  { tier: "silver", title: "Emerging Leaders Series", event: "Goldman Sachs", year: "2026", detail: "Selected fellow" },
  { tier: "silver", title: "Helix Fellow", event: "Yale Helix", year: "2025", detail: "Student-run startup incubator" },
  { tier: "silver", title: "ISEF Finalist", event: "International Science and Engineering Fair", year: "2023", detail: "Team research project · Ghana", press: { name: "Finalist directory, p. 34", url: "https://sspcdn.blob.core.windows.net/files/Documents/SEP/ISEF/2023/Attendees/Programs/Book.pdf#page=34" } },
  { tier: "silver", title: "Science Champion Award", event: "USAID", year: "2023", detail: "Science for international development" },
  { tier: "silver", title: "Silver Award", event: "Eskom Expo International Science Fair", year: "2021", projectSlug: "imitation-learning", detail: "Imitation learning research", press: eskom },
];

export const skills = [
  { title: "Languages", items: ["Python", "TypeScript/JavaScript", "Rust", "C++", "C", "SQL"] },
  { title: "ML & Robotics", items: ["PyTorch", "JAX", "Hugging Face (PEFT)", "ROS 2", "Nav2", "MuJoCo", "Gazebo", "EKF-SLAM"] },
  { title: "Web & Infrastructure", items: ["Next.js", "FastAPI", "PostgreSQL", "Supabase", "Redis", "Stripe", "Tauri", "Docker", "Linux", "GitHub Actions"] },
];

export const education = [
  {
    school: "Yale University",
    degree: "B.S. Electrical Engineering and Computer Science",
    dates: "Expected May 2028",
    detail:
      "Coursework: Data Structures, Systems Programming, Software Engineering, Full-Stack Web, Intro to Machine Learning, Intro to AI, HCI, Linear Algebra, Discrete Math",
  },
];

export const about = [
  "I study electrical engineering and computer science at Yale, where I lead autonomy for our Mars rover team. I’ve also built tools for researchers, students, and the people who run conferences.",
  "Big Hero 6 and Iron Man helped get me into engineering. During lockdown, I wrote code on a Raspberry Pi plugged into our family TV. I still love the moment something I sketched starts moving on its own.",
  "I like watching what happens after a test passes. In one simulation, my drone reached the goal by flying around the entire obstacle course. A coding agent I built once approved a web app after I’d turned off its server. In both cases, I had to rethink what I was measuring.",
  "I love video games, especially the mechanics behind them. Building Ember Run gave me an excuse to figure out how to race a ghost of my best run.",
];

// Order here drives the nav and the 1 to 7 keyboard shortcuts
// The desktop header shows primary links. Phones keep Work and Experience on the bar.
export const SECTIONS = [
  { id: "work", label: "Work", primary: true },
  { id: "experience", label: "Experience", primary: true },
  { id: "now", label: "Drawing board", primary: true },
  { id: "projects", label: "Index", primary: true },
  { id: "leadership", label: "Leadership" },
  { id: "awards", label: "Awards" },
  { id: "skills", label: "About", primary: true },
];

export const projectBySlug = new Map(projects.map((project) => [project.slug, project]));

// Use the same article title in the robot, the index and the project itself.
export const notebook = ["drone-swarm", "better-office-hours", "ymau-registration-desk"].map((slug) => {
  const project = projectBySlug.get(slug);
  return { slug, project: project.title, title: project.case.noteTitle };
});

// Keep long reads in gallery order and short blueprints in project order.
export const guides = projects.filter((p) => !p.case);
export const caseStudies = projects
  .filter((p) => p.case)
  .sort((a, b) => (a.featured ?? 99) - (b.featured ?? 99));

// An article is another way into its project. Keep the robot's reading order
// without changing the gallery or creating a second feed of individual notes.
export const articles = [
  ...notebook.map(({ slug }) => projectBySlug.get(slug)),
  ...caseStudies.filter((p) => !notebook.some((n) => n.slug === p.slug)),
];
