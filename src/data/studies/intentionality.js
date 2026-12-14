export default {
  oneLiner:
    "I turned coursework into quests in a study planner for 300+ users. Students bring in deadlines, make a plan with Kofi and earn XP while they work.",
  scope: "Solo developer and designer · Dec 2025 to Mar 2026",
  results: [
    {
      value: "300+",
      label: "people have used Intentionality",
    },
    {
      value: "46",
      label: "Postgres tables with row-level access rules",
    },
    {
      value: "2",
      label: "AI providers behind the same planning assistant",
    },
  ],
  sections: [
    {
      id: "challenge",
      nav: "Engineering note",
      title: "What should count as a good study session?",
      body: [
        "I like the moment in a game when I can see how much closer I am to the next level. I wanted that feeling when I sat down to study. The tricky part was deciding what deserved a reward.",
        "Suppose I start a 30-minute focus session, then stop after two minutes. Awarding the full amount makes a long timer the fastest way to level up. Awarding nothing for a 29-minute session feels just as wrong.",
        "I put the scoring rule on the server. It takes the time since the session began, caps it at the planned length and starts awarding experience points halfway through. For a 30-minute session, that first point of eligibility is minute 15.",
      ],
    },
    {
      id: "solution",
      nav: "Focus scoring",
      title: "Let the clock decide",
      body: [
        "At 15 minutes the session earns 9 XP. At 29 minutes it earns 17. Finish all 30 and the score jumps to 23, including a five-point milestone bonus. The timer in the app is a display. The saved start time is what the server uses to calculate the award.",
        "I kept challenge and achievement bonuses separate so students could see what the session itself earned. A timer can measure elapsed time. Whether someone was paying attention for all 30 minutes remains an open question.",
      ],
      interactive: "focus",
      source: {
        label: "See the XP calculation",
        url: "https://github.com/Alienware2000/intentionality/blob/9cdcc3eea284da46009bf78a3d369973fcedaccc/app/lib/gamification.ts#L277-L362",
      },
    },
    {
      id: "planning",
      nav: "Daily planning",
      title: "From a messy thought to a quest",
      body: [
        "A calendar can tell me when a problem set is due. It can’t tell me that the next useful step is to redo question three. I built a place to capture thoughts like that before deciding where they belong.",
        "Kofi, the planning assistant, turns a note into suggested tasks. The daily planner checks the structure of each suggestion before showing it. If the model returns text it can’t parse, the planner asks for another phrasing and leaves the list empty.",
        "I eventually made conversions reversible. A student can turn a thought into a quest, change their mind and put it back. That small interaction matters on a page meant for ideas that are still taking shape.",
      ],
      source: {
        label: "Read the task parser",
        url: "https://github.com/Alienware2000/intentionality/blob/9cdcc3eea284da46009bf78a3d369973fcedaccc/app/api/ai/daily-plan/parse/route.ts#L172-L224",
      },
    },
    {
      id: "architecture",
      nav: "Architecture",
      title: "How a study day comes together",
      body: [
        "The app has two ways to fill a day. Calendar imports bring in commitments. Kofi proposes tasks from notes. Both paths meet in a student’s own planner, where regular edits, timers and scoring work independently of the model.",
      ],
      blueprint: {
        ownership:
          "I designed and built the planner, the calendar import, the database rules and Kofi’s provider routing. Google and Canvas supply events. Gemini and Groq suggest tasks.",
        caption:
          "The shared boundary is the signed-in student. Each route works with that account, and Postgres checks access again on each table.",
        trace: "Follow a study plan",
        example:
          "A problem set is due on Friday. Follow a calendar import and a student’s note as Kofi helps turn them into a plan.",
        flow: [
          {
            via: ["events"],
            title: "Bring in the deadline",
            detail:
              "The planner API reads Friday’s deadline and keeps the event ID so a later edit can update it.",
          },
          {
            via: ["entries"],
            title: "Save it to the right account",
            detail: "Postgres checks access before saving the deadline with this student’s records.",
          },
          {
            via: ["edits"],
            title: "Add a thought",
            detail: "The student writes “redo question three” and asks the planner to turn it into a task.",
          },
          {
            via: ["notes"],
            title: "Check the request",
            detail: "The API passes the note to Kofi’s router, which checks the student’s daily allowance.",
          },
          {
            via: ["prompt"],
            title: "Choose a model",
            detail:
              "Kofi tries Gemini first for planning and can switch to Groq if the first provider is unavailable.",
          },
          {
            via: ["draft"],
            title: "Receive a suggestion",
            detail:
              "The selected model sends back a proposed task. The student hasn’t accepted anything yet.",
          },
          {
            via: ["response"],
            title: "Check the format",
            detail:
              "The API checks the structure of the reply. If it can’t read it, it asks the student to rephrase.",
          },
          {
            via: ["preview"],
            title: "Show the quest",
            detail: "The student sees the suggested task in the planner and can decide whether to keep it.",
          },
        ],
        grid: ["cal api app", "db router llm"],
        narrow: ["cal app", "api db", "router llm"],
        nodes: [
          {
            id: "cal",
            sketch: "calendar",
            label: "Calendar feeds",
            tech: "Google · Canvas",
            detail:
              "The sync reads events from linked calendars. For an iCalendar feed it keeps the source identifier so an edit can update the original import.",
          },
          {
            id: "api",
            sketch: "server",
            label: "Planner API",
            tech: "Next.js",
            mine: true,
            detail:
              "Signed-in routes reconcile calendar entries and accept student edits. A planning request can also ask Kofi for suggested tasks.",
          },
          {
            id: "db",
            sketch: "records",
            label: "Student records",
            tech: "Postgres · RLS",
            mine: true,
            detail:
              "Tasks, habits and focus sessions belong to a user. I wrote 44 migrations and applied row-level security across 46 tables.",
          },
          {
            id: "app",
            sketch: "planner",
            label: "Daily planner",
            tech: "Quests · timer",
            mine: true,
            detail:
              "The student chooses a task and starts a session. The interface shows progress while the server keeps the start time used to calculate XP.",
          },
          {
            id: "router",
            sketch: "switchboard",
            label: "Kofi router",
            tech: "Limits · retries",
            mine: true,
            detail:
              "I choose the first provider by feature, check the user’s daily allowance and skip providers that have recently failed repeatedly.",
          },
          {
            id: "llm",
            sketch: "neural",
            label: "Model services",
            tech: "Gemini · Groq",
            detail:
              "The selected service proposes tasks. The application checks the response and decides what the student sees. These are external services.",
          },
        ],
        edges: [
          {
            from: "cal",
            to: "api",
            label: "events",
          },
          {
            from: "app",
            to: "api",
            label: "edits",
            reply: "preview",
          },
          {
            from: "api",
            to: "db",
            label: "entries",
          },
          {
            from: "api",
            to: "router",
            label: "notes",
            reply: "response",
          },
          {
            from: "router",
            to: "llm",
            label: "prompt",
            reply: "draft",
          },
        ],
      },
    },
    {
      id: "decisions",
      nav: "AI reliability",
      title: "When a free model hits its limit",
      body: [
        "A five-minute planning ritual depends on a service I don’t control. The app can be healthy while one provider has exhausted its free allowance. A student asking for tomorrow’s tasks shouldn’t have to know which model is available.",
        "I route planning and chat to Gemini first. Insights try Groq first. Each feature has a second provider and its own daily limit per student. Three consecutive failures take a provider out of rotation for one minute.",
        "That circuit breaker lives in memory. Two server instances can disagree about which provider is healthy. A shared health record would be the next thing to evaluate if requests were spread across more instances.",
      ],
      source: {
        label: "Inspect the provider router",
        url: "https://github.com/Alienware2000/intentionality/blob/9cdcc3eea284da46009bf78a3d369973fcedaccc/app/lib/ai-router.ts",
      },
    },
    {
      id: "status",
      nav: "Where it stands",
      title: "What shipped",
      body: [
        "The live app includes the planner, Kofi, focus sessions, habits and social progress. The demo above uses a sample account. Try capturing a thought, then look at how a quest fits into the day.",
      ],
    },
  ],
};
