export default {
  oneLiner:
    "I co-built a platform that helps admins at 110+ hubs manage records for over 17,000 partners across 30+ countries.",
  scope: "Software Engineer · Part-time volunteer on the tech team · Jul 2026 to present",
  results: [
    {
      value: "17,000+",
      label: "partner records on the shared platform",
    },
    {
      value: "110+",
      label: "regional hubs using the system",
    },
    {
      value: "30+",
      label: "countries represented",
    },
    {
      value: "26,000+",
      label: "records in the separate legacy archive",
    },
  ],
  ongoing: true,
  sections: [
    {
      id: "challenge",
      nav: "Engineering note",
      title: "What happens when a spreadsheet drops a leading zero?",
      body: [
        "The first upload from Malawi failed on every row. The importer was reading local WhatsApp numbers as Ghanaian. A perfectly ordinary local number could come out looking like a valid number in the wrong country.",
        "Spreadsheets had removed some leading zeros and plus signs. Recovering those numbers meant answering a question the cell itself couldn’t answer. Which country wrote this number?",
        "The regional hub already knew. I changed the importer to use the hub’s country when interpreting a local number. Where a hub spans countries, guessing a single default can create the same problem all over again.",
      ],
    },
    {
      id: "solution",
      nav: "Import workflow",
      title: "Fix the row while the file is still open",
      body: [
        "BENMP’s regional offices kept partner lists in spreadsheets. Each office had its own headers and branch names. Asking every administrator to adopt the same template would have moved the cleanup work back to them.",
        "I built a four-step importer where staff map columns, inspect flagged rows and fix the data in place. I check each branch against the hub’s directory and normalize phone numbers in the context of that hub. The preview and the server use the same rules.",
        "A name alone is a bad way to decide whether two people are the same. The importer checks name and number together. An administrator can inspect a possible duplicate before committing the file.",
      ],
      kicker: "September 2026",
    },
    {
      id: "architecture",
      nav: "Architecture",
      title: "From a spreadsheet to an office record",
      body: [
        "The hub portal handles input. The central office works with validated records in Postgres. Payment reconciliation, messages and reporting each use those records for a different purpose.",
      ],
      blueprint: {
        ownership:
          "I co-built the platform. My work included spreadsheet imports, payment matching, messaging integrations and a read-only reporting assistant.",
        caption:
          "The browser previews each row. The server checks the data again before the team’s shared records change.",
        trace: "Follow an import",
        example:
          "A hub uploads a spreadsheet with local phone numbers. Follow a row from the file to the tools the office uses.",
        flow: [
          {
            via: ["file"],
            title: "Match the columns",
            detail:
              "Staff open a local spreadsheet and match its columns to the fields in the import preview.",
          },
          {
            via: ["rows"],
            title: "Check the country code",
            detail:
              "The importer reads the number using the hub’s country. Staff can fix the row in the preview.",
          },
          {
            via: ["validated"],
            title: "Write the corrected row",
            detail: "The server repeats the format and branch checks before saving the partner record.",
          },
          {
            via: ["partners"],
            title: "Find a payment",
            detail:
              "Staff can now match a mobile money entry to the saved number and review uncertain matches.",
          },
          {
            via: ["approved"],
            title: "Confirm the recipients",
            detail:
              "An administrator chooses the audience and approves a preview before a message can go out.",
          },
          {
            via: ["totals"],
            title: "Check the count",
            detail:
              "Separately, the reporting tool reads totals from the records. It can explain the count without changing it.",
          },
        ],
        grid: ["sheets wizard rules", "ask db .", ". console msg"],
        narrow: ["sheets wizard", "db rules", "console ask", "msg ."],
        nodes: [
          {
            id: "sheets",
            sketch: "sheet",
            label: "Hub spreadsheet",
            tech: "Excel · CSV",
            detail:
              "Local staff supply a file in their own column order. A phone number is interpreted with the hub’s country and a branch with its directory.",
          },
          {
            id: "wizard",
            sketch: "spreadsheet",
            label: "Import preview",
            tech: "Next.js",
            mine: true,
            detail:
              "I let staff map columns and correct individual errors without returning to Excel to start over.",
          },
          {
            id: "rules",
            sketch: "checks",
            label: "Row checks",
            tech: "Browser · server",
            mine: true,
            detail:
              "The preview explains what failed. The server repeats the checks before writing, including branch membership and number formatting.",
          },
          {
            id: "db",
            sketch: "records",
            label: "Partner records",
            tech: "Postgres",
            detail:
              "The shared database connects partners to branches and hubs. Archived registrations remain available separately from active totals.",
          },
          {
            id: "console",
            sketch: "desk",
            label: "Office console",
            tech: "Payment matching",
            mine: true,
            detail:
              "I match mobile money entries to partner records by phone. The review process gives the office a place to resolve uncertain matches.",
          },
          {
            id: "msg",
            sketch: "messages",
            label: "Messaging",
            tech: "WhatsApp · SMS",
            mine: true,
            detail:
              "I keep audience selection, message preview and confirmation in the application. Swapping the delivery provider preserves those steps.",
          },
          {
            id: "ask",
            sketch: "chart",
            label: "Reporting tool",
            tech: "Read-only queries",
            mine: true,
            detail:
              "Application code computes the figures. The assistant explains what came back and has no write access to partner records.",
          },
        ],
        edges: [
          {
            from: "sheets",
            to: "wizard",
            label: "file",
          },
          {
            from: "wizard",
            to: "rules",
            label: "rows",
          },
          {
            from: "rules",
            to: "db",
            label: "validated",
          },
          {
            from: "db",
            to: "console",
            label: "partners",
          },
          {
            from: "console",
            to: "msg",
            label: "approved",
          },
          {
            from: "db",
            to: "ask",
            label: "totals",
          },
        ],
      },
    },
    {
      id: "decisions",
      nav: "Reconciling totals",
      title: "Two totals can both be right",
      body: [
        "When administrators questioned the partner count, I compared the current records with a separate archive of more than 26,000 legacy entries. Before comparing totals, we needed a consistent definition of who belonged in each one.",
        "A record can be worth keeping for reconciliation and still be wrong for a count of active partners. I separated archived registrations from the current totals on the dashboard and in reporting. I also looked at when those totals refreshed after a change.",
        "That same distinction matters in the reporting assistant. I let application code compute the count and give the model the result to explain. If a total looks wrong, there’s a query I can go back and inspect.",
      ],
      kicker: "November–December 2026",
    },
    {
      id: "status",
      nav: "Current work",
      title: "A system the offices keep using",
      body: [
        "The live platform holds more than 17,000 partner records. I’m still working with the team on reconciliation and reporting as hubs update their records. The size of the old archive and the current registration count describe different populations.",
      ],
    },
  ],
};
