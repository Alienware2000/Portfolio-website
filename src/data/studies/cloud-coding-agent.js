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
      nav: "Engineering note",
      title: "How a cached page fooled my agent",
      body: [
        "I stopped the server on purpose, then asked the agent to check the app. It came back with a passing verdict and a screenshot of a perfectly healthy page.",
        "Both pieces of evidence came from the same browser. Chrome had served the old page from its cache. The screenshot was genuine. I’d designed a check that could pass without the server ever answering.",
        "An independent HTTP request caught the disagreement. I changed the verifier’s navigation to request a fresh URL on each check, then ran the evaluation again.",
      ],
    },
    {
      id: "solution",
      nav: "The verifier",
      title: "Define success before writing code",
      body: [
        "I wanted to be able to hand off a small app, come back later and know what actually worked. I start by turning the request into a checklist of things a person could try in a browser. That happens before the builder edits the project.",
        "The builder works in an E2B sandbox. When it finishes, a verifier opens the running app with a fresh conversation and read-only tools. It gets the checklist and the app address. The builder’s explanation of what it fixed stays out of that conversation.",
        "I made the server take a screenshot when each check is recorded. The test runner derives the final verdict from those records and can return “unable to verify” when it lacks evidence.",
      ],
    },
    {
      id: "architecture",
      nav: "Architecture",
      title: "One writer and a separate observer",
      body: [
        "A Next.js route coordinates the turn. The builder can change files. The verifier can use the browser. Both interact with the same sandbox, so the verifier can check the exact version the user would open.",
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
      nav: "Evaluation",
      title: "Make the test fail on purpose",
      body: [
        "A working demo is a weak test of a verifier. I added a control with no app and a case where I stopped an otherwise working server. HTTP checks outside both agents gave me an independent result to compare with the browser’s verdict.",
        "After the cache fix, all eight verdicts matched the independent checks. The offline case mattered most because I knew exactly what the verifier had to catch. Eight checks are still a small experiment. They can’t establish how the system will behave on an arbitrary codebase.",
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
    },
    {
      id: "status",
      nav: "Limits",
      title: "A fix can break a different step",
      body: [
        "On a repair attempt I send the failed checks back to the builder and rerun the entire checklist afterward. It takes another browser session, but it can catch a regression in something that passed earlier.",
        "What I’d measure next is how often a bad result slips through over repeated attempts on larger, stateful apps. The demo here illustrates one verification run using sample data.",
      ],
    },
  ],
};
