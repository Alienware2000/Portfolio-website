import { built, defineBlueprint, part, step } from "./define.js";

export default {
  resonance: defineBlueprint({
    question: "What should the app do when it hears nothing it knows?",
    intro:
      "Imagine trying to identify a song in a noisy café. A short clip comes back blank. Did the microphone fail, did the search fail, or did the catalog have no match?",
    summary:
      "A browser prototype for the moment you hear a song and want its name. The browser records a short sample and the page displays the match or lets you try again.",
    ownership:
      "I worked on the recording and lookup flow. The browser captures audio and my server route handles the request to AudD, which identifies the song.",
    caption:
      "An empty search result is a valid answer. I can ask for a clearer sample when the catalog finds nothing. Asking for another recording won’t help someone who still needs to grant microphone access.",
    trace: "Name a song",
    example:
      "Follow a successful recording that produces no match. Look for the point where the app knows it can offer another try.",
    grid: ["mic clip route", ". result service"],
    narrow: ["mic clip", "service route", "result ."],
    nodes: [
      part(
        "mic",
        "mic",
        "Microphone",
        "Browser audio",
        "The browser asks for microphone permission. Recording can begin only when an audio stream is available.",
      ),
      built(
        "clip",
        "wave",
        "Recorder",
        "MediaRecorder",
        "I collect audio chunks and turn them into a single clip using the format produced by the browser.",
      ),
      built(
        "route",
        "server",
        "Lookup route",
        "Next.js",
        "The server checks that it received a file of a usable size. It sends the request with the provider credential kept server-side.",
      ),
      part(
        "service",
        "sound",
        "Song lookup",
        "AudD",
        "The service compares the sample against its catalog. It can return track details or an empty result.",
      ),
      built(
        "result",
        "record",
        "Track view",
        "React",
        "The listener sees the song and artist when a match is available, or a prompt to try another sample.",
      ),
    ],
    steps: [
      step(
        "Capture the sound",
        "Once the listener grants permission, the browser records a short burst of microphone audio.",
        ["mic", "clip", "stream"],
      ),
      step(
        "Assemble one sample",
        "The recorder combines its chunks into a single audio file and sends it to the site’s lookup route.",
        ["clip", "route", "clip"],
      ),
      step(
        "Ask the catalog",
        "The route checks the upload and forwards the sample to AudD for identification.",
        ["route", "service", "audio"],
      ),
      step(
        "Handle a miss",
        "The provider can answer successfully without identifying the song. The server preserves that distinction.",
        ["service", "route", "match"],
      ),
      step(
        "Show what came back",
        "The page receives the result through the server. A match displays track details. A miss lets the listener record again.",
        ["route", "result", "result"],
      ),
    ],
  }),
  "african-allied-health-network": defineBlueprint({
    question: "How do two people find the same conversation?",
    intro:
      "Suppose member 42 messages member 17 after a talk. Later, 17 opens 42’s profile to reply. If the app searches for the sender first each time, it sees two different pairs.",
    summary:
      "I built a private, installable web app for an allied health summit. Members can find one another by specialty or affiliation, connect and exchange direct messages.",
    ownership:
      "I built the member directory, approval and invitation flows, connections and real-time messaging using Next.js and Supabase.",
    caption:
      "Sorting the IDs turns both requests into the same pair, (17, 42). This is a way of giving a conversation a canonical key, one spelling for every way a pair might arrive. The order of individual messages still matters.",
    trace: "Find a conversation",
    example:
      "Start a chat from one profile, then follow the lookup when the other person opens it from theirs.",
    grid: ["people directory pair", ". chat store"],
    narrow: ["people directory", "store pair", "chat ."],
    nodes: [
      part(
        "people",
        "people",
        "Members",
        "Private profiles",
        "Members choose what to put on their profiles. The directory lists active members who have finished setting up a profile.",
      ),
      built(
        "directory",
        "inspect",
        "Directory",
        "Next.js",
        "I combined text search with filters such as specialty and affiliation. A profile is the starting point for a direct conversation.",
      ),
      built(
        "pair",
        "switchboard",
        "Pair lookup",
        "Server action",
        "I sort the two participant identifiers before looking for the conversation. The resulting order is independent of the sender.",
      ),
      built(
        "store",
        "records",
        "Conversations",
        "Supabase",
        "The action looks for an existing conversation for the pair. If it doesn’t find one, it creates a thread and returns its identifier.",
      ),
      built(
        "chat",
        "chat",
        "Direct chat",
        "Realtime",
        "The conversation page loads the existing messages and receives new ones for the open thread.",
      ),
    ],
    steps: [
      step(
        "Find a fellow attendee",
        "One member searches the directory by specialty and opens a colleague’s profile.",
        ["people", "directory", "profiles"],
      ),
      step(
        "Put both names in a stable order",
        "The action sorts the two member IDs. Opening the chat in the opposite direction gives it the same pair.",
        ["directory", "pair", "IDs"],
      ),
      step(
        "Look up the thread",
        "The database lookup checks for the pair before creating a new conversation.",
        ["pair", "store", "pair"],
      ),
      step(
        "Rejoin the conversation",
        "The page opens the returned thread. Each member can pick up where they left off.",
        ["store", "chat", "thread"],
      ),
    ],
  }),
  "apo-skincare": defineBlueprint({
    question: "Does the checkout know which bottle you picked?",
    intro:
      "Start on the 15 ml bottle. Switch to 30 ml, then tap Buy. The picture can update correctly while the button underneath still leads to the smaller bottle.",
    summary:
      "A skincare storefront sold a product in two sizes. A shopper’s choice on the product page needed to carry through to the right item at checkout.",
    ownership:
      "I connected the 15 ml and 30 ml options to separate Stripe Payment Links and prepared the storefront for Vercel with clean URLs and image sizing.",
    caption:
      "I used the selected size to choose between two hosted checkout links. A good test here is to switch sizes twice and check the item on Stripe’s page each time. That tests the handoff all the way to the cart. This was the version I built before the store changed checkout systems.",
    trace: "Choose a bottle size",
    example: "Trace the 30 ml selection from the shared product page to the item Stripe shows.",
    grid: ["page size .", ". link checkout"],
    narrow: ["page size", "checkout link"],
    nodes: [
      part(
        "page",
        "bottles",
        "Storefront",
        "Product page",
        "The two bottle sizes belong to the same storefront, so the page has to carry the current selection into checkout.",
      ),
      built(
        "size",
        "switchboard",
        "Size choice",
        "15 ml / 30 ml",
        "I connected each size option to the corresponding purchase destination.",
      ),
      built(
        "link",
        "receipt",
        "Checkout link",
        "JavaScript",
        "Each size had its own Stripe Payment Link. The page passes the choice by opening the matching destination.",
      ),
      part(
        "checkout",
        "payment",
        "Hosted checkout",
        "Stripe",
        "In this version, Stripe presents the selected item and handles the payment interaction.",
      ),
    ],
    steps: [
      step("Change the selection", "The shopper chooses the 30 ml bottle. Both sizes share a product page.", [
        "page",
        "size",
        "choice",
      ]),
      step("Choose the matching link", "The purchase action uses the Payment Link for the larger size.", [
        "size",
        "link",
        "30 ml",
      ]),
      step(
        "Hand off to Stripe",
        "The browser opens the hosted checkout for the selected item. Payment collection stays with Stripe.",
        ["link", "checkout", "URL"],
      ),
    ],
  }),
  "hjc-portal": defineBlueprint({
    question: "Which pickup list has the right arrival time?",
    intro:
      "Imagine a driver prints a pickup sheet at noon. Five minutes later a coordinator moves an arrival from 2 pm to 4 pm. The driver’s sheet still looks official. How could staff check it?",
    source: {
      url: "https://github.com/Alienware2000/HJC-Portal/blob/f0d77605e66d35cfba7f923fcab539550257baa1/src/actions/exports.ts#L52-L91",
      label: "See how exports are assembled",
    },
    summary:
      "HJC Portal replaced conference logistics spreadsheets with shared itineraries. Staff can edit travel details, see what changed and prepare lists for people coordinating arrivals.",
    ownership:
      "I built the portal’s role-based workflows, itinerary editing, change history and PDF and CSV exports.",
    caption:
      "An export is a snapshot. Staff can trace a correction in the activity history and generate a new list from the saved itinerary. A copy that has already left the portal still needs to be replaced.",
    trace: "Change an arrival",
    example: "Follow the two-hour change through the permission check, the shared record and a fresh export.",
    grid: ["staff edit store", ". history export"],
    narrow: ["staff edit", "history store", ". export"],
    nodes: [
      part(
        "staff",
        "desk",
        "Coordinator",
        "Staff view",
        "A coordinator opens the itinerary and enters the corrected arrival details.",
      ),
      built(
        "edit",
        "form",
        "Itinerary edit",
        "Server action",
        "The application checks which changes the signed-in role can make before accepting an edit.",
      ),
      built(
        "store",
        "records",
        "Shared records",
        "Supabase",
        "Itinerary changes go to the shared record used by the rest of the portal, so staff work from the same source.",
      ),
      built(
        "history",
        "sheet",
        "Change log",
        "Audit history",
        "The activity view gives staff a way to review changes without comparing separate copies of a spreadsheet.",
      ),
      built(
        "export",
        "spreadsheet",
        "Pickup list",
        "PDF / CSV",
        "The export views select the fields relevant to each job. Pickup information and rooming information can be prepared separately.",
      ),
    ],
    steps: [
      step(
        "Make a correction",
        "A coordinator changes the time. The server checks the staff member’s role for that edit.",
        ["staff", "edit", "time"],
      ),
      step(
        "Update the record",
        "The corrected itinerary is saved and the change is recorded in the activity history.",
        ["edit", "store", "edit"],
        ["edit", "history", "change"],
      ),
      step(
        "Prepare a new pickup list",
        "When an administrator requests a fresh export, the list reflects the current itinerary details.",
        ["store", "export", "arrivals"],
      ),
    ],
  }),
  "yart-match": defineBlueprint({
    question: "Does a gallery of favorites tell you what you prefer?",
    intro:
      "Say you liked ten paintings from the 1800s and five from the 1900s. Two thirds of your favorites are from the earlier period. Does that mean you were more likely to like a painting from that era?",
    summary:
      "Our team made a swipe-and-match app with art from the Yale University Art Gallery. On my version of the profile, you could look back at your choices and see which centuries filled your collection.",
    ownership:
      "I built the original profile page, its Django statistics endpoint and the chart in React. A teammate later redesigned the profile and moved liked works to a separate page. This diagram follows my April version.",
    caption:
      "Suppose you saw 100 paintings from the 1800s and only ten from the 1900s. Your like rates are 10% and 50%. The chart answers “What did I collect?” To answer “What did I tend to like?” I’d need the number of works you saw from each era.",
    trace: "Follow one swipe",
    example:
      "You like a painting from 1870. The profile loads two answers in parallel. Only one needs to know when the artist painted it.",
    grid: ["art likes api", ". chart profile"],
    narrow: ["art .", "likes api", "chart profile"],
    nodes: [
      part(
        "art",
        "painting",
        "Artwork",
        "Gallery data",
        "The artwork record includes a date. In this example the visitor sees a painting from 1870.",
      ),
      part(
        "likes",
        "gallery",
        "Swipes",
        "Likes and passes",
        "The app stores a choice against an artwork. It can return the works someone liked or count all their decisions.",
      ),
      built(
        "api",
        "server",
        "Profile stats",
        "Django REST",
        "My endpoint counts likes and passes across the visitor’s history. It divides likes by the sum of both counts to get an overall like rate.",
      ),
      built(
        "chart",
        "chart",
        "Era chart",
        "React",
        "I group the returned favorites by century in the browser. A date I can’t interpret goes in an unknown group. Each bar shows a share of the favorites loaded.",
      ),
      built(
        "profile",
        "people",
        "Profile page",
        "React",
        "The page requests the liked works and the statistics at the same time. The original profile showed the overall rate beside the era breakdown.",
      ),
    ],
    steps: [
      step("Save the swipe", "Liking the painting adds one decision to the visitor’s history.", [
        "art",
        "likes",
        "like",
      ]),
      step(
        "Read two sets of data",
        "The server counts both likes and passes. Separately, the browser gets a list of liked works with their dates.",
        ["likes", "api", "votes"],
        ["likes", "chart", "dates"],
      ),
      step(
        "Count the favorites",
        "The browser puts 1870 in the 19th century. Ten of the fifteen favorites now fall in that group, so that bar reads 67%.",
        ["chart", "profile", "eras"],
      ),
      step(
        "Compare the denominators",
        "The server’s overall rate counts likes divided by all swipes. The 67% bar divides by favorites alone. You’d need a third calculation to compare tastes by era.",
        ["api", "profile", "rate"],
      ),
    ],
  }),
};
