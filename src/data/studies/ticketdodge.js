export default {
  oneLiner:
    "I built a map for comparing parking citations on eight streets around New York’s Flatiron District. Pick a street, a starting hour and a length of stay to see how the score changes.",
  scope: "Map, scoring and data pipeline · Ramp Builders Cup · Jul 2026",
  results: [
    {
      value: "Best Use",
      label: "of Cursor at the Ramp Builders Cup",
    },
    {
      value: "8",
      label: "streets in the Flatiron data snapshot",
    },
    {
      value: "1 day",
      label: "to build and launch the hackathon version",
    },
  ],
  sections: [
    {
      id: "challenge",
      nav: "The question",
      title: "What can a parking ticket map tell a driver?",
      body: [
        "If I park for two hours near Flatiron, on which streets does the city write the most tickets at this time of day? I built TicketDodge at the Ramp Builders Cup to compare eight streets on a phone.",
        "I had a file of citations. I didn’t know how many cars had parked on each street. Twenty tickets among hundreds of parked cars would mean something very different from twenty among a few dozen. I could compare citation patterns. I couldn’t give a driver their personal odds.",
      ],
    },
    {
      id: "solution",
      nav: "The data",
      title: "Fitting a city dataset on a phone",
      body: [
        "I wrote the script that collects city citations and summarizes them for eight streets. A teammate extended it to keep a separate count for each street, weekday and hour. The phone only needs the saved summaries.",
        "That choice also sets the map’s resolution. I gave each street a point. A nearby pin can stand for spaces with completely different signs.",
      ],
      source: {
        label: "See the aggregation script",
        url: "https://github.com/Alienware2000/ticketdodge/blob/9d4ba2ec9b07bd407e9cc214f5dacd07e38f3985/scripts/fetch-nyc-data.mjs",
      },
    },
    {
      id: "architecture",
      nav: "The map",
      title: "From a street name to a score",
      body: [
        "Once the driver picks a pin, the browser looks up the starting hour’s count. The app scales it between the lowest and highest counts in the sample. Then I need a rule for how long they’ll stay.",
      ],
      blueprint: {
        ownership:
          "I built the interactive map, the initial city data import and the formula for length of stay. A teammate added the weekday and hour profiles the current score uses.",
        caption:
          "The map uses a saved snapshot of fiscal year 2026 citations. A pin represents one of the eight sampled streets.",
        trace: "Trace a score",
        example:
          "A driver wants to park for two hours. See how the map compares nearby streets using a saved set of city records.",
        flow: [
          {
            via: ["counts"],
            title: "Group the citations",
            detail: "The refresh script asks NYC Open Data for counts by street, weekday and hour.",
          },
          {
            via: ["profiles", "stay"],
            title: "Match the planned stay",
            detail:
              "The selected street and starting hour pick a count from the snapshot. The duration adjusts the score.",
          },
          {
            via: ["index"],
            title: "Compare the streets",
            detail:
              "The map shows the score and a lower-scoring street if one exists. The sample covers eight streets.",
          },
        ],
        grid: ["nyc script .", "geo score ui"],
        narrow: ["nyc script", "geo score", ". ui"],
        nodes: [
          {
            id: "nyc",
            sketch: "city",
            label: "NYC Open Data",
            tech: "Socrata API",
            detail:
              "The Department of Finance provides issued parking violations. The records include a location and time, with no corresponding count of unticketed stays.",
          },
          {
            id: "script",
            sketch: "sheet",
            label: "Snapshot builder",
            tech: "Street · day · hour",
            mine: true,
            detail:
              "I group the rows on the city’s server and save street profiles locally. Refreshing the snapshot is independent of a visitor loading the map.",
          },
          {
            id: "geo",
            sketch: "pin",
            label: "Map selection",
            tech: "Street · duration",
            mine: true,
            detail:
              "The map resolves a tap or search to a sampled street. The driver also chooses a weekday, starting hour and duration.",
          },
          {
            id: "score",
            sketch: "gauge",
            label: "Score function",
            tech: "TypeScript",
            mine: true,
            detail:
              "I rescale the matching count against the snapshot, then adjust that index for how long the driver plans to stay.",
          },
          {
            id: "ui",
            sketch: "street",
            label: "Street map",
            tech: "Leaflet",
            mine: true,
            detail:
              "The map shows the result, its contributing factors and a nearby street with a lower score if one is available.",
          },
        ],
        edges: [
          {
            from: "nyc",
            to: "script",
            label: "counts",
          },
          {
            from: "script",
            to: "score",
            label: "profiles",
          },
          {
            from: "geo",
            to: "score",
            label: "stay",
          },
          {
            from: "score",
            to: "ui",
            label: "index",
          },
        ],
      },
    },
    {
      id: "decisions",
      nav: "Length of stay",
      title: "Why two hours at 20 gives 36",
      body: [
        "Try a starting score of 20 out of 100. That leaves 80% of the scale above it. For the second hour I use up another fifth of the space that’s left. That adds 16 points. The longer the stay, the smaller each extra step becomes.",
      ],
      interactive: "parking",
      source: {
        label: "Read the scoring function",
        url: "https://github.com/Alienware2000/ticketdodge/blob/9d4ba2ec9b07bd407e9cc214f5dacd07e38f3985/lib/score.ts#L28-L45",
      },
      after: [
        "That curve assumes the starting hour stands in for the entire stay. Arrive a few minutes before citations spike and the shortcut can be misleading.",
      ],
    },
    {
      id: "status",
      nav: "Limits",
      title: "The next score I’d test",
      body: [
        "I’d split the stay at each hour boundary and check the result against a later batch of citations. Even a better fit would still describe historical ticket patterns. The hackathon map has no live information about restrictions or available spaces.",
      ],
    },
  ],
};
