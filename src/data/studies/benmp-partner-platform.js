export default {
  oneLiner:
    "I co-built a platform that helps admins at 110+ hubs manage records for over 18,000 partners across 30+ countries.",
  scope: "Software Engineer · Part-time volunteer on the tech team · Jul 2026 to present",
  results: [
    {
      to: "status",
      value: "18,000+",
      label: "partner records on the shared platform",
    },
    {
      to: "challenge",
      value: "110+",
      label: "regional hubs using the system",
    },
    {
      to: "solution",
      value: "30+",
      label: "countries represented",
    },
    {
      to: "status",
      value: "26,000+",
      label: "records in the separate legacy archive",
    },
  ],
  ongoing: true,
  sections: [
    {
      id: "challenge",
      nav: "The shared list",
      title: "How 110+ regional offices share a partner list",
      body: [
        "Suppose two people called E. Banda appear on a spreadsheet. Are they two partners, or did someone enter the same person twice?",
        "At BENMP, local offices called hubs keep lists of people who contribute to the organization. Staff at the central office use those lists to match contributions to people. If we merge the wrong rows, one person disappears. If we keep every row, importing a file twice can inflate the count.",
        "I co-built the platform the offices share. My part of the import started with a constraint. A hub needed to be able to use the spreadsheet it already had.",
      ],
      demoLink: "Try an import with fictional records",
    },
    {
      id: "solution",
      nav: "Local phone numbers",
      title: "What the Malawi spreadsheet taught me",
      body: [
        "We used the name and phone number together to match a partner. That made the first upload from Malawi a problem. The importer kept rejecting rows because it was reading local numbers as if they came from Ghana.",
        "In Malawi, a phone number starting with 0999 can also start with +265 999 in international form. A spreadsheet can erase the first zero. To a computer those are different strings of characters. To the person making a call they can all mean the same thing.",
        "I changed the importer to use the hub’s country when reading a local number and store the result in international form. That step is called normalization. For a hub covering several countries, the importer flags an ambiguous number for review.",
      ],
      kicker: "September 2026",
    },
    {
      id: "architecture",
      nav: "Following one row",
      after: [
        "I check each row in the browser so staff can match columns and correct a number or a branch name while the file is still open. The server checks the row again before saving it.",
        "The branches leaving the database show why those checks matter. A bad match can affect payment records, messages and reports.",
      ],
      title: "Where do you catch a mistake?",
      body: [
        "Follow a spreadsheet row from the upload preview to the shared database. Look for the two places that check the row before anyone can use it.",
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
      nav: "Repeat imports",
      after: [
        "I want the second upload of the same file to leave the list exactly as it was after the first. Engineers call that property idempotence. It means someone can try again after a slow connection without wondering whether they just added everyone twice.",
        "The match is still a rule about records. A partner who changes their phone number can look like a new person. That’s a case where staff may need to reconcile the two entries.",
      ],
      exercise: {
        question: "Does this row describe a new partner?",
        columns: ["Sample file", "On record", "In the file"],
        scenarios: [
          {
            label: "Local format",
            rows: [
              ["Name", "E. Banda", "E. Banda"],
              ["Number", "+265 999 …", "0999 …"],
              ["Hub", "Malawi", "Malawi"],
            ],
            answer: "Update the existing record.",
            reason:
              "In this example the hidden digits match. Once the local prefix is converted, both the name and the phone number agree.",
          },
          {
            label: "Same name",
            rows: [
              ["Name", "E. Banda", "E. Banda"],
              ["Number", "+265 999 …", "+265 888 …"],
              ["Hub", "Malawi", "Malawi"],
            ],
            answer: "Add a separate record.",
            reason:
              "Two partners can share a name. With a different valid number in the same hub, the importer keeps them separate.",
          },
          {
            label: "Repeat upload",
            rows: [
              ["Name", "E. Banda", "E. Banda"],
              ["Number", "+265 999 …", "+265 999 …"],
              ["Hub", "Malawi", "Malawi"],
            ],
            answer: "Keep one record.",
            reason: "Importing an unchanged file again should leave the number of partners unchanged.",
          },
        ],
      },
      title: "What if someone uploads the file twice?",
      body: [
        "Try three versions of one row from the same hub. The phone numbers are illustrative and shortened. In the first version only the way the number is written changes.",
      ],
      kicker: "November–December 2026",
    },
    {
      id: "status",
      nav: "Checking the total",
      title: "Which records belong in the total?",
      body: [
        "When administrators questioned the partner count, I compared current registrations with an older archive of more than 26,000 records. An old record can help staff trace a payment. It doesn’t tell you that the person registered again.",
        "We keep that archive separate. The current platform holds over 18,000 partner records across 110+ hubs in 30+ countries. When the reporting assistant answers a question about that number, the application counts the records and the model explains the result.",
      ],
    },
  ],
};
