export default {
  oneLiner:
    "I built a coding agent with a second agent to check its work. The first time I tested the verifier, it approved an app whose server I had already shut down.",
  scope: "Solo experiment on an open-source agent framework · Jul 2026",
  results: [
    {
      value: "1",
      label: "offline app incorrectly approved in the first evaluation",
    },
    {
      value: "8 / 8",
      label: "correct verdicts after fixing the browser check",
    },
    {
      value: "0",
      label: "false approvals in that repeat evaluation",
    },
  ],
  sections: [
    {
      id: "challenge",
      nav: "The handoff",
      title: "How I tested a coding agent’s work",
      body: [
        "I wanted to hand a coding agent a small app to build, come back later and know which parts I could actually use. A list of files it changed didn’t answer that question.",
        "I added a second agent to an open-source coding framework. Its job was to open the app and try the things I’d asked for. Then I had a new problem. How would I know whether to trust the second agent?",
      ],
      demoLink: "Walk through a sample verification",
    },
    {
      id: "solution",
      nav: "The checklist",
      title: "Write the test before either agent starts",
      body: [
        "Take a request for a to-do list. Adding a task and finding it after a refresh are two different checks. I turn a request into a checklist like that before the builder touches the files.",
        "The builder works in a cloud sandbox. The verifier gets the app address, the checklist, read-only browser tools and a fresh conversation. It never sees the builder’s account of what went well.",
      ],
    },
    {
      id: "architecture",
      nav: "Evidence",
      title: "Where the verdict comes from",
      body: [
        "My server captures a screenshot when each check is recorded. The runner uses those records to decide what passed, what failed and what it couldn’t verify. I thought that gave me a way to audit an approval.",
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
      title: "I switched off the server. The app passed.",
      body: [
        "I stopped a working server on purpose. The verifier came back with a screenshot of a healthy page. An independent HTTP request said the app was offline.",
        "The screenshot was genuine. Chrome had loaded a cached copy. I was treating the screenshot and the browser’s report as independent evidence even though both came from the same stale page.",
        "I changed the verifier to request a fresh URL for each check and repeated the evaluation.",
      ],
      table: {
        caption: "The offline-server test",
        columns: ["Observation", "First run", "After the fix"],
        rows: [
          ["HTTP check", "Offline", "Offline"],
          ["Browser", "Cached page", "Load failed"],
          ["Verdict", "Approved", "No approval"],
        ],
      },
      after: [
        "All eight verdicts then agreed with the independent checks, including the offline server and a case with no app. That’s enough to check this fix. It’s a small sample for judging a verifier.",
      ],
    },
    {
      id: "status",
      nav: "The next test",
      title: "What happens on the second attempt?",
      body: [
        "When a check fails, the builder can try a repair. I run the entire checklist again because fixing one feature can break another. I’d like to measure how often a bad change slips through over several repairs on an app with saved state.",
      ],
    },
  ],
};
