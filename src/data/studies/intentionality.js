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
      nav: "A study day",
      title: "Turning a problem set into a quest",
      body: [
        "My calendar could tell me a problem set was due Friday. What I needed on Tuesday was a reminder to redo question three. And once I sat down, I wanted the little bit of satisfaction I get from seeing a progress bar move in a game.",
        "I built Intentionality around that stretch between seeing a deadline and doing the work. A student can turn a rough note into a quest, start a timer and earn experience points for the session.",
      ],
      demoLink: "Plan a day in a sample account",
    },
    {
      id: "planning",
      nav: "The first task",
      title: "What should go on today’s list?",
      body: [
        "Google Calendar and Canvas bring in the deadlines. I added a scratch space for thoughts like “redo question three.” Kofi, the planning assistant, suggests tasks from those notes. The planner checks their structure before showing them.",
        "I made the conversion reversible. If a thought turns out to be a question for office hours, I can put it back without keeping a made-up task on my calendar.",
      ],
      source: {
        label: "Read the task parser",
        url: "https://github.com/Alienware2000/intentionality/blob/9cdcc3eea284da46009bf78a3d369973fcedaccc/app/api/ai/daily-plan/parse/route.ts#L172-L224",
      },
    },
    {
      id: "architecture",
      nav: "The planner",
      title: "Where Kofi’s part ends",
      body: [
        "Once a student has picked a task, the planner can save edits and run a session even if Kofi is unavailable. I kept the reward calculation on the server. That forced me to decide what a session was worth.",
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
      id: "solution",
      nav: "Scoring a session",
      title: "What is a 29-minute session worth?",
      body: [
        "Suppose I set a timer for 30 minutes and quit after two. Giving me the full reward makes a long timer the fastest way to level up. But zero points after 29 minutes feels just as wrong.",
        "I used the saved start time, capped the award at the planned duration and made a session eligible halfway through. Move the timer from minute 14 to 15, then from 29 to 30.",
      ],
      interactive: "focus",
      source: {
        label: "See the XP calculation",
        url: "https://github.com/Alienware2000/intentionality/blob/9cdcc3eea284da46009bf78a3d369973fcedaccc/app/lib/gamification.ts#L277-L362",
      },
      after: [
        "The first minute that qualifies earns 9 XP. At 29 minutes the session earns 17. Finishing earns 23, including a five-point bonus. I can reward time spent in a session. I can’t tell how much of it I spent paying attention.",
      ],
    },
    {
      id: "decisions",
      nav: "Service limits",
      title: "What happens when a model runs out of requests?",
      body: [
        "Planning and chat try Gemini first. Insights try Groq first. Each has a fallback provider and a daily limit per student.",
        "After three consecutive failures, a circuit breaker takes that provider out of rotation for a minute. The counter lives in memory, so two server instances can disagree about which provider is healthy.",
      ],
      source: {
        label: "Inspect the provider router",
        url: "https://github.com/Alienware2000/intentionality/blob/9cdcc3eea284da46009bf78a3d369973fcedaccc/app/lib/ai-router.ts",
      },
      optional: true,
    },
    {
      id: "status",
      nav: "The live app",
      title: "What students can use",
      body: [
        "More than 300 people have used the app. The live version includes the planner, focus sessions, habits and progress with friends. The portfolio demo uses a sample account.",
      ],
    },
  ],
};
