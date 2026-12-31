export default {
  oneLiner:
    "I built a map for comparing parking citations on eight streets around New York’s Flatiron District. Pick a street, a starting hour and a length of stay to see how the score changes.",
  scope: "Map, scoring and data pipeline · Ramp Builders Cup · Jul 2026",
  results: [
    {
      to: "status",
      value: "Best Use",
      label: "of Cursor at the Ramp Builders Cup",
    },
    {
      to: "challenge",
      value: "8",
      label: "streets in the Flatiron data snapshot",
    },
    {
      to: "decisions",
      value: "20 → 36",
      label: "example score when a one-hour stay becomes two",
    },
  ],
  sections: [
    {
      id: "challenge",
      nav: "The missing number",
      title: "What can a parking ticket map tell a driver?",
      body: [
        "Two streets in New York each had twenty parking tickets. Are you equally likely to get a ticket on either one?",
        "Imagine a hundred cars parked on the first street and a thousand on the second. The ticket count is identical, but the rates would be one in five and one in fifty. The city data I was using gave me the tickets. It didn’t give me the number of parked cars.",
        "My team had a day at the Ramp Builders Cup to build TicketDodge. We chose a question we could answer. On eight streets near the Flatiron District, how do the recorded citation patterns compare for the time you plan to park?",
      ],
    },
    {
      id: "solution",
      nav: "Preparing the data",
      title: "What can we leave off the phone?",
      body: [
        "I wanted someone to be able to tap between streets without waiting for a citywide search each time. I wrote a script that asks NYC Open Data to group citations before sending them back. It saves a small file the map can load in one go.",
        "My first version used street totals and peak times. A teammate extended the file with counts for combinations of street, weekday and hour. That gives the map a different answer for Tuesday morning and Friday night.",
      ],
      source: {
        label: "See the aggregation script",
        url: "https://github.com/Alienware2000/ticketdodge/blob/9d4ba2ec9b07bd407e9cc214f5dacd07e38f3985/scripts/fetch-nyc-data.mjs",
      },
    },
    {
      id: "architecture",
      nav: "From pin to score",
      after: [
        "The browser looks up the count for the chosen weekday and starting hour. It scales the lowest count in the sample to zero and the highest to 100. A score of 20 tells you where that count falls on the scale. It doesn’t mean a one-in-five chance of a ticket.",
      ],
      title: "What does a pin stand for?",
      body: [
        "Each pin stands for a street in the sample. Follow a two-hour stay from the city’s records to the number beside the pin.",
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
              "My script groups the records before the browser ever loads the map. A teammate extended it to save counts by street, day and hour.",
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
              "The app scales the starting count against the hourly profiles. I wrote the duration adjustment that turns it into a score for the stay.",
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
      title: "Why does a second hour turn 20 into 36?",
      body: [
        "I wanted the score to rise with time but stay inside the same 100-point scale. Start at 20 and you’ve used a fifth of that scale. There are 80 points left.",
        "For the second hour, take a fifth of what’s left. That adds 16 points, bringing the score to 36. Move the slider another hour. The step gets smaller because there’s less space left to fill.",
      ],
      interactive: "parking",
      source: {
        label: "Read the scoring function",
        url: "https://github.com/Alienware2000/ticketdodge/blob/9d4ba2ec9b07bd407e9cc214f5dacd07e38f3985/lib/score.ts#L28-L45",
      },
      after: [
        "The curve makes one big assumption. It treats every hour like the one when you arrived. If the street usually sees a spike at six and you arrive at five, a two-hour stay can look much quieter than it should.",
      ],
    },
    {
      id: "status",
      nav: "Reading the map",
      title: "How I’d check the score",
      body: [
        "I’d split a stay at each hour boundary, use the count for each of those hours and see which version better ranks streets in a later batch of citations.",
        "The map won Best Use of Cursor at the hackathon. It compares past citations at street level. Even a better ranking couldn’t tell you whether an individual space was available or what its sign said.",
      ],
    },
  ],
};
