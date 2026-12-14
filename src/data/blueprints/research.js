import { built, defineBlueprint, part, step } from "./define.js";

export default {
  ocura: defineBlueprint({
    summary:
      "Ocura was our hackathon prototype for people who are blind or have low vision. A person could ask the smart glasses a question without losing an object search already in progress.",
    ownership:
      "I connected Gemini to the camera feed, streamed the spoken responses and built the background search that pauses and resumes around a question.",
    caption:
      "The demo showed that a search could survive an interruption. Whether it would reliably find objects in everyday settings is still an open question.",
    trace: "Interrupt a search",
    example:
      "Imagine asking the glasses to look for a blue bag, then asking what’s on the table before the bag comes into view.",
    grid: ["voice task search", "audio vision glasses"],
    narrow: ["voice glasses", "task vision", "search audio"],
    nodes: [
      part(
        "voice",
        "mic",
        "Question",
        "Voice input",
        "A spoken question can arrive while the glasses are still looking for something else.",
      ),
      built(
        "task",
        "switchboard",
        "Task control",
        "Python",
        "I keep the search target around when the foreground question takes over, so a person needn’t repeat it.",
      ),
      built(
        "search",
        "inspect",
        "Object search",
        "Background task",
        "The search can yield to a question and then look for the same object in new views of the scene.",
      ),
      part(
        "glasses",
        "glasses",
        "Glasses",
        "Camera feed",
        "The camera supplies a changing view as the wearer turns toward different parts of the room.",
      ),
      built(
        "vision",
        "camera",
        "Scene query",
        "Gemini",
        "I paired the question with the camera view for the vision model. The model supplies a description for the speech pipeline.",
      ),
      built(
        "audio",
        "speaker",
        "Spoken reply",
        "Streaming TTS",
        "I streamed the response into speech so the wearer could hear the answer while using the glasses.",
      ),
    ],
    steps: [
      step(
        "Keep the new question separate",
        "The request about the table arrives while the search for a bag is active.",
        ["voice", "task", "question"],
      ),
      step(
        "Hold the search",
        "The background task pauses with its target intact. The new question gets the next turn.",
        ["task", "search", "pause"],
      ),
      step(
        "Look at the table",
        "The vision model receives the current view and the question together.",
        ["glasses", "vision", "frame"],
        ["task", "vision", "prompt"],
      ),
      step(
        "Speak the answer",
        "The response goes to the streaming speech system so the person can hear the description.",
        ["vision", "audio", "reply"],
      ),
      step(
        "Return to the bag",
        "When the reply ends, task control resumes the saved search. The person can keep looking for the bag without repeating the request.",
        ["audio", "task", "done"],
      ),
    ],
  }),
  "press-archive": defineBlueprint({
    summary:
      "I built a searchable archive of exported news articles. Researchers can trace a tone label back to the original story and compare the model’s judgment with human readings.",
    ownership:
      "I wrote the import and search pipeline, connected the article analyses to Claude and built the sampling and agreement views.",
    caption:
      "A high agreement score on one sample doesn’t settle a subjective label. Comparing people with each other helps separate an ambiguous definition from a model error.",
    trace: "Audit a tone label",
    example:
      "An article comes in as part of a larger export. Does the model assign the same tone as a person reading the full story?",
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
    source: {
      url: "https://github.com/Goldman-Sachs-Emerging-Leaders-Group2/Goldman-Emerging-Leaders-Group2/blob/746adc851492c9188b7ac46f690af27cf0942cf6/src/main/java/com/goldmansachs/els/service/CalculationService.java#L28-L54",
      label: "Read the projection calculation",
    },
    summary:
      "Our Goldman Sachs Emerging Leaders team built a fund comparison dashboard. I worked on two questions people often conflate. What does the model project, and how does a fund compare with the risk level I picked?",
    ownership:
      "I wrote the Java and Spring Boot calculation API, implemented the fund risk comparison and rewrote the React dashboard.",
    caption:
      "The projection is a scenario under the model’s assumptions. The risk comparison is a separate check. Changing a preference should never change a calculated return.",
    trace: "Compare two funds",
    example:
      "Hold an initial amount and time horizon fixed. Change the selected fund and follow the two calculations back to the dashboard.",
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
    summary:
      "I explored nine directions for a Yale research lab’s website. One idea let readers rotate a globe to find field sites. Another let them compare satellite images of a place across years.",
    ownership:
      "I prototyped the globe, the site selection gestures and the image comparisons. The research and imagery were the source material for the designs.",
    caption:
      "One prototype detail I like is that the globe itself participates in hit testing. It blocks clicks on pins on the far side of the Earth. These were design studies for the lab.",
    trace: "Pick a field site",
    example:
      "A reader drags the Earth around and taps a field site. How does the prototype tell a tap from the end of a spin?",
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
    summary:
      "I built a local test bench for four speech services. I wanted to know when a transcript got the words right but credited them to the wrong person.",
    ownership:
      "I built the audio preparation, provider adapters, waveform labeling tool and scoring code. The speech models came from the four services.",
    caption:
      "A speaker who talks for most of a clip can dominate a time-weighted score. I also report results by speaker so a short interjection doesn’t disappear into the average.",
    trace: "Score an interruption",
    example:
      "One person cuts in for just a moment. A service gets every word but assigns the interruption to the first speaker.",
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
