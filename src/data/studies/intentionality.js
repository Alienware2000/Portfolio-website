export default {
  oneLiner:
    "I turned coursework into quests in a study planner for 300+ users. Students bring in deadlines, make a plan with Kofi and earn XP while they work.",
  scope: "Solo developer and designer · Dec 2025 to present",
  ongoing: true,
  results: [
    {
      to: "status",
      value: "300+",
      label: "people have used Intentionality",
    },
    {
      to: "sync",
      value: "2",
      label: "calendar sources, Canvas and Google Calendar",
    },
    {
      to: "solution",
      value: "30 min",
      label: "to earn the first focus bonus",
    },
  ],
  sections: [
    {
      id: "challenge",
      nav: "One study session",
      title: "Turning a deadline into a plan for today",
      body: [
        "My calendar says the problem set is due Friday. It’s Tuesday. What I actually need to do is go back to question three, figure out where I got stuck and take that question to office hours.",
        "I built Intentionality to help me close that gap. I can drop a half-formed thought into the app, turn it into a small task and start a timer. I call those tasks quests because I like watching a progress bar move in a game. The hard part was deciding what gets to move it.",
      ],
      demoLink: "Plan a day in a sample account",
    },
    {
      id: "planning",
      nav: "Making a task",
      title: "What should happen to a rough note?",
      body: [
        "The deadline can come from Canvas or Google Calendar. The next step usually comes from me. I type “redo three before office hours” into a scratch space and ask Kofi, the planning assistant, to suggest a task.",
        "A suggestion is easy to get wrong. Maybe I really meant to ask the instructor for a hint. I can edit the task or put it back in my notes. The planner needs to keep both the original deadline and my own changes straight.",
      ],
    },
    {
      id: "architecture",
      nav: "How the planner works",
      after: [
        "The model proposes a task. My server checks that the reply has the fields the planner understands. That can catch a missing title. It can’t tell whether “three” means question three or three o’clock, so the student gets the last word.",
        "Once I choose a task, I can start a focus session even if the model goes offline. The server calculates the reward from the clock.",
      ],
      title: "Which decisions belong to the assistant?",
      body: [
        "Follow the assignment and my note through the planner. Notice where the AI is involved and where the app can work without it.",
      ],
      blueprint: {
        ownership:
          "I designed and built the planner, the calendar import, the database rules and Kofi’s provider routing. Google and Canvas supply events. Gemini and Groq suggest tasks.",
        caption:
          "Kofi proposes a task. The planner checks its structure, and the student chooses whether to keep it.",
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
              "An imported event keeps a link to its source. When a class moves, sync can find the original record and update it.",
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
              "Tasks, habits and focus sessions belong to a student. I use database rules that check which records the signed-in person can read and change.",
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
      nav: "Earning points",
      title: "What’s a 29-minute session worth?",
      body: [
        "If I set a 30-minute timer and quit after two minutes, I shouldn’t get the full reward. If I work for 29 minutes and lose every point, I’ll probably leave the timer running next time.",
        "I give credit halfway through a session. The server uses the saved start time, caps credit at the planned duration and awards 0.6 experience points per minute, rounded to the nearest point. Reaching 30 minutes adds a five-point bonus.",
        "Move the timer from 14 to 15 minutes, then from 29 to 30. Those two jumps in the graph are choices I made about which behavior to reward.",
      ],
      interactive: "focus",
      after: [
        "At 15 minutes I get 9 points. At 29 I get 17. At 30 I get 23. I can measure how long I left a session running. I still need the student to judge whether question three makes any more sense.",
      ],
    },
    {
      id: "sync",
      nav: "Calendar changes",
      title: "If I move office hours, what else moves?",
      kicker: "December 29, 2026",
      body: [
        "Suppose an instructor puts office hours on Google Calendar for four. I put a study block in Intentionality for the same time. Then the instructor moves office hours to five. A refresh should move their event and leave mine at four.",
        "I changed Google Calendar sync so it can’t delete a student’s own plans. When I import an event, I keep its calendar and event IDs alongside the ID of the task or time block I created. That’s how the next refresh finds the right record, even if its title and time both change.",
      ],
      after: [
        "In this version I skip cancelled Google events and the sync doesn’t delete local entries. That choice protects a student’s work, but an imported event can stay on the schedule after it disappears from Google. Handling that case is different from recognizing an ordinary edit.",
      ],
    },
    {
      id: "status",
      nav: "What’s live",
      title: "What’s in the app today",
      body: [
        "More than 300 people have used Intentionality. The live app includes the planner, focus sessions, habits and shared progress with friends. The calendar changes shipped in December. The larger redesign I’m planning for version 2 is still in progress.",
      ],
    },
    {
      id: "decisions",
      nav: "When a model fails",
      title: "What if the planning service stops answering?",
      body: [
        "A student shouldn’t have to wait through the same delay on every request. Kofi tries Gemini first for planning and chat, and Groq first for background insights. Either can serve as a backup.",
        "After three consecutive failures, the app stops trying that provider for a minute. That pause is called a circuit breaker. It gives a struggling service time to recover. My counter lives on each server, so two servers can temporarily disagree about which provider is available.",
      ],
      optional: true,
    },
  ],
};
