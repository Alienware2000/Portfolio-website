export default {
  oneLiner:
    "I co-built a platform that helps admins at 110+ hubs manage records for over 18,000 partners across 30+ countries.",
  scope: "Software Engineer · Part-time volunteer on the tech team · Jul 2026 to present",
  results: [
    {
      value: "18,000+",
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
      nav: "Regional lists",
      title: "How 110+ regional offices share a partner list",
      body: [
        "BENMP’s regional offices kept their own spreadsheets. The people who knew the branch names and local phone numbers worked at those offices. The people matching payments worked at the central office.",
        "I co-built the platform they share. My first task here was to let an administrator import the file they already used and see exactly which rows the office would receive.",
      ],
      demoLink: "Try an import with fictional records",
    },
    {
      id: "solution",
      nav: "A file from Malawi",
      title: "Every row in the first file from Malawi failed",
      body: [
        "The importer was reading local WhatsApp numbers as Ghanaian. A spreadsheet could drop a leading zero or a plus sign. Once those characters were gone, a perfectly ordinary number could look valid in the wrong country.",
        "The cell couldn’t tell me which country it came from. The regional hub usually could. I used its country to interpret local numbers. That shortcut stops working for a hub that spans several countries, so I can’t safely fill in a country code there.",
      ],
      kicker: "September 2026",
    },
    {
      id: "architecture",
      nav: "The import",
      title: "Fix the row while the file is still open",
      body: [
        "I built a preview where staff can match their column headings, check branches against their own directory and correct flagged rows in place. A match on both name and number gives staff a possible duplicate to inspect before they save.",
        "Follow one row to the payment desk. The same validation runs on the server, so the preview and the import agree about what will be accepted.",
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
      title: "What belongs in the partner count?",
      body: [
        "Later, administrators questioned the partner count. I compared current registrations against a separate archive of more than 26,000 entries. Some old records were still useful for matching payments. Counting them as active registrations would give the dashboard a different meaning.",
        "I separated the archive from the current totals. The reporting assistant uses the same principle. Application code counts the records and the model explains the result. If someone questions the number, I can go back to the query.",
      ],
      kicker: "November–December 2026",
    },
    {
      id: "status",
      nav: "Today",
      title: "The list the offices share",
      body: [
        "The platform holds over 18,000 partner records across 110+ hubs in 30+ countries. I’m still working with the team on reconciliation and reporting as the regional lists change.",
      ],
    },
  ],
};
