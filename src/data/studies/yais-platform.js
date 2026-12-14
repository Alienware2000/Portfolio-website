export default {
  oneLiner:
    "I built ticketing for the Yale Africa Innovation Symposium, from verified registration and Stripe payments to QR passes that staff can scan on a phone.",
  scope: "Chief Technology Officer · Yale Africa Innovation Symposium · Sep 2026 to present",
  results: [
    {
      value: "375",
      label: "requests accepted in a local shared-network test",
    },
    {
      value: "100 → 5",
      label: "worker runs for 300 simulated receipts",
    },
    {
      value: "476",
      label: "automated tests at the release checkpoint",
    },
  ],
  ongoing: true,
  sections: [
    {
      id: "challenge",
      nav: "Engineering note",
      title: "What if the whole campus shares one IP address?",
      body: [
        "Imagine ticket sales open at midnight. Ten students in the same college ask for verification codes. A minute later, the eleventh tries to register and gets turned away.",
        "That was possible with my first registration limit. It counted requests by IP address. A campus full of people could look like one very persistent visitor.",
        "I separated the limits for attendees and staff. Then I wrote a local database test that sent 375 requests through one simulated network identity. I checked both sides of the limit and what happened when requests arrived together. It tested admission to the registration flow. Email delivery was a separate question.",
      ],
    },
    {
      id: "solution",
      nav: "Registration",
      title: "What buying a ticket actually creates",
      body: [
        "As CTO I rebuilt the symposium site and its archive, moved the domain while keeping email running, and built the ticketing system for the fifth edition. The most consequential part of the site is what happens after the visitor leaves it to pay.",
        "I keep the reviewed price on the reservation. The checkout session carries that purchase to Stripe. When the signed payment event comes back, fulfillment records the purchase and queues the receipt. A repeated event has to resolve to the same purchase.",
        "For staff, the useful object is the attendee. I issue one signed QR pass per person. If someone adds a ticket or receives a partial refund, the desk reads the updated access behind the same pass.",
      ],
    },
    {
      id: "architecture",
      nav: "Architecture",
      title: "From checkout to the door",
      body: [
        "The attendee, the payment provider and the person scanning tickets can all arrive at different times. A shared ticket record lets the scanner check current access while receipt delivery catches up independently.",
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
      id: "decisions",
      nav: "Receipt queue",
      title: "Three at once and sixty per run",
      body: [
        "The first recovery worker tried three receipts and exited. At that rate a queue of 300 messages took at least 100 runs, even when every send succeeded.",
        "I kept three attempts in flight at a time and let the worker claim more as each one finished, up to 60 in one invocation. I paced the starts so a batch of messages finishing preparation together wouldn’t all hit the provider at once.",
        "A local test with simulated delivery cleared 300 receipts in five runs. That tells me how quickly the worker can drain the queue under those conditions. It says nothing about how many messages reached a real inbox.",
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
    },
    {
      id: "status",
      nav: "Live operations",
      title: "After the midnight launch",
      body: [
        "Sales opened on November 15. I’ve since worked on recovery for stalled checkouts and passes, and on the transition from early-bird to regular pricing. Existing reservations keep the amount the attendee reviewed. New reservations use the price in effect when they start.",
        "The site is live. I’m continuing to maintain registration and the staff tools through check-in.",
      ],
    },
  ],
};
