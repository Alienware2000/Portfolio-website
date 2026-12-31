// The desk counts all delegate sign-ups, including drafts. Delegations are a separate total.
export const ymauScale = { signups: "7,000+", delegations: "190+" };

export default {
  oneLiner: `I built Yale Model African Union’s registration portal, Stripe checkout and financial aid review desk. YMAU VI reached ${ymauScale.signups} delegate sign-ups and ${ymauScale.delegations} delegations.`,
  scope: "Lead Developer · Yale Model African Union · Aug 2026 to present",
  results: [
    {
      to: "status",
      value: ymauScale.signups,
      label: "delegate sign-ups for YMAU VI",
    },
    {
      to: "status",
      value: ymauScale.delegations,
      label: "delegations",
    },
    {
      to: "solution",
      value: "13.7 GB",
      label: "outgoing traffic against a monthly allowance of 5.5 GB",
    },
  ],
  ongoing: true,
  sections: [
    {
      id: "challenge",
      nav: "One application",
      title: "Behind 7,000 delegate sign-ups",
      demoLink: "Try the staff desk with sample data",
      body: [
        "Imagine you’re going to Yale Model African Union, a conference where students represent different countries. You start an application today, upload a letter tomorrow and pay with your school next week. When should the organizers count you as registered?",
        "The conference site introduces the event in English, French and Amharic. I built the application portal and the original desk where organizers review those applications. Keeping the desk up to date used so much data that in October, students lost the ability to upload documents.",
      ],
    },
    {
      id: "architecture",
      nav: "How the desk works",
      after: [
        "For a school group, one person might pay for several delegates. Stripe sends our server a signed message so it can match the payment to the right people, even if the person paying closes the browser.",
        "The last arrow looks simple. It’s the one I had to rethink. How much information should the desk pull from the database each time a staff member opens a page?",
      ],
      title: "One form, two views",
      body: [
        "Saving a draft adds you to the sign-up count. For a confirmed registration you also need to submit the form and pay or receive a waiver.",
      ],
      blueprint: {
        ownership:
          "I built the applicant portal and the original review desk, integrated Stripe checkout and wrote the database access rules for each role. A teammate later added reviewer filters, bulk assignment and the rule that hides unfinished aid forms.",
        caption:
          "One student can appear in the sign-up count long before they qualify for the registered count.",
        trace: "Follow an application",
        example:
          "A delegate returns to finish a saved application and pay the fee. Follow the record from sign-in to the staff desk.",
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
              "Submitting changes the application’s status. The staff desk only shows submitted aid forms to reviewers.",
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
            detail:
              "When the next page loads, the staff desk checks for changes. A new payment means it needs fresh records.",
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
      nav: "The upload failure",
      title: "We ran out of data going the other way",
      kicker: "October 24–26, 2026",
      body: [
        "On October 24, uploads stopped. Students were trying to send files in. Our service provider said we’d already sent 13.7 GB out, against a monthly allowance of 5.5 GB. That outgoing traffic is called egress. The same allowance covered the database and file storage.",
        "I raised the limit on October 26. Uploads resumed within minutes. That bought us time to look at the requests.",
        "One repeated read stood out. A staff member could open the list of delegates, click a name and go back to the list. Each page could ask the database for roughly 5 MB of records, even if nobody had changed a thing.",
      ],
    },
    {
      id: "decisions",
      nav: "Testing the fix",
      after: [
        "Deciding when a saved copy is too old to trust is called cache invalidation. In this case, the desk has to notice edits as well as new applications.",
        "On the development database I opened three pages without a full reload. Then I changed a financial aid record from a second connection. The edit showed up in about two seconds. That timing came from this test. It can vary in production.",
      ],
      exercise: {
        question: "Can the desk reuse its copy?",
        columns: ["Sample desk", "Saved", "Now"],
        scenarios: [
          {
            label: "No changes",
            rows: [
              ["Applications", "4", "4"],
              ["Logged actions", "12", "12"],
              ["Copy age", "0 min", "2 min"],
            ],
            answer: "Reuse the copy.",
            reason: "The records look unchanged and the copy is younger than five minutes.",
          },
          {
            label: "Edit a score",
            rows: [
              ["Applications", "4", "4"],
              ["Logged actions", "12", "13"],
              ["Copy age", "0 min", "2 min"],
            ],
            answer: "Reload the records.",
            reason:
              "The application count stayed at four. The new entry in the activity log gives the edit away.",
          },
          {
            label: "Add a form",
            rows: [
              ["Applications", "4", "5"],
              ["Logged actions", "12", "12"],
              ["Copy age", "0 min", "2 min"],
            ],
            answer: "Reload the records.",
            reason:
              "A student added a form. Even with no new staff actions, the count tells us something changed.",
          },
          {
            label: "Wait 5 minutes",
            rows: [
              ["Applications", "4", "4"],
              ["Logged actions", "12", "12"],
              ["Copy age", "0 min", "5 min"],
            ],
            answer: "Reload the records.",
            reason:
              "The copy has reached its age limit. The desk fetches a fresh one even if every other check agrees.",
          },
        ],
      },
      title: "Would you notice a changed score?",
      body: [
        "I kept a recent copy of the records on the server. That’s a cache. Before reusing it, the server asks the database for one small row of information about what has changed.",
        "At first glance, counting applications seems enough. Try changing a score in this simplified example. Watch the count and the activity log.",
      ],
    },
    {
      id: "status",
      nav: "What the count means",
      title: "Who’s in the 7,000?",
      body: [
        "By December 22, the desk showed 7,003 delegate sign-ups across individual and group applications, and 198 delegations. That first number includes drafts. To count confirmed registrations, the organizers check for both a submission and a payment or waiver.",
        "A teammate later added reviewer filters, tools for assigning applications in batches and a rule that keeps unfinished aid forms out of the review queue.",
      ],
    },
    {
      id: "refresh",
      nav: "What the server checks",
      optional: true,
      title: "What if an edit has no timestamp?",
      body: [
        "Some records have a last-edited time. Some, including individual aid answers, don’t. My check combines counts and edit times with the desk’s activity log and the number of writes PostgreSQL reports for each table.",
        "Those counters can lag behind a write. I also put a five-minute limit on each server’s copy. Even if the check misses an edit, that server has to fetch a new snapshot the next time someone asks after the limit.",
        "I found a second source of traffic in the database driver. Each new connection asked for a list of data types the application didn’t need. I turned that lookup off and checked the production logs to confirm it had stopped.",
      ],
    },
  ],
};
