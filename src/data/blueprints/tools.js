import { built, defineBlueprint, part, step } from "./define.js";

export default {
  "biomedical-research-agent": defineBlueprint({
    question: "Where did that paper title come from?",
    intro:
      "Ask for papers on the history of medical imaging. A plausible title is easy to write. I wanted to be able to start at the answer and find the actual publication record behind it.",
    source: {
      url: "https://github.com/Alienware2000/biomedical-research-agent/blob/1a7797fddaeb409fefbb413bed4045731da7fe59/agent.py#L85-L145",
      label: "Trace the tool loop",
    },
    summary:
      "I built a command-line assistant for looking up published research. A reader can ask a literature question and follow the answer back to the papers it cites.",
    ownership:
      "I wrote the Python tool loop and the adapters for four public databases. Claude chooses which search to request. This example follows a literature lookup in PubMed.",
    caption:
      "In a tool loop, the model can request a search, read the results and ask a follow-up before writing. That gives me two things to check. Can I open the paper, and does it actually support the sentence that cites it?",
    trace: "Trace a citation",
    example:
      "Follow a literature search from a reader’s question to a set of publication IDs and back to a cited answer.",
    grid: ["prompt model tools", ". reply papers"],
    narrow: ["prompt model", "reply tools", ". papers"],
    nodes: [
      built(
        "prompt",
        "keyboard",
        "Question",
        "Python CLI",
        "The command-line client takes a literature question and starts the conversation with the available search tools.",
      ),
      part(
        "model",
        "neural",
        "Tool choice",
        "Claude",
        "The model can ask for a search when it needs a source. The program executes the request and supplies the results.",
      ),
      built(
        "tools",
        "switchboard",
        "Search adapter",
        "Python",
        "My adapter turns a literature request into a search and fetches the publication records behind the matching identifiers.",
      ),
      part(
        "papers",
        "book",
        "Paper index",
        "PubMed",
        "The public literature index supplies publication details, identifiers and available abstracts.",
      ),
      built(
        "reply",
        "highlight",
        "Cited answer",
        "Terminal",
        "The client displays the model’s answer with references so a reader can check the source material.",
      ),
    ],
    steps: [
      step(
        "Ask for publications",
        "The question reaches the model with a description of the available literature search tool.",
        ["prompt", "model", "question"],
      ),
      step(
        "Request a search",
        "The model requests a literature lookup. The Python loop dispatches the request to the PubMed adapter.",
        ["model", "tools", "request"],
      ),
      step(
        "Look up the papers",
        "The adapter searches for matching records and uses their identifiers to retrieve publication details.",
        ["tools", "papers", "lookup"],
      ),
      step(
        "Return the records",
        "The program passes publication data back through the tool loop so the model can read it.",
        ["papers", "tools", "papers"],
      ),
      step(
        "Check the evidence",
        "The model receives the search results. It can ask for more records if the first set is insufficient.",
        ["tools", "model", "sources"],
      ),
      step(
        "Read the citations",
        "The reader gets a summary and references to check against the original papers.",
        ["model", "reply", "answer"],
      ),
    ],
  }),
  circleback: defineBlueprint({
    question: "Did the assistant actually save my contact?",
    intro:
      "Suppose I say, “I met Kai at the design meetup.” Seeing that sentence on screen tells me the microphone worked. I still want to find Kai when I reopen the app tomorrow.",
    source: {
      url: "https://github.com/Alienware2000/CircleBack/blob/3d6c571b43a782887b2362e24eefc26beddb5f69/backend/app/services/graph_service.py#L14-L55",
      label: "See how the graph is assembled",
    },
    summary:
      "CircleBack lets you describe someone you just met and puts the person in a 3D graph of your contacts. The tricky part was making a voice interaction produce a visible change you could check.",
    ownership:
      "I built the voice integration, contact tools and graph service, and the frontend that shows new connections as the graph changes.",
    caption:
      "The graph reads the saved records again after a change. If the interface drew a dot as soon as it heard “Kai,” it could look like a successful save even if the database write failed.",
    trace: "Add a contact by voice",
    example:
      "Watch the introduction turn into a contact and a connection to the meetup, then see what the graph reads back.",
    grid: ["mic agent api", ". graph db"],
    narrow: ["mic agent", "db api", "graph ."],
    nodes: [
      built(
        "mic",
        "mic",
        "Voice bar",
        "Next.js",
        "I stream microphone input from the persistent voice bar and show the transcript alongside the graph.",
      ),
      part(
        "agent",
        "sound",
        "Voice agent",
        "ElevenLabs",
        "The conversational agent interprets the introduction and requests a contact action with structured fields.",
      ),
      built(
        "api",
        "server",
        "Contact tools",
        "FastAPI",
        "My backend handles contact and relationship operations. The voice agent calls these operations to change the saved graph.",
      ),
      built(
        "db",
        "records",
        "Graph records",
        "MongoDB",
        "I store contacts, events and their relationships as records the graph service can query.",
      ),
      built(
        "graph",
        "graph",
        "Contact graph",
        "3D force layout",
        "The interface refreshes from saved graph data. I animated new links to make changes easier to locate in a crowded view.",
      ),
    ],
    steps: [
      step("Describe the meeting", "The voice bar streams the introduction and shows what the agent heard.", [
        "mic",
        "agent",
        "speech",
      ]),
      step(
        "Request a contact action",
        "The agent turns the spoken details into a tool request the backend understands.",
        ["agent", "api", "fields"],
      ),
      step(
        "Save the connection",
        "The contact tools write the person and relevant relationships into the graph records.",
        ["api", "db", "contact"],
      ),
      step(
        "Reveal the change",
        "The graph reloads the saved data through the graph service. The new connection appears in the visual map.",
        ["db", "graph", "links"],
      ),
    ],
  }),
  "castle-generator": defineBlueprint({
    question: "Why does the ladder fall off a finished tower?",
    intro:
      "Imagine I know the exact position of every block in a tower. I place the ladder, then build the wall behind it. The coordinates are perfect and the ladder is already on the ground.",
    summary:
      "I wrote a Python generator for a moated castle in Minecraft. The challenge was getting from a blueprint to a sequence of placements that would hold together in the game.",
    ownership:
      "I wrote the procedural layout, kept support-dependent pieces in a separate layer and grouped adjacent blocks into commands for a data pack.",
    caption:
      "The wall is a dependency of the ladder. Splitting the build into two passes puts every support in place before the attachments. Inside the first pass, I can still group a row of matching blocks into one command.",
    trace: "Build a tower",
    example:
      "Follow the same tower through the generator, this time with the wall and the ladder in separate layers.",
    grid: ["plan walls emit", ". fixtures pack"],
    narrow: ["plan walls", "fixtures emit", "pack ."],
    nodes: [
      built(
        "plan",
        "castle",
        "Castle plan",
        "Python",
        "I describe structures such as towers, the gatehouse and the moat using coordinates relative to the build origin.",
      ),
      built(
        "walls",
        "blocks",
        "Solid layer",
        "Block positions",
        "The generator builds the walls and floors on a grid. It can vary stone surfaces before emitting the commands.",
      ),
      built(
        "fixtures",
        "ladder",
        "Attachments",
        "Second layer",
        "I collect ladders and lanterns separately from the geometry that supports them.",
      ),
      built(
        "emit",
        "keyboard",
        "Command writer",
        "Ordered runs",
        "For each layer I merge neighboring identical blocks along a row into a fill operation. The solid layer comes first.",
      ),
      part(
        "pack",
        "folder",
        "Data pack",
        "Game function",
        "The generated function runs the placement commands relative to the starting position.",
      ),
    ],
    steps: [
      step(
        "Separate the pieces",
        "The tower plan produces two sets of coordinates. Stone goes into one layer and the ladder into another.",
        ["plan", "walls", "stone"],
        ["plan", "fixtures", "ladder"],
      ),
      step(
        "Write the supports first",
        "The writer groups runs of matching stone along each row. These commands build a solid wall.",
        ["walls", "emit", "blocks"],
      ),
      step(
        "Attach the ladder",
        "The writer appends the second layer once the support commands are in place.",
        ["fixtures", "emit", "parts"],
      ),
      step(
        "Save the build",
        "The data pack contains one ordered sequence the game can run at the chosen origin.",
        ["emit", "pack", "commands"],
      ),
    ],
  }),
  "ymau-delegate-training": defineBlueprint({
    question: "Can you watch 100 seconds of a 100-second lesson and still be 80% done?",
    intro:
      "A delegate watches the first minute, rewinds 20 seconds and watches another 40. The player has run for the length of the lesson. I needed to know how much of the lesson they’d actually seen.",
    source: {
      url: "https://github.com/dennisephraim/ymau-training-platform/blob/275ef857d32c8e928573f2c432985cdbe5422fbf/src/lib/services/progress.ts#L35-L75",
      label: "Read the interval merge",
    },
    summary:
      "This training platform served 335+ Yale Model African Union delegates. The player had to distinguish finishing a lesson from simply reaching the end of the video.",
    ownership:
      "I built the original video progress tracker, course analytics and QR-verifiable certificates. A teammate later updated how the platform tracks overall course completion.",
    caption:
      "This is an interval union. Count each stretch of time once, no matter how many times it was played. Watching seconds 80 through 95 would now meet the video threshold. Replaying the first minute again would add nothing.",
    trace: "Count a replay once",
    example:
      "Follow two stretches of the lesson, 0–60 and 40–80 seconds. Look for the 20 seconds they have in common.",
    grid: ["player merge coverage", ". course store"],
    narrow: ["player merge", "store coverage", "course ."],
    nodes: [
      part(
        "player",
        "reel",
        "Lesson player",
        "Video timeline",
        "Playback produces intervals of watched time. The current playhead alone cannot tell which stretches were skipped or repeated.",
      ),
      built(
        "merge",
        "intervals",
        "Merge ranges",
        "TypeScript",
        "The progress code sorts watched segments and joins any overlapping or adjacent ranges before adding their lengths.",
      ),
      built(
        "coverage",
        "gauge",
        "Coverage",
        "Unique seconds",
        "Dividing unique watched time by chapter duration yields the video percentage. Replaying an interval adds only newly covered time.",
      ),
      built(
        "store",
        "records",
        "Chapter state",
        "Firestore",
        "The progress service saves the intervals, percentage and completion state so a return visit can build on earlier viewing.",
      ),
      built(
        "course",
        "certificate",
        "Course progress",
        "Quiz + video",
        "Course progress includes both video chapters and quizzes. A certificate has a verification code that can be checked from its QR link.",
      ),
    ],
    steps: [
      step(
        "Collect the watched stretches",
        "The player reports 0–60 and 40–80. Adding their lengths directly would give 100 seconds.",
        ["player", "merge", "ranges"],
      ),
      step(
        "Remove the overlap",
        "Seconds 40–60 appeared twice. Joining the ranges gives one stretch from 0 to 80, or 80 unique seconds.",
        ["merge", "coverage", "80 s"],
      ),
      step(
        "Save partial progress",
        "Eighty of 100 seconds is 80%. The service saves the progress and leaves this chapter incomplete.",
        ["coverage", "store", "80%"],
      ),
      step(
        "Check the course requirements",
        "The video needs another 15 unique seconds to reach its threshold. Any required quizzes still count separately.",
        ["store", "course", "status"],
      ),
    ],
  }),
  "eesa-feast": defineBlueprint({
    question: "What does a $55 ticket mean without a date?",
    intro:
      "Imagine checking the conference site in mid-January. The early bird price was $55, but that window ended on January 1. A list of prices alone wouldn’t tell you whether you could still buy that ticket.",
    summary:
      "I built the website for EESA Feast 2026, a national student conference. Visitors could compare ticket options on a phone and continue to YaleConnect to register.",
    ownership:
      "I built the responsive event pages and pricing components and drew repeating SVG borders inspired by East African woven textiles.",
    caption:
      "The event file held both the date range and a note on the ticket. That made the page easy to build, but I had written the same date twice. A change I’d make now is to generate the note from the dates so the two can’t drift apart.",
    trace: "Compare ticket options",
    example: "Trace the early bird price and dates to the page a visitor saw before heading to YaleConnect.",
    grid: ["event prices .", ". page sign"],
    narrow: ["event prices", "sign page"],
    nodes: [
      built(
        "event",
        "calendar",
        "Event content",
        "TypeScript",
        "I keep the ticket tiers, registration windows and registration destination together in the event data.",
      ),
      built(
        "prices",
        "receipt",
        "Price table",
        "React",
        "A shared component renders each ticket tier from its name, price and explanatory note.",
      ),
      built(
        "page",
        "weave",
        "Event page",
        "Next.js + SVG",
        "The registration page puts the prices and dates together with a link to the external registration site.",
      ),
      part(
        "sign",
        "browser",
        "Registration",
        "YaleConnect",
        "The university platform handles sign-up after the visitor follows the link.",
      ),
    ],
    steps: [
      step(
        "Read the options",
        "The pricing component takes each tier from the event content and renders its name, price and note.",
        ["event", "prices", "tiers"],
      ),
      step(
        "Put dates beside prices",
        "The registration page pairs the table with the early and regular windows from the same source.",
        ["prices", "page", "prices"],
        ["event", "page", "dates"],
      ),
      step(
        "Continue to sign-up",
        "Once a visitor has compared the options, the link takes them to YaleConnect to register.",
        ["page", "sign", "link"],
      ),
    ],
  }),
};
