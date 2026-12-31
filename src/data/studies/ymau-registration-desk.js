// The desk counts all delegate sign-ups, including drafts. Delegations are a separate total.
export const ymauScale = { signups: "7,000+", delegations: "190+" };

export default {
  oneLiner: `I built Yale Model African Union’s registration portal, Stripe checkout and financial aid review desk. YMAU VI reached ${ymauScale.signups} delegate sign-ups and ${ymauScale.delegations} delegations.`,
  scope: "Lead Developer · Yale Model African Union · Aug 2026 to present",
  results: [
    {
      value: ymauScale.signups,
      label: "delegate sign-ups for YMAU VI",
    },
    {
      value: ymauScale.delegations,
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
      nav: "Two views",
      title: "Behind 7,000 delegate sign-ups",
      demoLink: "Try the staff desk with sample data",
      body: [
        "A student saves half a financial aid application. Should it count toward the 7,000 sign-ups on the Yale Model African Union dashboard? Yes. Should a reviewer start scoring it? No.",
        "I built both sides of registration. Students could come back to a draft, and the people running the conference could see how many had started. I had to keep the desk up to date without putting unfinished essays in front of reviewers.",
      ],
    },
    {
      id: "architecture",
      nav: "One application",
      title: "Where a draft goes when you hit Save",
      body: [
        "I built a seven-step portal for delegates and a desk for the Secretariat. Both use the same records. A delegate can return to the form, submit it and pay through Stripe or receive a waiver. Staff can follow the registration as it changes.",
        "That shared view had a cost. A delegate could leave the form untouched all afternoon and our app would still be asking for updates.",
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
      id: "solution",
      nav: "An outage",
      title: "Why uploads stopped working",
      kicker: "October 24–26, 2026",
      body: [
        "With the aid deadline approaching, students suddenly couldn’t upload their documents. We had sent 13.7 GB of data against a monthly allowance of 5.5 GB. I raised the limit and uploads resumed within minutes.",
        "The odd part was the direction. Students were trying to send files in. What had we been sending out?",
        "Every time a staff member changed pages, the desk could fetch about 5 MB of records, even if nobody had edited anything. I replaced that read with a one-row check. If nothing has changed, the server can reuse its copy for up to five minutes.",
      ],
      after: [
        "That raised a more important question. If one reviewer edits an application, will the next person see it? On the development database I changed an aid record from a second connection. The desk showed the edit in about two seconds.",
      ],
    },
    {
      id: "refresh",
      nav: "Checking for edits",
      optional: true,
      title: "How the desk detects an edit without counting on row totals",
      body: [
        "Changing a score leaves the number of applications exactly the same. My check combines record counts with edit times, the audit log and database write counters. On the development database I moved through three unchanged pages without triggering a full reload.",
        "I also disabled a database driver lookup for type information we didn’t use. The production logs confirmed those repeated queries stopped. On the applicant side, I limited automatic refreshes to people waiting for a place, holding an offer or checking out.",
      ],
    },
    {
      id: "decisions",
      nav: "Aid review",
      title: "The line between saving and submitting",
      body: [
        "I changed the review queue so a draft stays out until the student submits it. A reviewer has to save their own score before seeing anyone else’s. Those are two separate moments when a piece of information becomes visible.",
        "In November I added reviewer filters and bulk assignment. In December I added the reverse operation. If someone’s workload changed, staff could take back a batch and give it to another reviewer.",
      ],
      kicker: "November–December 2026",
    },
    {
      id: "status",
      nav: "What counts",
      title: "What the sign-up count means",
      body: [
        `By December 22, 2026, the desk tracked ${ymauScale.signups} delegate sign-ups and ${ymauScale.delegations} delegations. That includes drafts. A delegate completes registration when they submit the form and pay the fee or receive a waiver.`,
        "The platform is in use. I’m still working with the Secretariat on how they divide up the review queue.",
      ],
    },
  ],
};
