import { built, defineBlueprint, part, step } from "./define.js";

export default {
  resonance: defineBlueprint({
    summary:
      "A browser prototype for the moment you hear a song and want its name. The browser records a short sample and the page displays the match or lets you try again.",
    ownership:
      "I worked on the recording and lookup flow. The browser captures audio and my server route handles the request to AudD, which identifies the song.",
    caption:
      "A quiet clip and a broken microphone can both leave the screen empty. I kept “no match” separate from recording and service errors so the next step makes sense.",
    trace: "Name a song",
    example:
      "A listener hears a song in a café. Follow one short recording from microphone permission to the result screen.",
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
    summary:
      "I built a private, installable web app for an allied health summit. Members can find one another by specialty or affiliation, connect and exchange direct messages.",
    ownership:
      "I built the member directory, approval and invitation flows, connections and real-time messaging using Next.js and Supabase.",
    caption:
      "If A opens B’s profile, the pair is A, B. If B opens A’s, sorting gives A, B again. Both look up the same thread. The people in this example are fictional.",
    trace: "Find a conversation",
    example:
      "Two attendees message each other after the summit. Why should opening the chat from either profile lead back to the same thread?",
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
    summary:
      "A skincare storefront sold a product in two sizes. A shopper’s choice on the product page needed to carry through to the right item at checkout.",
    ownership:
      "I connected the 15 ml and 30 ml options to separate Stripe Payment Links and prepared the storefront for Vercel with clean URLs and image sizing.",
    caption:
      "This shows the Payment Links version I worked on. Stripe hosted that checkout. The store later changed its checkout implementation.",
    trace: "Choose a bottle size",
    example:
      "A shopper switches from the smaller bottle to the larger one just before checking out. Which page should open?",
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
    source: {
      url: "https://github.com/Alienware2000/HJC-Portal/blob/f0d77605e66d35cfba7f923fcab539550257baa1/src/actions/exports.ts#L52-L91",
      label: "See how exports are assembled",
    },
    summary:
      "HJC Portal replaced conference logistics spreadsheets with shared itineraries. Staff can edit travel details, see what changed and prepare lists for people coordinating arrivals.",
    ownership:
      "I built the portal’s role-based workflows, itinerary editing, change history and PDF and CSV exports.",
    caption:
      "A PDF printed before a flight change still has the old time. The portal keeps the correction and its history so staff can export a fresh pickup list.",
    trace: "Change an arrival",
    example:
      "A fictional attendee’s arrival time changes. How does that edit make it into a new pickup list?",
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
    summary:
      "Our team turned the Yale University Art Gallery collection into a swipe-and-match app. I wanted the profile to say more than how many works someone liked.",
    ownership:
      "I built the profile page, the Django statistics API and the era chart. I also worked on the frontend redesign. The collection and matching experience were shared project context.",
    caption:
      "Ten likes for nineteenth-century art mean different things if you’ve seen twelve works from that era or two hundred. The chart counts likes, so it can’t separate taste from what you’ve been shown.",
    trace: "Put a like on the chart",
    example:
      "A visitor likes a painting and opens their profile. How does the painting’s era show up in the picture of their taste?",
    grid: ["art likes api", ". profile chart"],
    narrow: ["art likes", "chart api", "profile ."],
    nodes: [
      part(
        "art",
        "painting",
        "Artwork",
        "Gallery data",
        "The collection supplies artworks and the period information behind the profile breakdown.",
      ),
      part(
        "likes",
        "gallery",
        "Liked works",
        "Swipe history",
        "The matching flow records which works a visitor liked. Those choices form the input to the statistics view.",
      ),
      built(
        "api",
        "server",
        "Profile stats",
        "Django REST",
        "I built the API that supplies the visitor’s statistics to the profile, including the data used for the era breakdown.",
      ),
      built(
        "chart",
        "chart",
        "Era chart",
        "React",
        "My chart turns the distribution of liked works across periods into a visual comparison.",
      ),
      built(
        "profile",
        "people",
        "Profile page",
        "React",
        "I brought the chart and the other profile statistics together so a visitor can look back at their choices.",
      ),
    ],
    steps: [
      step(
        "Save a preference",
        "A visitor likes a painting. The work joins the set of choices available to the profile.",
        ["art", "likes", "like"],
      ),
      step(
        "Ask for a breakdown",
        "The statistics endpoint uses that visitor’s liked works to supply the profile data.",
        ["likes", "api", "works"],
      ),
      step(
        "Compare eras",
        "The chart uses the period breakdown to show how the visitor’s choices are distributed.",
        ["api", "chart", "eras"],
      ),
      step(
        "Put the chart in context",
        "The visitor can read the chart alongside the rest of their profile instead of flipping back through every painting.",
        ["chart", "profile", "chart"],
      ),
    ],
  }),
};
