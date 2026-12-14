export default {
  oneLiner:
    "I built registration, payments and financial aid review for Yale Model African Union. More than 6,000 delegates across 171 delegations signed up for YMAU VI.",
  scope: "Lead Developer · Yale Model African Union · Aug 2026 to present",
  results: [
    {
      value: "6,000+",
      label: "delegates signed up for YMAU VI",
    },
    {
      value: "171",
      label: "delegations",
    },
    {
      value: "3",
      label: "site languages, including French and Amharic",
    },
  ],
  ongoing: true,
  sections: [
    {
      id: "challenge",
      nav: "Engineering note",
      title: "What broke during 6,000 sign-ups",
      demoLink: "Explore the desk with sample data",
      body: [
        "I built the registration system for Yale Model African Union. More than 6,000 delegates from 171 delegations signed up. On October 24, with the financial aid deadline approaching, applicants could no longer upload documents.",
        "Our monthly allowance covered 5.5 GB of outgoing data. We’d already sent 13.7 GB. I raised the limit and uploads resumed within minutes. Then I went looking for what we were sending.",
        "The biggest clues were in the database logs. Opening a page on the staff desk could download about 5 MB of records even when nothing had changed. And across roughly 317,000 connections, the database driver kept fetching type information our app never used.",
      ],
    },
    {
      id: "solution",
      nav: "Cutting the reads",
      title: "What changed since the last page?",
      body: [
        "I disabled the unused type lookup. For the staff desk, I replaced repeated full reads with a one-row check. If the record counts, edit times, audit log and write counters are unchanged, the server can reuse its last snapshot for up to five minutes.",
        "I also stopped the applicant dashboard refreshing every 30 seconds for everyone. It now checks for changes while someone is waiting for a place, holding an offer or checking out.",
        "On the development database, moving between three unchanged pages triggered no full reload. When I edited an aid record from another connection, the desk showed it in about two seconds. After deployment I checked the production logs and confirmed the repeated type queries had stopped.",
      ],
      kicker: "October 26, 2026",
    },
    {
      id: "architecture",
      nav: "Architecture",
      title: "An application has two audiences",
      body: [
        "A delegate can save a seven-step application and come back later. The Secretariat needs a reliable view across applications, payments and aid reviews. The portal and staff desk share registration records, with different access rules for each role.",
      ],
      blueprint: {
        ownership:
          "I built the applicant portal and review desk, integrated Stripe checkout and wrote the database access rules for each role.",
        caption:
          "Staff can review an application once it has been submitted. A saved draft stays with the applicant.",
        trace: "Follow an application",
        example:
          "A delegate returns to a saved application. Follow the documents, registration and payment through to the staff desk.",
        flow: [
          {
            via: ["session"],
            title: "Resume an application",
            detail: "A sign-in link opens a session so the delegate can pick up the saved form.",
          },
          {
            via: ["files"],
            title: "Upload a document",
            detail: "The portal sends the file to storage. Access rules control who can open it.",
          },
          {
            via: ["forms"],
            title: "Submit the form",
            detail:
              "The portal saves the submitted application. Staff reviews exclude forms still marked as drafts.",
          },
          {
            via: ["order"],
            title: "Start checkout",
            detail: "When the delegate is ready to pay, the portal opens a checkout for the registration.",
          },
          {
            via: ["payment"],
            title: "Match the payment",
            detail:
              "A signed Stripe event links the payment to the correct individual or group registration.",
          },
          {
            via: ["updates"],
            title: "Refresh the staff view",
            detail: "A change to the records tells the Secretariat desk to refresh its cached view.",
          },
        ],
        grid: ["auth portal storage", "stripe db desk"],
        narrow: ["auth storage", "stripe portal", "db desk"],
        nodes: [
          {
            id: "auth",
            sketch: "mailKey",
            label: "Email sign-in",
            tech: "Auth.js · Resend",
            detail:
              "A sign-in link identifies the applicant so they can return to their saved form. Email delivery is handled by a service.",
          },
          {
            id: "portal",
            sketch: "form",
            label: "Applicant portal",
            tech: "Next.js",
            mine: true,
            detail:
              "I save application progress, support individuals and delegations, and keep an in-progress form separate from a submission.",
          },
          {
            id: "storage",
            sketch: "folder",
            label: "Documents",
            tech: "Supabase Storage",
            detail:
              "The portal uploads application files here. Their availability depends on the service allowance shared with other traffic.",
          },
          {
            id: "stripe",
            sketch: "payment",
            label: "Checkout",
            tech: "Stripe events",
            mine: true,
            detail:
              "I reconcile signed payment events with individual and group registrations. Test-mode mismatches prevent checkout from starting.",
          },
          {
            id: "db",
            sketch: "records",
            label: "Registration data",
            tech: "Postgres · RLS",
            mine: true,
            detail:
              "My schema tracks application state, payments and reviewer assignments. Row-level policies constrain which records each user can access.",
          },
          {
            id: "desk",
            sketch: "desk",
            label: "Secretariat desk",
            tech: "Cached snapshot",
            mine: true,
            detail:
              "Staff can review submissions, assign reviewers and record decisions. I check whether anything changed before loading the full snapshot.",
          },
        ],
        edges: [
          {
            from: "auth",
            to: "portal",
            label: "session",
          },
          {
            from: "portal",
            to: "storage",
            label: "files",
          },
          {
            from: "portal",
            to: "db",
            label: "forms",
          },
          {
            from: "portal",
            to: "stripe",
            label: "order",
          },
          {
            from: "stripe",
            to: "db",
            label: "payment",
          },
          {
            from: "db",
            to: "desk",
            label: "updates",
          },
        ],
      },
    },
    {
      id: "decisions",
      nav: "Blind review",
      title: "A saved draft is a promise to the applicant",
      body: [
        "A student has to be able to save half a financial aid application without a reviewer judging it. I changed the queue so the application enters review only after submission.",
        "For staff, the problem was distributing the work without biasing scores. Reviewers save their own score before they can see anyone else’s. In November I added bulk assignment and reviewer filters. In December I added bulk unassignment so the Secretariat could move a batch if someone’s workload changed.",
        "The audit log keeps a record of staff actions. It’s especially useful when a decision, a refund and a visa letter all belong to the same application.",
      ],
      kicker: "November–December 2026",
    },
    {
      id: "status",
      nav: "Current work",
      title: "Maintaining YMAU VI",
      body: [
        "The desk is in use. I’m continuing to work on aid review and staff workflows. The registration count measures sign-ups. Attendance, payments and submitted aid applications are separate records.",
      ],
    },
  ],
};
