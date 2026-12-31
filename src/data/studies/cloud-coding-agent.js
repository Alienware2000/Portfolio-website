export default {
  oneLiner:
    "I built a coding agent with a second agent to check its work. The first time I tested the verifier, it approved an app whose server I had already shut down.",
  scope: "Solo experiment on an open-source agent framework · Jul 2026",
  results: [
    {
      to: "decisions",
      value: "1",
      label: "offline app incorrectly approved in the first evaluation",
    },
    {
      to: "decisions",
      value: "8 / 8",
      label: "correct verdicts after fixing the browser check",
    },
  ],
  sections: [
    {
      id: "challenge",
      nav: "What counts as done?",
      title: "How do you test a coding agent’s work?",
      body: [
        "You ask a coding agent to build a to-do list. It tells you it saved your tasks. You close the tab, open the app again and the list is empty.",
        "I wanted to be able to walk away from a build and come back to something more useful than a list of files the agent had edited. Which parts of the app actually worked?",
        "I added a second agent to an open-source coding project. I gave it a browser and one job. Try the app the way a user would. That left me with a new question. How could I test the tester?",
      ],
      demoLink: "Walk through a sample verification",
    },
    {
      id: "solution",
      nav: "A testable request",
      title: "What would convince you a task was saved?",
      body: [
        "Before the builder starts, my app turns the request into a checklist. For a to-do list, one check might be to add “Buy milk” and see it appear. A second would be to reload the page and find it again. Passing the first tells us very little about the second.",
        "The builder writes and runs the code on a temporary computer in the cloud. I give the second agent the checklist and the app’s address in a fresh conversation. It can use the interface, but it can’t edit the code or read the builder’s explanation of what should work.",
      ],
    },
    {
      id: "architecture",
      nav: "Collecting evidence",
      after: [
        "As the verifier tests a feature, it records what it saw. My server takes a screenshot at that moment. Code then uses the saved checks to decide which items passed, failed or still lack evidence.",
      ],
      title: "How a check earns a tick",
      body: [
        "Follow a check to the evidence log. Where do the screenshot and the verifier’s observations come from?",
      ],
      blueprint: {
        ownership:
          "I added the checklist, browser verification and evidence log to an existing coding agent. I also wrote the evaluation that checked the verifier’s verdicts.",
        caption:
          "The browser verifier runs inside the agent loop. The independent HTTP checks run during evaluation and can catch a mistaken approval.",
        trace: "Follow one request",
        example:
          "A user asks for a small web app. Follow the request from the first prompt to the evidence behind the verdict.",
        flow: [
          {
            via: ["task"],
            title: "Start a build",
            detail:
              "The conversation sends the original request to a coordinator that starts an isolated workspace.",
          },
          {
            via: ["criteria"],
            title: "Define a passing test",
            detail: "A separate model call turns the request into actions a person could check in a browser.",
          },
          {
            via: ["build"],
            title: "Give the agent the task",
            detail:
              "The coordinator hands the build to the coding agent. The acceptance checks are already set.",
          },
          {
            via: ["edits"],
            title: "Run the changes",
            detail:
              "The builder edits files and starts the app in the sandbox, which serves it at a browser address.",
          },
          {
            via: ["test"],
            title: "Start an independent check",
            detail: "The verifier gets the checklist and the app address in a fresh conversation.",
          },
          {
            via: ["browser"],
            title: "Try the running app",
            detail:
              "The verifier opens the app in a browser. A fresh URL keeps an old cached page from passing the check.",
          },
          {
            via: ["checks"],
            title: "Keep the evidence",
            detail:
              "The server records the checks and screenshots. If the evidence is incomplete, the result can be “unable to verify.”",
          },
        ],
        grid: ["ui route plan", "builder verifier db", ". sandbox ."],
        narrow: ["ui plan", "route db", "builder verifier", "sandbox ."],
        nodes: [
          {
            id: "ui",
            sketch: "chat",
            label: "Chat",
            tech: "Next.js",
            detail:
              "The conversation supplies the request and displays the result of each check, including screenshots and a final verdict.",
          },
          {
            id: "route",
            sketch: "switchboard",
            label: "Turn coordinator",
            tech: "Streamed response",
            mine: true,
            detail:
              "My route starts the sandbox, coordinates the build and verification phases and streams tool activity back to the conversation.",
          },
          {
            id: "plan",
            sketch: "checklist",
            label: "Checklist",
            tech: "Fresh model call",
            mine: true,
            detail:
              "I turn the original request into observable browser checks before the build begins. The builder can’t quietly redefine success after seeing what it managed to implement.",
          },
          {
            id: "builder",
            sketch: "robot",
            label: "Coding agent",
            tech: "Claude",
            detail:
              "The existing coding agent can edit and run the app. When asked for a fix, it receives the failures and their evidence.",
          },
          {
            id: "sandbox",
            sketch: "browser",
            label: "Running app",
            tech: "E2B sandbox",
            detail:
              "The sandbox holds the project and serves it at a browser-accessible URL. It gives the builder and verifier a shared application to work with.",
          },
          {
            id: "verifier",
            sketch: "inspect",
            label: "Browser verifier",
            tech: "Read-only tools",
            mine: true,
            detail:
              "I give the observer a fresh context. The server captures evidence as the verifier attempts the checklist and code derives a verdict.",
          },
          {
            id: "db",
            sketch: "records",
            label: "Evidence log",
            tech: "Neon Postgres",
            mine: true,
            detail:
              "I persist the checks and traces so I can inspect the sequence of tool calls, failures and timings after a turn.",
          },
        ],
        edges: [
          {
            from: "ui",
            to: "route",
            label: "task",
          },
          {
            from: "route",
            to: "plan",
            label: "criteria",
          },
          {
            from: "route",
            to: "builder",
            label: "build",
          },
          {
            from: "route",
            to: "verifier",
            label: "test",
          },
          {
            from: "builder",
            to: "sandbox",
            label: "edits",
          },
          {
            from: "verifier",
            to: "sandbox",
            label: "browser",
          },
          {
            from: "verifier",
            to: "db",
            label: "checks",
          },
        ],
      },
    },
    {
      id: "decisions",
      nav: "The offline test",
      exercise: {
        question: "What did the browser actually prove?",
        columns: ["Server off", "First test", "Fixed test"],
        scenarios: [
          {
            label: "Open the page",
            rows: [
              ["Server check", "Offline", "Offline"],
              ["Browser", "Saved copy", "Load failed"],
            ],
            answer: "Only one browser reports a failure.",
            reason:
              "On the left, Chrome can show an old copy. On the right, the verifier asks for a fresh page.",
          },
          {
            label: "Check the proof",
            rows: [
              ["Screenshot", "Looks healthy", "Load failed"],
              ["Browser text", "Looks healthy", "Load failed"],
            ],
            answer: "Two observations can share one mistake.",
            reason:
              "The screenshot and the page text both come from the same browser. Neither independently proves that the server answered.",
          },
          {
            label: "See the verdict",
            rows: [
              ["Server check", "Offline", "Offline"],
              ["Verdict", "Approved", "No approval"],
            ],
            answer: "The second verdict agrees with the server check.",
            reason:
              "Changing the way the page was requested fixed this test. The verifier’s instructions stayed the same.",
          },
        ],
      },
      title: "I turned off the server. The app passed.",
      body: [
        "I deliberately stopped a working app and asked the verifier to check it again. I also sent a separate request directly to the server. That request failed, exactly as I expected. The verifier sent back an approval and a convincing screenshot.",
        "Chrome had saved a copy of the page and shown it again. The screenshot was genuine. It just answered the wrong question.",
        "I changed how the browser opened the app. For this test, adding a different query string to the address on each visit made Chrome request the page again. Compare the evidence before and after that change.",
      ],
      after: [
        "That kind of test is called fault injection. Break something on purpose so you know exactly what the checker should catch.",
        "I ran four cases twice each, including the stopped server and a case with no app at all. All eight verdicts agreed with the independent checks. The verifier gave no false approvals on that second run. That’s evidence for this fix. Eight runs would be far too few to tell you how often the agent will catch a bug in your app.",
      ],
    },
    {
      id: "status",
      nav: "After a repair",
      title: "What happens on the next attempt?",
      body: [
        "A failed check can go back to the builder with the evidence attached. After a repair I run the full checklist again. A change that makes “Buy milk” survive a refresh can still break adding the next task.",
        "I’d like to measure how well that holds up when several repairs happen in a row and a user already has data in the app.",
      ],
    },
  ],
};
