export default {
  oneLiner:
    "I built ticketing for the Yale Africa Innovation Symposium, from verified registration and Stripe payments to QR passes that staff can scan on a phone.",
  scope: "Chief Technology Officer · Yale Africa Innovation Symposium · Aug 2026 to present",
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
      nav: "One ticket",
      title: "From a Stripe checkout to a scan at the door",
      body: [
        "Someone buys a ticket, closes the checkout tab and walks up to the door with a phone. What does the person scanning their pass need to know?",
        "As CTO of the Yale Africa Innovation Symposium, I built registration, checkout and check-in for our fifth edition. I wanted a payment to survive a closed tab and a refund to take effect even if the attendee had kept a screenshot of the pass.",
      ],
    },
    {
      id: "solution",
      nav: "Payment",
      title: "Who gets to say a ticket is paid?",
      body: [
        "I save the price the attendee reviewed on a reservation. Stripe gets that amount at checkout. My server waits for a signed payment event from Stripe, which can arrive even if the attendee never comes back to our site.",
        "A retry can send the same confirmation twice. Both copies point to the same purchase, so the second one can’t issue another ticket. At that point the purchase is on record, even if the email hasn’t gone out.",
      ],
    },
    {
      id: "architecture",
      nav: "The pass",
      title: "One pass, even when access changes",
      body: [
        "I issue one signed QR pass per attendee. The scanner uses it to look up current access. Someone can add a ticket or get a partial refund without hunting for a replacement code in their inbox.",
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
      nav: "Sending receipts",
      title: "Why 300 receipts took 100 runs",
      body: [
        "My first recovery job tried three receipts and exited. I’d chosen three to limit how many emails we tried to send at once. By also ending the job after three, I’d put a limit on how much work it could finish.",
        "I kept three sends in progress and let the worker pick up another as one finished, up to 60 attempts per run. I also spaced out the starts.",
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
        "The local test measured how quickly the worker emptied a queue with simulated delivery. It couldn’t tell me how many emails would reach a real inbox.",
      ],
    },
    {
      id: "campus",
      optional: true,
      nav: "Registration test",
      title: "What if a campus shares one network address?",
      body: [
        "Before anyone can pay, they request a verification code. My first limit counted by network address. Ten people in the same college could use up the allowance and the eleventh would get turned away.",
        "I separated the limits for attendees and staff. I then tested 375 requests through one simulated network identity against a local database, including simultaneous requests and checks on either side of the limit. This tested admission to registration. It didn’t send 375 emails.",
      ],
    },
    {
      id: "status",
      nav: "Launch",
      title: "When the price changed",
      body: [
        "Sales opened at midnight on November 15. The change from early-bird to regular pricing gave the saved reservation a second job. It keeps the amount someone already reviewed while new buyers see the current price.",
        "The site is live. I’m maintaining checkout recovery and staff tools through check-in.",
      ],
    },
  ],
};
