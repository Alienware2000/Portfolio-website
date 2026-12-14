import { built, defineBlueprint, part, step } from "./define.js";

export default {
  komet: defineBlueprint({
    summary:
      "A Yale dating app already had a photo editor for the web. The mobile versions needed a way to get a picture from the phone into that same editor.",
    ownership:
      "I connected the native photo library to the existing crop tool with Capacitor. I tested the handoff in the iOS Simulator and Android emulator.",
    caption:
      "The bridge ends at the file input. That kept cropping in one place and left the original browser picker available on the web.",
    trace: "Follow a profile photo",
    example:
      "A student picks a photo from their camera roll. The phone returns a location, but the crop tool expects a file.",
    grid: ["library bridge .", ". input editor"],
    narrow: ["library bridge", "editor input"],
    nodes: [
      part(
        "library",
        "gallery",
        "Phone library",
        "iOS / Android",
        "The system picker gives the app access to the chosen photo. Cancelling closes it without changing the current selection.",
      ),
      built(
        "bridge",
        "camera",
        "Native bridge",
        "Capacitor",
        "I request a photo URI, read its web path as a blob and wrap those bytes in a browser File with the image type.",
      ),
      built(
        "input",
        "folder",
        "File input",
        "DataTransfer",
        "I put the File in a new file list, assign that list to the input and dispatch a change event that bubbles up.",
      ),
      part(
        "editor",
        "crop",
        "Crop editor",
        "Web UI",
        "The existing handler opens the selected image. It gets the same input whether the person started on the web or in the app.",
      ),
    ],
    steps: [
      step(
        "Open the phone’s picker",
        "On a native device, Capacitor opens the photo library and returns a path the web view can read.",
        ["library", "bridge", "path"],
      ),
      step(
        "Turn a path into a file",
        "I read the bytes and create a File so the browser input can accept the photo.",
        ["bridge", "input", "file"],
      ),
      step(
        "Reuse the editor",
        "A change event wakes up the original handler. The student can crop the picture with the same controls as on the web.",
        ["input", "editor", "change"],
      ),
    ],
  }),
  "plan-it": defineBlueprint({
    summary:
      "Plan-It turns a group’s votes into a trip schedule. A stop can win the most votes and still miss the itinerary if the group can’t get there before it closes.",
    ownership:
      "I built the trip planner for Yale ENAS 3110, including voting, the scheduling rules and the map and calendar for editing the draft.",
    caption:
      "The scheduler estimates travel from distance. It checks possible orders within a day and tries swaps between days. That gives the group an editable starting point with reasons for any omissions.",
    trace: "Plan a day out",
    example: "Friends like a museum and a café. The museum closes early. Which stop should come first?",
    grid: ["votes rank days", "bank hours route"],
    narrow: ["votes rank", "route days", "hours bank"],
    nodes: [
      part(
        "votes",
        "pin",
        "Trip ideas",
        "Group votes",
        "Friends suggest places and like the ones they want to visit. Each card has details such as its location and opening hours.",
      ),
      built(
        "rank",
        "checklist",
        "Rank ideas",
        "Likes",
        "The planner considers the best-liked cards first. It keeps cards with no votes in reserve.",
      ),
      built(
        "days",
        "calendar",
        "Choose a day",
        "Distance + load",
        "I favor days with nearby stops and room to spare so that grouping by distance alone doesn’t crowd the first day.",
      ),
      built(
        "route",
        "route",
        "Stop order",
        "Travel time",
        "For a candidate day the planner tries orders of the stops and compares the travel time of feasible routes.",
      ),
      built(
        "hours",
        "gauge",
        "Time checks",
        "Hours + meals",
        "A route has to fit the day, opening times and meal windows. An early closing time can rule out an otherwise short route.",
      ),
      built(
        "bank",
        "planner",
        "Trip board",
        "Map + calendar",
        "The organizer can edit the plan and see why an activity stayed in reserve, including when no day had room for it.",
      ),
    ],
    steps: [
      step(
        "Count the votes",
        "The museum gets more likes, so the planner tries to schedule it first. The route can still put another stop first.",
        ["votes", "rank", "likes"],
      ),
      step(
        "Group nearby stops",
        "The planner looks for days with other stops nearby, giving emptier days a chance too.",
        ["rank", "days", "rank"],
      ),
      step(
        "Try both orders",
        "The café and museum are close enough to try together. The planner estimates travel for each order.",
        ["days", "route", "stops"],
      ),
      step(
        "Check the closing time",
        "If lunch first would put the group at the museum after closing, that order drops out.",
        ["route", "hours", "arrival"],
      ),
      step(
        "Keep a draft the group can edit",
        "The organizer sees the feasible route on the map and calendar. A stop that fits no day stays in reserve with a reason.",
        ["hours", "bank", "plan"],
      ),
    ],
  }),
  classmate: defineBlueprint({
    summary:
      "Classmate combines course deadlines and calendar events in one weekly view. A student can see a clash before accepting a new study plan.",
    ownership:
      "On our Yale software engineering team, I wrote the Canvas calendar importer and built the weekly schedule and conflict markers. The planning assistant was a team feature.",
    caption:
      "Imports are read-only at the source. The assistant proposes changes for review, and accepting a change updates Classmate without writing back to Canvas or Google Calendar.",
    trace: "Follow a rescheduled class",
    example:
      "An instructor moves a class into a slot that already has an event. Follow the next import into the weekly view.",
    grid: ["canvas import store", ". week calendar"],
    narrow: ["canvas import", "calendar store", "week ."],
    nodes: [
      part(
        "canvas",
        "calendar",
        "Canvas feed",
        "iCalendar",
        "The feed carries course events and assignment deadlines. An entry has an identifier as well as a date and time.",
      ),
      built(
        "import",
        "inspect",
        "Feed parser",
        "TypeScript",
        "I turn calendar entries into courses, assignments and events. Their source identifiers travel with the imported times.",
      ),
      built(
        "store",
        "records",
        "Import records",
        "PostgreSQL",
        "The importer looks up records by student and external ID. It updates a matching record when the source changes.",
      ),
      part(
        "calendar",
        "planner",
        "Other events",
        "Calendar data",
        "Other entries on the student’s schedule provide the second time range for an overlap check.",
      ),
      built(
        "week",
        "week",
        "Weekly view",
        "React",
        "I built the week grid and its conflict markers so a student can see the affected time slots together.",
      ),
    ],
    steps: [
      step(
        "Read the new start time",
        "The feed still identifies the same class. The importer reads its revised times and keeps the original identifier.",
        ["canvas", "import", "event"],
      ),
      step(
        "Avoid a second copy",
        "The student and source ID match an existing row. The importer updates that row in place.",
        ["import", "store", "update"],
      ),
      step(
        "Spot the overlap",
        "The weekly view brings the updated class and the student’s other events together. The conflicting slot gets a marker.",
        ["store", "week", "class"],
        ["calendar", "week", "events"],
      ),
    ],
  }),
  "adventure-worlds": defineBlueprint({
    summary:
      "In this family storytelling app, a child’s toys become characters in a narrated adventure. I worked on helping readers keep their place as the story plays.",
    ownership:
      "I synced the text highlights to the narration. I also built the box customization and order review flow and tested both checkout paths in Stripe’s sandbox.",
    caption:
      "If the story changes and the recording still has the old timing, the reader falls back to plain text. A family can also turn off the highlights and read at their own pace.",
    trace: "Follow a line of narration",
    example:
      "Imagine the narrator is about to say “over the hill.” How can the next phrase light up just before the voice gets there?",
    grid: ["text match audio", ". reader sync"],
    narrow: ["text match", "audio sync", ". reader"],
    nodes: [
      part(
        "text",
        "book",
        "Story text",
        "Transcript",
        "The visible passage is part of a longer transcript. The same words need to appear in the same order in the recording.",
      ),
      built(
        "match",
        "inspect",
        "Cue check",
        "Word times",
        "I compare a fingerprint of the transcript with the one on the timing data. If they match, I count the words before the passage to locate its first cue.",
      ),
      part(
        "audio",
        "sound",
        "Narration",
        "Audio player",
        "The player’s clock follows the recording, so pausing the audio also pauses the highlights.",
      ),
      built(
        "sync",
        "gauge",
        "Text sync",
        "Playback time",
        "I use the current playback time to find the spoken word. For the highlight I look ahead 260 milliseconds to the next phrase.",
      ),
      built(
        "reader",
        "highlight",
        "Read along",
        "Text highlight",
        "I group the words into phrases and scroll the reading window a whole line at a time, so the reader never has to follow half a line of text.",
      ),
    ],
    steps: [
      step(
        "Match the story to the recording",
        "The reader checks that the word timings belong to this version of the story and locates the passage in the transcript.",
        ["text", "match", "text"],
      ),
      step(
        "Look a little ahead",
        "Suppose “over” starts at 10 seconds. At 9.74 seconds the next phrase enters the 260 millisecond window.",
        ["match", "sync", "cues"],
        ["audio", "sync", "time"],
      ),
      step(
        "Keep the reader’s place",
        "The words “over the hill” light up together. As the voice moves down the page, the reader scrolls by whole lines.",
        ["sync", "reader", "phrase"],
      ),
    ],
  }),
  mine: defineBlueprint({
    summary:
      "Mine searches two synthetic patient charts. Every finding has to point back to a passage a reader can open and check.",
    ownership:
      "I built the retrieval prototype and the server-side quote check, including a correction loop for quotations the server couldn’t find.",
    caption:
      "A matching quotation establishes where the words came from. It can’t establish that the model interpreted them correctly. I tested this prototype on synthetic records only.",
    trace: "Check a quotation",
    example:
      "The agent found the right document but paraphrased a line. What happens before the reader gets a citation?",
    grid: ["documents agent .", ". verify source"],
    narrow: ["documents agent", "source verify"],
    nodes: [
      built(
        "documents",
        "folder",
        "Chart search",
        "Synthetic data",
        "My search tool ranks matching lines within the selected chart and returns a document ID with each result.",
      ),
      part(
        "agent",
        "robot",
        "Agent",
        "Claude",
        "The agent can read a source document and submit a finding with a document ID and a proposed quote.",
      ),
      built(
        "verify",
        "inspect",
        "Quote check",
        "TypeScript",
        "I normalize spacing and punctuation while keeping a map back to the original characters. A missing match goes back to the agent.",
      ),
      built(
        "source",
        "highlight",
        "Source span",
        "Text offsets",
        "Once the server finds a match, it maps the start and end back into the untouched document so the UI can highlight the exact passage.",
      ),
    ],
    steps: [
      step(
        "Find a candidate line",
        "The agent searches one synthetic chart and reads the document behind a result.",
        ["documents", "agent", "matches"],
      ),
      step(
        "Look for the quoted words",
        "The server checks the submitted quote against the cited document. A paraphrase can sound right and still miss.",
        ["agent", "verify", "quote"],
      ),
      step(
        "Send the mismatch back",
        "If the words are missing, the agent gets an error and can try again with text copied from the document.",
        ["verify", "agent", "retry"],
      ),
      step(
        "Open the source",
        "On a match, the server returns positions in the original document. The reader can inspect the highlighted line in context.",
        ["verify", "source", "offsets"],
      ),
    ],
  }),
};
