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
      nav: "Engineering note",
      title: "What can ticket data tell a driver?",
      body: [
        "Say two streets each had 20 tickets on a Monday morning. On one, hundreds of cars might have parked. On the other, there might have been only a few dozen. The city tells me about the tickets. I don’t have a count of everyone who parked.",
        "That missing denominator sets the limit for the whole project. I can compare where and when the city issued citations. Turning those records into someone’s odds of getting a ticket would require a different dataset.",
      ],
    },
    {
      id: "solution",
      nav: "Street profiles",
      title: "A small slice of a very large file",
      body: [
        "For the hackathon I picked eight streets near Flatiron. I sent the grouping work to the NYC Open Data API, asking for counts by street name, weekday and hour. The refresh script writes a compact snapshot that the web app can serve without sending the full city dataset to a phone.",
        "I assigned a map point to each street in the sample. A tap on the map, a search or a location lookup selects the closest match. That gives a street-level comparison. Two spaces on the same street can still have completely different signs.",
      ],
      source: {
        label: "See the aggregation script",
        url: "https://github.com/Alienware2000/ticketdodge/blob/9d4ba2ec9b07bd407e9cc214f5dacd07e38f3985/scripts/fetch-nyc-data.mjs",
      },
    },
    {
      id: "architecture",
      nav: "Architecture",
      title: "From a city record to a map pin",
      body: [
        "The data refresh runs separately from the map. In the browser, the stored street profiles meet the driver’s location and time window. A TypeScript function calculates a score and compares nearby alternatives.",
      ],
      blueprint: {
        ownership:
          "I built the data pipeline, scoring function and interactive map. The city publishes the citation records that feed the comparison.",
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
      nav: "Worked example",
      title: "An hour at 20 becomes two hours at 36",
      body: [
        "I scale the selected hour’s count between the smallest and largest counts in the snapshot. For an illustrative starting score of 20 out of 100, the remaining fraction is 0.8. For two hours I square it, subtract from one and multiply by 100. That gives 36.",
        "The curve keeps long stays below the top of the scale until rounding. It treats the starting hour as representative of the whole stay. A driver arriving just before a sharp change in citation patterns is exactly where that shortcut can mislead.",
      ],
      interactive: "parking",
      source: {
        label: "Read the scoring function",
        url: "https://github.com/Alienware2000/ticketdodge/blob/9d4ba2ec9b07bd407e9cc214f5dacd07e38f3985/lib/score.ts#L28-L45",
      },
    },
    {
      id: "status",
      nav: "Limits",
      title: "Where the score stops helping",
      body: [
        "This is a hackathon map for comparing a small historical sample. A quiet street can also be a street with sparse records. The map has no live information about parking restrictions or availability.",
        "If I revisit the scoring model, I’d split a stay at each hour boundary and test it against later citation counts. Estimating individual risk would still require parking exposure data.",
      ],
    },
  ],
};
