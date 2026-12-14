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
      nav: "Engineering note",
      title: "When are two announcements the same event?",
      body: [
        "A club email says “Game night! 6 pm.” The campus calendar says “Game night, 6:00 PM.” I want one pin on the map. Move the second event to a different college and now I want both.",
        "This is the problem I ran into building Eli. Each campus feed has its own idea of what an event looks like. The student just wants to know where to walk after class.",
        "In the demo, four fictional announcements become three cards. Try switching back to the original posts to see which two match.",
      ],
    },
    {
      id: "solution",
      nav: "Matching events",
      title: "Give an event a stable identity",
      body: [
        "I turn the title and venue into lowercase words, strip punctuation and extract the start time. The two announcements above produce the same key when they share a room. A second venue changes one part of the key, which keeps its pin on the board.",
        "I check the key before inserting the proposed card into SQLite. There’s no need to ask a model to decide whether two spellings of 6 pm mean the same thing.",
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
      id: "architecture",
      nav: "Architecture",
      title: "How Eli builds an evening on campus",
      body: [
        "For a broad question, Eli checks club announcements, university events and dining menus. Grok proposes cards from the results. I validate each card before storing it and plotting it on a MapLibre board.",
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
      id: "decisions",
      nav: "Interface",
      title: "What stays after the answer?",
      body: [
        "A chat answer is awkward when you’re choosing between two events. Ask a follow-up and the first address scrolls away. I kept the reply short and left the details on cards that stay visible while the conversation continues.",
        "I also show each search as it finishes. If the menu is empty, a student can tell whether Eli checked dining or never got that far.",
      ],
      source: {
        label: "See what gets stored",
        url: "https://github.com/Alienware2000/Eli/blob/1567a36c4ad6ba03ebf62cfe070cd8f2977ba03d/lib/db.ts#L286-L298",
      },
    },
    {
      id: "status",
      nav: "What’s missing",
      title: "The weekly meeting problem",
      body: [
        "Eli won first place at the Yale Computer Society Grokathon. It’s a hackathon prototype. The matching rule works best for one evening, where a title, time and place are usually enough.",
        "A recurring club meeting can have the same key every Thursday. I’d add the local calendar date before using this rule for a board that spans several weeks.",
      ],
    },
  ],
};
