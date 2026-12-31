export default {
  oneLiner:
    "I built ticketing for the Yale Africa Innovation Symposium, from verified registration and Stripe payments to QR passes that staff can scan on a phone.",
  scope: "Chief Technology Officer · Yale Africa Innovation Symposium · Aug 2026 to present",
  results: [
    {
      to: "campus",
      value: "375",
      label: "requests accepted in a local shared-network test",
    },
    {
      to: "decisions",
      value: "100 → 5",
      label: "worker runs for 300 simulated receipts",
    },
    {
      to: "cutoff",
      value: "476",
      label: "automated tests at the release checkpoint",
    },
  ],
  ongoing: true,
  sections: [
    {
      id: "challenge",
      nav: "One guest, two events",
      title: "From checkout to the door",
      body: [
        "Imagine you buy a pass for the Yale Africa Innovation Symposium. A week later you add a ticket for the gala. Then your plans change and the gala ticket gets refunded. You still have the same QR code on your phone. Where should it let you in?",
        "As CTO for our fifth symposium, I built the registration, payment and check-in systems. I wanted a volunteer at either door to be able to answer that question with one scan, even if the guest brought a screenshot from last week.",
      ],
    },
    {
      id: "solution",
      nav: "Confirming payment",
      title: "What if you close the checkout tab?",
      body: [
        "First I needed a reliable way to tell whether someone had paid. When the database reserves the ticket, I save its price. Stripe uses that amount at checkout, even if the ticket price changes while the guest pays.",
        "A success page can’t be the record of payment. A guest might close the tab before the page loads. Instead, Stripe sends our server a signed message called a webhook. It can reach us even after the guest leaves.",
        "Sometimes the same message arrives twice. I match it to the reservation so a repeat delivery finds the purchase we already recorded. One payment still buys one ticket.",
      ],
    },
    {
      id: "architecture",
      nav: "Scanning a pass",
      after: [
        "Each guest gets one signed pass. The scanner checks the signature, then asks the server which tickets are valid for that guest right now. Sending a receipt and checking someone in are separate jobs. A delayed email can’t undo a purchase.",
      ],
      title: "What does the QR code actually say?",
      body: [
        "Think of a library card. The librarian can look up the books you have out, and you can borrow another without replacing the card.",
      ],
      blueprint: {
        ownership:
          "I built the registration flow, fulfillment jobs, receipt queue and staff check-in tools. Stripe collects payment and a delivery service sends the email.",
        caption:
          "The ticket record survives an email failure. Staff can check a purchase while the receipt waits for another delivery attempt.",
        trace: "Trace a ticket",
        example:
          "A visitor buys a ticket. Follow the reservation through payment, email delivery and the scan at the door.",
        flow: [
          {
            via: ["details"],
            title: "Reserve the place",
            detail:
              "The visitor verifies their email and chooses tickets. The server checks eligibility and fixes the price.",
          },
          {
            via: ["order"],
            title: "Collect payment",
            detail: "The reservation supplies the reviewed amount to Stripe Checkout.",
          },
          {
            via: ["event"],
            title: "Verify the payment",
            detail:
              "A signed event from Stripe gives the server evidence of payment, even if the visitor closes the tab.",
          },
          {
            via: ["purchase"],
            title: "Issue one ticket",
            detail:
              "Fulfillment matches the payment to the reservation. A repeated event can’t create a second purchase.",
          },
          {
            via: ["pass"],
            title: "Queue the receipt",
            detail: "A worker sends the pass by email. A delivery delay leaves the paid ticket on record.",
          },
          {
            via: ["access"],
            title: "Scan at the door",
            detail:
              "The scanner checks the signed pass against current access, so staff can catch a refunded ticket.",
          },
        ],
        grid: ["reg api stripe", "staff db fulfill", ". mail ."],
        narrow: ["reg api", "fulfill stripe", "db mail", "staff ."],
        nodes: [
          {
            id: "reg",
            sketch: "form",
            label: "Registration",
            tech: "Email verification",
            mine: true,
            detail:
              "The visitor confirms an email address, chooses tickets and reviews any eligible discounts before starting checkout.",
          },
          {
            id: "api",
            sketch: "reservation",
            label: "Reservation",
            tech: "Next.js",
            mine: true,
            detail:
              "I validate eligibility and preserve the reviewed amounts. Staff can also issue complimentary access from the desk.",
          },
          {
            id: "stripe",
            sketch: "payment",
            label: "Checkout",
            tech: "Stripe",
            detail:
              "Stripe collects payment and sends a signed event. The browser returning to the site alone doesn’t establish payment.",
          },
          {
            id: "fulfill",
            sketch: "receipt",
            label: "Fulfillment",
            tech: "Events · retries",
            mine: true,
            detail:
              "I match the event to a reservation and record fulfillment once. A recovery job handles interrupted work.",
          },
          {
            id: "db",
            sketch: "records",
            label: "Ticket records",
            tech: "Postgres",
            mine: true,
            detail:
              "I keep the attendee, purchases and refund state together. Database functions apply the rules for the operation being requested.",
          },
          {
            id: "mail",
            sketch: "mail",
            label: "Receipt queue",
            tech: "PDF · email",
            mine: true,
            detail:
              "The background worker claims outstanding receipts in small batches. A delivery delay leaves the paid ticket on record.",
          },
          {
            id: "staff",
            sketch: "scanner",
            label: "Check-in desk",
            tech: "Phone scanner",
            mine: true,
            detail:
              "The scanner reads the signed pass and checks current access. Finance, check-in and directors have different tools and an audit trail.",
          },
        ],
        edges: [
          {
            from: "reg",
            to: "api",
            label: "details",
          },
          {
            from: "api",
            to: "stripe",
            label: "order",
          },
          {
            from: "stripe",
            to: "fulfill",
            label: "event",
          },
          {
            from: "fulfill",
            to: "db",
            label: "purchase",
          },
          {
            from: "db",
            to: "mail",
            label: "pass",
          },
          {
            from: "db",
            to: "staff",
            label: "access",
          },
        ],
      },
    },
    {
      id: "access",
      nav: "A changed booking",
      title: "Try changing one booking",
      body: [
        "Start with a guest who has paid for the conference. Add the gala, then refund just that ticket. The QR code stays the same in all three examples.",
      ],
      exercise: {
        question: "Will the same QR pass get you in?",
        columns: ["One guest", "Conference", "Gala"],
        scenarios: [
          {
            label: "Conference only",
            rows: [
              ["Bought", "Yes", "No"],
              ["At the door", "Admit", "No access"],
            ],
            answer: "One pass, one event.",
            reason: "The code identifies the attendee. Staff check access to the event they’re scanning for.",
          },
          {
            label: "Add the gala",
            rows: [
              ["Bought", "Yes", "Yes"],
              ["At the door", "Admit", "Admit"],
            ],
            answer: "Keep the same pass.",
            reason:
              "A second purchase adds access to the gala. The attendee can still use the code from the first email.",
          },
          {
            label: "Refund the gala",
            rows: [
              ["Ticket", "Paid", "Refunded"],
              ["At the door", "Admit", "No access"],
            ],
            answer: "Only the gala changes.",
            reason:
              "Even a screenshot saved before the refund leads to the current record. The conference ticket still works.",
          },
        ],
      },
    },
    {
      id: "decisions",
      nav: "Sending receipts",
      title: "Why did 300 receipts take 100 runs?",
      body: [
        "A paid ticket stays on file if the email service fails. A background program called a worker picks up receipts waiting to be sent. The first version tried three messages and then quit.",
        "I’d meant to limit how many emails went out at once. I’d also limited how much a worker could finish. Imagine a store with three cashiers that closes after serving just three customers.",
        "I kept at most three sends in progress. Each time a slot opened, the worker could start another, with a short gap between starts and a limit of 60 attempts per run.",
      ],
      kicker: "November 7, 2026",
      table: {
        caption: "Recovery test with 300 synthetic receipts",
        columns: ["Worker", "Attempts per run", "Runs needed"],
        rows: [
          ["Original", "3", "At least 100"],
          ["Revised", "Up to 60", "5 in the test"],
        ],
      },
      after: [
        "Those are two different controls. Concurrency limits how many jobs can run together. Batch size limits how much work one run can finish. With simulated delivery, the revised worker cleared 300 messages in five runs. This test measured the queue. It couldn’t measure delivery to real inboxes.",
      ],
    },
    {
      id: "status",
      nav: "What’s live",
      title: "What a volunteer can check",
      body: [
        "Sales opened on November 15. Staff can check a pass from a phone, see whether a guest has access to that activity and spot a second scan at the same door. I’m maintaining checkout and check-in through the event.",
        "For the guest who changed plans, the answer is simple. Their original pass still gets them into the conference. The gala refund only changes the answer at the gala door.",
      ],
    },
    {
      id: "cutoff",
      optional: true,
      nav: "The price change",
      kicker: "December 7, 2026",
      title: "Which price do you pay at midnight?",
      body: [
        "Suppose two guests click Buy just before early bird pricing ends. One already has a reservation. The other request is still waiting for the database. Both guests pay after midnight. Should they pay the same price?",
        "The important moment is when the system actually reserves the ticket. Once it does, I save the price with the reservation. Retrying that request after midnight has to bring back the same price. A new reservation made after the cutoff gets the regular price.",
        "The December release passed 476 automated tests. I also tested the boundary locally with two database sessions. One held a lock, which made the other wait to reserve a ticket. I let the cutoff pass, then released the lock. The waiting request got the regular price. A reservation made before the cutoff kept its early bird price.",
      ],
      after: [
        "That’s why it matters where the code reads the clock. Check the time before waiting and the price can be out of date by the time the database can act.",
      ],
    },
    {
      id: "campus",
      optional: true,
      nav: "Shared campus Wi-Fi",
      title: "How could ten students block the eleventh?",
      body: [
        "Students have to request a code by email before they can register. I put a limit on how often one internet address could request a code. Then I considered what happens when a whole residence hall shares a public address.",
        "From the server’s point of view, ten different students could look like one person asking ten times. The next student could get turned away before reaching the form.",
        "I separated the limits for attendees and staff. I tested 375 requests through one simulated network identity against a local database, including simultaneous requests and checks on either side of the limit. I was testing which requests got through. The test didn’t send 375 emails.",
      ],
    },
  ],
};
