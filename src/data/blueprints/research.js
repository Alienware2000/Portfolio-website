import { built, defineBlueprint, part, step } from "./define.js";

export default {
  ocura: defineBlueprint({
    question: "Who gets to finish their sentence?",
    intro:
      "You ask Ocura to find a blue bag. Then you ask what’s on the table. Halfway through the answer, the camera catches the bag. It might be out of view in a second. Should the assistant interrupt?",
    summary:
      "We built a voice assistant for people who are blind or have low vision. The prototype used a laptop camera and microphone so we could try interactions we wanted on smart glasses.",
    ownership:
      "I connected Gemini to the camera feed and streamed the answers into speech. On a follow-up branch I wrote the background object search and the rules for interruptions. A teammate wired the search into the app.",
    caption:
      "The search keeps running during a question. What changes is who has priority on the speaker. If Ocura is talking, the alert can cut in. If the person is talking, a chime plays and the spoken alert waits for a pause.",
    trace: "Follow an interruption",
    example:
      "The assistant is describing a table when the blue bag appears. Watch how the two tasks share one speaker.",
    grid: ["voice task search", "audio vision glasses"],
    narrow: ["voice audio", "task vision", "search glasses"],
    nodes: [
      part(
        "voice",
        "mic",
        "Question",
        "Voice input",
        "A spoken question can arrive while the assistant is still looking for something else.",
      ),
      built(
        "task",
        "switchboard",
        "Task control",
        "Python",
        "I give the two tasks a queue for search results. A detection can wait there until the program is ready to decide who speaks next.",
      ),
      built(
        "search",
        "inspect",
        "Object search",
        "Background task",
        "My search checks two frames per second by default. It looks for two detections in a row at medium or high confidence. A miss resets the count.",
      ),
      part(
        "glasses",
        "camera",
        "Camera",
        "Live frames",
        "One task needs the view when the question ends. The search needs a sequence of views as the camera moves.",
      ),
      built(
        "vision",
        "glasses",
        "Scene query",
        "Gemini",
        "I pair the spoken question with a single frame and send both to the vision model. The answer can start coming back while the search is still running.",
      ),
      built(
        "audio",
        "speaker",
        "Spoken reply",
        "Streaming speech",
        "I gave an object alert higher priority than a scene description. The assistant can offer to resume an answer it interrupted.",
      ),
    ],
    steps: [
      step(
        "Ask about the table",
        "The new question reaches the task controller. The search for the blue bag stays active.",
        ["voice", "task", "question"],
      ),
      step(
        "Look at the table",
        "The vision model receives the current frame and the question together.",
        ["glasses", "vision", "view"],
        ["task", "vision", "prompt"],
      ),
      step("Start speaking", "As the description comes back, the speech system starts reading it aloud.", [
        "vision",
        "audio",
        "reply",
      ]),
      step(
        "Keep looking for the bag",
        "The background search checks new frames while the answer plays. A single possible sighting isn’t enough.",
        ["glasses", "search", "frames"],
      ),
      step(
        "Report a match",
        "Two consecutive checks identify the bag. The search puts a message in a queue for task control.",
        ["search", "task", "found"],
      ),
      step(
        "Interrupt the assistant",
        "Ocura is speaking, so the bag alert takes priority over the table description. The assistant can offer to finish the description afterward.",
        ["task", "audio", "alert"],
      ),
    ],
  }),
  "press-archive": defineBlueprint({
    question: "How would you check a model’s reading of the news?",
    intro:
      "Imagine a headline praising a new policy and a story full of criticism from residents. Two readers could reasonably disagree about its tone. Whose answer should count when I grade the model?",
    summary:
      "I built a searchable archive of exported news articles. Researchers can trace a tone label back to the original story and compare the model’s judgment with human readings.",
    ownership:
      "I wrote the import and search pipeline, connected the article analyses to Claude and built the sampling and agreement views.",
    caption:
      "Two sets of labels can have identical totals and disagree on every article. If I mark article A positive and B negative and you do the reverse, our counts match perfectly. Pairing judgments by article exposes both disagreements.",
    trace: "Audit a tone label",
    example:
      "Follow one story from a file containing many articles to a side-by-side comparison of the human and model labels.",
    grid: ["export parse .", "human archive model", ". review ."],
    narrow: ["export parse", "human archive", "review model"],
    nodes: [
      part(
        "export",
        "newspaper",
        "News export",
        "Source files",
        "An export can contain several articles. Article boundaries and dates must be recovered before the stories can be searched.",
      ),
      built(
        "parse",
        "inspect",
        "Import preview",
        "Parsing",
        "I split each export into records and show file issues for review. Previewing is separate from committing the import.",
      ),
      built(
        "archive",
        "records",
        "Article library",
        "PostgreSQL",
        "The stored full text keeps a label connected to the article it describes. Search brings a reader back to that source.",
      ),
      built(
        "model",
        "neural",
        "Tone analysis",
        "Claude",
        "I run the tone question against each article and keep its answer associated with that record.",
      ),
      part(
        "human",
        "desk",
        "Human review",
        "Random sample",
        "A reader labels a sample using the coding instructions. A second reader’s labels can be compared as well.",
      ),
      built(
        "review",
        "chart",
        "Agreement",
        "Label pairs",
        "The comparison pairs readings of the same articles. It reports model-to-human agreement and agreement between human coders.",
      ),
    ],
    steps: [
      step(
        "Separate the stories",
        "The importer looks for article boundaries and extracts fields such as publication dates. The preview flags parsing issues.",
        ["export", "parse", "files"],
      ),
      step(
        "Keep the text with its record",
        "Committing the import makes the full articles searchable. Each analysis can point back to a specific record.",
        ["parse", "archive", "stories"],
      ),
      step(
        "Collect two readings",
        "Claude codes the articles. A researcher reads and labels a random sample from the same archive.",
        ["archive", "model", "article"],
        ["archive", "human", "sample"],
      ),
      step(
        "Compare like with like",
        "For the sampled articles, the review pairs each model label with the human one. Disagreements lead back to the story.",
        ["model", "review", "labels"],
        ["human", "review", "ratings"],
      ),
    ],
  }),
  northline: defineBlueprint({
    question: "Which numbers should move together?",
    intro:
      "Imagine two people entering the same fund, amount and number of years. One picks a risk preference of three out of ten, the other eight. Should they see different projections?",
    source: {
      url: "https://github.com/Goldman-Sachs-Emerging-Leaders-Group2/Goldman-Emerging-Leaders-Group2/blob/746adc851492c9188b7ac46f690af27cf0942cf6/src/main/java/com/goldmansachs/els/service/CalculationService.java#L28-L54",
      label: "Read the projection calculation",
    },
    summary:
      "Our Goldman Sachs Emerging Leaders team built a fund comparison dashboard. I worked on two questions people often conflate. What does the model project, and how does a fund compare with the risk level I picked?",
    ownership:
      "I wrote the Java and Spring Boot calculation API, implemented the fund risk comparison and rewrote the React dashboard.",
    caption:
      "Both people see the same projection. To check that the two calculations stay independent, change only the preference. If the projected value also changes, the software is letting a personal choice alter a market assumption.",
    trace: "Compare two funds",
    example:
      "Trace the inputs to the two columns in the dashboard. Look for where the risk preference enters the calculation.",
    grid: ["form input model", "risk view ."],
    narrow: ["form input", "risk model", "view ."],
    nodes: [
      built(
        "form",
        "form",
        "Scenario",
        "React",
        "The user supplies a fund selection, an amount, a time horizon and a risk preference on a ten-point scale.",
      ),
      built(
        "input",
        "server",
        "Fund request",
        "Spring Boot",
        "The API receives scenario inputs. The application separately compares a preference with the selected fund’s risk rating.",
      ),
      built(
        "model",
        "chart",
        "Projection",
        "Java · CAPM",
        "I used the fund’s beta and market assumptions in the capital asset pricing model. The service applies the resulting rate over the chosen horizon.",
      ),
      built(
        "risk",
        "gauge",
        "Risk check",
        "Rating scale",
        "My comparison handles a fund on either side of the chosen risk level. The preference is independent of the projected return.",
      ),
      built(
        "view",
        "spreadsheet",
        "Comparison",
        "React table",
        "I rebuilt the dashboard table so people can compare modeled values alongside how the fund ratings relate to their choices.",
      ),
    ],
    steps: [
      step(
        "Set a common scenario",
        "The user selects funds and supplies the same starting amount and time horizon for each.",
        ["form", "input", "inputs"],
      ),
      step(
        "Calculate two different things",
        "The service models growth from the fund’s sensitivity to the market. The risk check compares ratings against a user preference.",
        ["input", "model", "fund"],
        ["form", "risk", "rating"],
      ),
      step(
        "Show both answers",
        "The table keeps a projected value and a risk comparison side by side. One can change while the other stays the same.",
        ["model", "view", "estimate"],
        ["risk", "view", "match"],
      ),
    ],
  }),
  "seto-lab": defineBlueprint({
    question: "How do you tap a pin on a spinning globe?",
    intro:
      "Hold a globe up to a light. Two pins on opposite sides could cast a shadow in exactly the same spot. A tap on a flat screen has the same ambiguity.",
    summary:
      "I explored nine directions for a Yale research lab’s website. One idea let readers rotate a globe to find field sites. Another let them compare satellite images of a place across years.",
    ownership:
      "I prototyped the globe, the site selection gestures and the image comparisons. The research and imagery were the source material for the designs.",
    caption:
      "The trick is to include the globe itself in the hit test. Imagine a line from your eye through the tap. If that line meets Earth before a pin, the pin is hidden. That test is called raycasting.",
    trace: "Pick a field site",
    example:
      "Spin the map, lift your finger, then tap a field site. Only the tap should open a pin, and only if you can see it.",
    grid: ["sites globe touch", ". focus hit"],
    narrow: ["sites globe", "hit touch", "focus ."],
    nodes: [
      part(
        "sites",
        "pin",
        "Field sites",
        "Coordinates",
        "Each site has a latitude and longitude. Both the marker and the selected orientation use that same location.",
      ),
      built(
        "globe",
        "globe",
        "Earth model",
        "Three.js",
        "I convert latitude and longitude to a position on a sphere and place the marker just above its surface.",
      ),
      built(
        "touch",
        "switchboard",
        "Gesture",
        "Pointer motion",
        "A drag changes the orientation of the globe. Releasing after a drag does not select a site.",
      ),
      built(
        "hit",
        "inspect",
        "Hit test",
        "Raycasting",
        "I cast a ray through the tap and take the closest intersection among Earth and the pins. A marker behind Earth cannot win.",
      ),
      built(
        "focus",
        "globe",
        "Site focus",
        "Rotation",
        "The selected point gives the globe a target rotation. Automatic spin pauses so the reader can inspect the place.",
      ),
    ],
    steps: [
      step(
        "Put a place on a sphere",
        "The globe converts a pair of geographic coordinates into a point just above the Earth’s surface.",
        ["sites", "globe", "lat / lon"],
      ),
      step(
        "Turn the globe",
        "Dragging rotates the view. Ending that drag should leave the globe in place instead of opening whatever is under the pointer.",
        ["globe", "touch", "view"],
      ),
      step(
        "Look through the tap",
        "For a tap, a ray checks the Earth and its pins. The first surface it meets determines what the reader actually touched.",
        ["touch", "hit", "tap"],
      ),
      step(
        "Hold on the selected site",
        "When a visible pin wins, the globe rotates to the location and pauses its automatic spin.",
        ["hit", "focus", "site"],
      ),
    ],
  }),
  "roll-call": defineBlueprint({
    question: "Can a transcript be 98% right and miss a speaker entirely?",
    intro:
      "Imagine a minute of conversation. One person speaks for 59 seconds. Someone else cuts in for one second to say “I disagree.” The transcript gets every word right and gives the whole minute to the first person.",
    summary:
      "I built a local test bench for four speech services. I wanted to know when a transcript got the words right but credited them to the wrong person.",
    ownership:
      "I built the audio preparation, provider adapters, waveform labeling tool and scoring code. The speech models came from the four services.",
    caption:
      "The service gets 59 out of 60 seconds right overall and zero out of one for the second speaker. Scoring each person separately makes that failure visible. The task of deciding who spoke when is called speaker diarization.",
    trace: "Score an interruption",
    example:
      "Follow the one-second interruption through two checks. Who got credit for the time, and who got credit for the words?",
    grid: ["audio runs labels", ". score words"],
    narrow: ["audio runs", "score labels", ". words"],
    nodes: [
      built(
        "audio",
        "sound",
        "Shared audio",
        "FFmpeg",
        "I prepare one recording for comparison so the services are being asked about the same conversation.",
      ),
      built(
        "runs",
        "switchboard",
        "API adapters",
        "Four services",
        "I translate provider results into timed speaker segments. Word-level scoring depends on the provider returning usable text.",
      ),
      built(
        "labels",
        "wave",
        "Reference",
        "Waveform UI",
        "I select an interval and check who spoke when. The reference can exclude ambiguous time from the speaker score.",
      ),
      built(
        "score",
        "gauge",
        "Speaker error",
        "Diarization",
        "I compare speaker assignments over the labeled time after matching arbitrary provider names to the reference speakers.",
      ),
      built(
        "words",
        "highlight",
        "Word error",
        "meeteval",
        "Where text is available, the tool compares speaker-attributed words. It normalizes case and punctuation before counting edits.",
      ),
    ],
    steps: [
      step(
        "Give each service the same clip",
        "The adapters run on the shared recording and bring the answers back onto a common timeline.",
        ["audio", "runs", "clip"],
      ),
      step(
        "Label a short window",
        "I select the interruption in the waveform and check the reference speaker boundaries for that stretch.",
        ["runs", "labels", "timeline"],
      ),
      step(
        "Measure lost speaker time",
        "The scorer compares the provider’s segments to the reference. The interruption counts against the speaker score even if the text sounds perfect.",
        ["labels", "score", "segments"],
      ),
      step(
        "Compare the words by speaker",
        "Where a transcript is available, a second score checks the words attributed to each person. Correct words can still land with the wrong speaker.",
        ["labels", "words", "text"],
      ),
    ],
  }),
};
