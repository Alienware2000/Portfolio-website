export default {
  oneLiner:
    "I built a campus assistant that puts events, meals and deadlines on a 3D map of Yale. Ask what’s happening tonight, then open a card to check its source.",
  scope: "Solo hackathon project · Yale Computer Society Grokathon · Nov 2026",
  results: [
    {
      to: "status",
      value: "1st place",
      label: "Yale Computer Society × SpaceX Super Intelligence Grokathon",
    },
    {
      to: "challenge",
      value: "3",
      label: "campus feeds connected in the prototype",
    },
    {
      to: "architecture",
      value: "5",
      label: "card types for events, meals, deadlines, plans and updates",
    },
  ],
  sections: [
    {
      id: "challenge",
      nav: "An evening at Yale",
      title: "Putting an evening at Yale on one map",
      body: [
        "I’m free after six. Where can I get dinner, and is anything happening nearby afterward?",
        "At Yale that question sends me through dining menus, club emails and the campus calendar. Even once I find something, I still have to figure out whether I can get across campus in time.",
        "For the Yale Computer Society Grokathon, I built Eli. You ask once and get a map with the meals, events and times on it. I kept the chat reply to a sentence so I could compare places without scrolling back through a conversation.",
      ],
      demoLink: "Compare four sample posts with the map",
    },
    {
      id: "architecture",
      nav: "From feeds to pins",
      after: [
        "A language model called Grok chooses which feeds to search. I wrote the tools that read those feeds and the code that checks each proposed card before the map displays it. Two sources can both be right and still give us one event too many.",
      ],
      title: "Who decides what goes on the map?",
      body: [
        "A club announces game night by email and lists it on the calendar. Follow those two search results to the same pin on the map.",
      ],
      blueprint: {
        ownership:
          "I built the campus feed readers, checked the model’s proposed cards and put them on the map. Grok decides which tools to call for a question.",
        caption:
          "The map uses New Haven time. A source panel gives the student a way to check a location, deadline or exception before making plans.",
        trace: "Follow one card",
        example:
          "Two announcements describe the same event. Follow a search for tonight’s plans and see why the board shows one card.",
        flow: [
          {
            via: ["entries"],
            title: "Look up the event",
            detail: "The feed readers collect campus announcements and calendar entries for the search.",
          },
          {
            via: ["results"],
            title: "Bring the sources together",
            detail: "Grok reads the results and proposes an answer with structured event cards.",
          },
          {
            via: ["JSON"],
            title: "Check the card",
            detail:
              "The application checks that each candidate has the required fields, including a title and a source.",
          },
          {
            via: ["unique"],
            title: "Catch the duplicate",
            detail:
              "Storage compares the normalized title, time and place with saved events before adding a card.",
          },
          {
            via: ["cards"],
            title: "Put it on the board",
            detail: "The student can open the event on the campus map and check its source.",
          },
        ],
        grid: ["feeds tools model", "board db cards"],
        narrow: ["feeds tools", "cards model", "db board"],
        nodes: [
          {
            id: "feeds",
            sketch: "campus",
            label: "Campus feeds",
            tech: "Mail · events · menus",
            detail:
              "These are the sources students would otherwise check separately. Their records vary in structure and detail.",
          },
          {
            id: "tools",
            sketch: "inbox",
            label: "Feed readers",
            tech: "TypeScript",
            mine: true,
            detail:
              "I built separate tools for announcements, events and dining. The board can show which searches finished while the rest of the response is still arriving.",
          },
          {
            id: "model",
            sketch: "neural",
            label: "Grok",
            tech: "Tool calling",
            detail:
              "The model interprets the request, reads tool results and proposes a short reply and structured cards.",
          },
          {
            id: "cards",
            sketch: "checks",
            label: "Card checks",
            tech: "Five card types",
            mine: true,
            detail:
              "I check the fields required for each type, including a title and a source. A meal can use a dining hall where another card might use an event venue.",
          },
          {
            id: "db",
            sketch: "records",
            label: "Board storage",
            tech: "SQLite",
            mine: true,
            detail:
              "I compare the normalized title, start time and place with cards already on the board before inserting another one.",
          },
          {
            id: "board",
            sketch: "pin",
            label: "Campus board",
            tech: "MapLibre",
            mine: true,
            detail:
              "I display events, meals and deadlines with filters. Opening a card can reveal an announcement, a link or the source label available for that item.",
          },
        ],
        edges: [
          {
            from: "feeds",
            to: "tools",
            label: "entries",
          },
          {
            from: "tools",
            to: "model",
            label: "results",
          },
          {
            from: "model",
            to: "cards",
            label: "JSON",
          },
          {
            from: "cards",
            to: "db",
            label: "unique",
          },
          {
            from: "db",
            to: "board",
            label: "cards",
          },
        ],
      },
    },
    {
      id: "solution",
      nav: "Matching events",
      after: [
        "The key is a decision about which differences matter. Punctuation usually doesn’t. A change of room might. Try the last example and you’ll see one difference I left out.",
      ],
      exercise: {
        question: "How many pins should Eli show?",
        columns: ["Game night", "Club email", "Calendar"],
        scenarios: [
          {
            label: "Same event",
            rows: [
              ["Title", "Game night!", "Game Night"],
              ["Start", "Thu 6 pm", "Thu 6:00 PM"],
              ["Room", "Tsai CITY", "Tsai CITY"],
            ],
            answer: "One pin.",
            reason: "The spelling and time formats differ. After cleanup, all three parts of the key match.",
          },
          {
            label: "Different room",
            rows: [
              ["Title", "Game night!", "Game Night"],
              ["Start", "Thu 6 pm", "Thu 6:00 PM"],
              ["Room", "Tsai CITY", "Commons"],
            ],
            answer: "Two pins.",
            reason:
              "The room changes the key. These could be two events, or the club might have moved. Keep the sources so a student can check.",
          },
          {
            label: "Next week",
            rows: [
              ["Title", "Game night!", "Game Night"],
              ["Start", "Thu 6 pm", "Next Thu 6 pm"],
              ["Room", "Tsai CITY", "Tsai CITY"],
            ],
            answer: "One pin, incorrectly.",
            reason:
              "The current code keeps the start time but loses the date. A weekly event shows where this rule breaks.",
          },
        ],
      },
      title: "When are two announcements one event?",
      body: [
        "A calendar might say “Game Night” at 6:00 PM. The club writes “Game night!” at 6 pm. Comparing the text character by character gives you two different events.",
        "I turn the title and place into lowercase words, strip punctuation and pull out the start time. The result is a key, a short description the program can compare. Here it’s “game night · 6:00 pm · tsai city.”",
      ],
      source: {
        label: "Inspect the identity function",
        url: "https://github.com/Alienware2000/Eli/blob/1567a36c4ad6ba03ebf62cfe070cd8f2977ba03d/lib/identity.ts",
      },
    },
    {
      id: "decisions",
      nav: "Checking the source",
      title: "What if the map is wrong?",
      body: [
        "If two announcements disagree, I want to be able to open the originals before walking to the wrong building. A saved card keeps its source. A separate activity list shows which searches Eli ran.",
        "That list is useful even when nothing comes back. Seeing that the dining search ran and found nothing tells me something different from seeing that Eli never checked the menu.",
      ],
      source: {
        label: "Inspect the duplicate check",
        url: "https://github.com/Alienware2000/Eli/blob/1567a36c4ad6ba03ebf62cfe070cd8f2977ba03d/lib/db.ts#L286-L298",
      },
    },
    {
      id: "status",
      nav: "The missing date",
      title: "What I’d change for a whole semester",
      body: [
        "Eli won first place at the hackathon. I built it around a single evening. The weekly game night example shows the limit of that choice.",
        "Two Thursdays at 6 pm in the same room can produce the same key. For a semester calendar I’d include the event’s date in New Haven time and add a test with two meetings exactly a week apart. Both should survive.",
      ],
    },
  ],
};
