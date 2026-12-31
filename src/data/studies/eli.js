export default {
  oneLiner:
    "I built a campus assistant that puts events, meals and deadlines on a 3D map of Yale. Ask what’s happening tonight, then open a card to check its source.",
  scope: "Solo hackathon project · Yale Computer Society Grokathon · Nov 2026",
  results: [
    {
      value: "1st place",
      label: "Yale Computer Society × SpaceX Super Intelligence Grokathon",
    },
    {
      value: "3",
      label: "campus feeds connected in the prototype",
    },
    {
      value: "5",
      label: "card types for events, meals, deadlines, plans and updates",
    },
  ],
  sections: [
    {
      id: "challenge",
      nav: "A campus question",
      title: "Putting an evening at Yale on one map",
      body: [
        "“What’s happening on campus tonight?” At Yale I’d have to look through club emails, the events calendar and dining menus. Even after I found two things I liked, I still needed to know how far apart they were.",
        "For the Yale Computer Society Grokathon I built Eli. It searches those feeds and puts the results on a 3D campus map. I kept the chat reply to a sentence so I could compare places while asking another question.",
      ],
      demoLink: "Compare four sample posts with the map",
    },
    {
      id: "architecture",
      nav: "From feeds to pins",
      title: "How a search turns into a pin",
      body: [
        "Grok chooses which sources to check and suggests cards from the results. My code checks each card before putting it on the map. That last step matters because a club can announce the same event in more than one place.",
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
      nav: "Two announcements",
      title: "Which of these should share a pin?",
      body: [
        "Imagine the club email says “Game night! 6 pm” and the campus calendar says “Game night, 6:00 PM.” The punctuation differs. The time doesn’t.",
        "I lowercase the title and venue, strip punctuation and extract the start time. Those three pieces form a key I check before saving a card in SQLite. In the last row, the room alone changes the key.",
      ],
      table: {
        caption: "What happens when the venue changes",
        columns: ["Announcement", "Room", "Result"],
        rows: [
          ["Game night, 6:00 PM", "Tsai CITY", "Add a pin"],
          ["Game night! 6 pm", "Tsai CITY", "Skip the duplicate"],
          ["Game night, 6 pm", "Commons", "Add a second pin"],
        ],
      },
      source: {
        label: "Inspect the identity function",
        url: "https://github.com/Alienware2000/Eli/blob/1567a36c4ad6ba03ebf62cfe070cd8f2977ba03d/lib/identity.ts",
      },
    },
    {
      id: "decisions",
      nav: "Checking a source",
      title: "What did Eli look at?",
      body: [
        "An empty dinner list could mean the dining hall had no menu posted or Eli never looked. I show each search as it finishes. Each card keeps its source so a student can open the announcement and check a detail before walking across campus.",
      ],
      source: {
        label: "See what gets stored",
        url: "https://github.com/Alienware2000/Eli/blob/1567a36c4ad6ba03ebf62cfe070cd8f2977ba03d/lib/db.ts#L286-L298",
      },
    },
    {
      id: "status",
      nav: "The limit",
      title: "Next Thursday is a different event",
      body: [
        "Eli won first place at the hackathon. The prototype is strongest for a single evening. A club that meets every Thursday in the same room can produce the same key week after week. For a longer calendar I’d add the local date.",
      ],
    },
  ],
};
