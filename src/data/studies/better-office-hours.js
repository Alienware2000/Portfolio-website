export default {
  oneLiner:
    "I built the voice and whiteboard systems for a tutor that draws as it speaks. Interrupt it mid-sentence and the drawing stops, too.",
  scope:
    "I built the voice interaction, whiteboard and document workspace on a team project · Sep to Oct 2026",
  results: [
    {
      value: "1st place",
      label: "YaleAI × SpaceXAI Cursor Build Challenge",
    },
    {
      value: "2 days",
      label: "to the winning prototype",
    },
  ],
  sections: [
    {
      id: "challenge",
      nav: "Engineering note",
      title: "An AI tutor that draws as it talks",
      demoLink: "Try the sample lesson",
      body: [
        "In our calculus demo, the tutor asks a student to find the function inside sin(x²). If the whiteboard already says u = x², we’ve given away the answer.",
        "My team had two days to build Better Office Hours for a hackathon at Yale. I built the voice and whiteboard systems. The model could finish the entire diagram while the first sentence was still buffering.",
        "I tied each drawing to the moment its sentence starts playing. Now the student gets a chance to circle x² before the tutor labels it. If they interrupt, the board stops right where they have a question.",
      ],
    },
    {
      id: "solution",
      nav: "Timing a lesson",
      title: "Give the marker to the audio player",
      body: [
        "I break the response into short pieces of speech and collect the visual commands that belong to each piece. Audio for an upcoming sentence can be prepared in advance. Its drawing waits in a queue.",
        "When the browser fires the audio element’s playing event, I apply the matching commands to the SVG board. A slow connection stretches the pause before the next step. The drawing still arrives with the voice.",
        "We won first place at the YaleAI × SpaceXAI Cursor Build Challenge. Our prototype used ElevenLabs for transcription and speech. The demo here uses a scripted lesson with captions so you can step through the timing of each mark.",
      ],
      source: {
        label: "Read the playback queue",
        url: "https://github.com/Alienware2000/better-office-hours/blob/a81efdbda3bff8fd92700c21ba3bb2493a823191/app/(session)/voice/useVoiceLoop.ts#L501-L547",
      },
    },
    {
      id: "architecture",
      nav: "Architecture",
      title: "From a spoken question to the board",
      body: [
        "Our tutor splits an immediate acknowledgment from the teaching response. Both feed the playback queue. A single place controls when the student hears a line and sees the drawing that goes with it.",
      ],
      blueprint: {
        ownership:
          "I built the student’s voice loop, the queue that pairs speech with drawings and the whiteboard and PDF workspace. We designed the tutoring behavior together.",
        caption:
          "The two replies share a playback queue. An interruption can invalidate the rest of a turn in one place.",
        trace: "Follow a question",
        example:
          "A student asks about a problem on the whiteboard. Follow the spoken question to the moment the first line appears.",
        flow: [
          {
            via: ["speech"],
            title: "Catch the question",
            detail:
              "Voice detection finds the student’s turn and sends the recorded speech for transcription.",
          },
          {
            via: ["text"],
            title: "Pair the question with the page",
            detail: "The tutor receives the words along with the page and whiteboard the student can see.",
          },
          {
            via: ["reply", "context"],
            title: "Prepare two replies",
            detail: "One path prepares a short acknowledgment while the other works out the lesson.",
          },
          {
            via: ["voice"],
            title: "Queue the first voice clip",
            detail:
              "The acknowledgment enters the playback queue while the full explanation is still taking shape.",
          },
          {
            via: ["lesson"],
            title: "Pair each line with a drawing",
            detail: "The lesson adds short pieces of speech and the visual commands that belong to each one.",
          },
          {
            via: ["playback"],
            title: "Draw on the first syllable",
            detail:
              "When a clip starts playing, the workspace applies its drawing commands. An interruption cancels pending marks.",
          },
        ],
        grid: ["mic stt route", ". deep fast", "desk queue ."],
        narrow: ["mic stt", ". route", "deep fast", "queue desk"],
        nodes: [
          {
            id: "mic",
            sketch: "mic",
            label: "Voice input",
            tech: "Silero VAD",
            mine: true,
            detail:
              "I use on-device voice activity detection to find speech in the microphone stream and send the student’s turn for transcription.",
          },
          {
            id: "stt",
            sketch: "sound",
            label: "Transcription",
            tech: "ElevenLabs",
            detail: "The transcription service returns the spoken question as text.",
          },
          {
            id: "route",
            sketch: "server",
            label: "Tutor endpoint",
            tech: "Next.js",
            mine: true,
            detail:
              "I connect the voice loop to the current page and board state. The student can ask about the work in front of them.",
          },
          {
            id: "fast",
            sketch: "chat",
            label: "Quick reply",
            tech: "Acknowledgment",
            detail:
              "One model acknowledges the question while the teaching response is prepared. That first response has its own place in the queue.",
          },
          {
            id: "deep",
            sketch: "lesson",
            label: "Lesson planner",
            tech: "Teaching steps",
            detail:
              "The team’s reasoning path produces a short sequence of narrated actions such as writing an equation or pointing at a passage.",
          },
          {
            id: "queue",
            sketch: "queue",
            label: "Playback queue",
            tech: "Speech · visuals",
            mine: true,
            detail:
              "I pair each chunk of speech with pending visual commands. The playback callback checks that the turn is still current before it can draw.",
          },
          {
            id: "desk",
            sketch: "board",
            label: "Workspace",
            tech: "SVG · PDF.js",
            mine: true,
            detail:
              "I render the tutor’s marks and the student’s annotations separately. The next question can refer to the state the student actually saw.",
          },
        ],
        edges: [
          {
            from: "mic",
            to: "stt",
            label: "speech",
          },
          {
            from: "stt",
            to: "route",
            label: "text",
          },
          {
            from: "route",
            to: "fast",
            label: "reply",
          },
          {
            from: "route",
            to: "deep",
            label: "context",
          },
          {
            from: "fast",
            to: "queue",
            label: "voice",
          },
          {
            from: "deep",
            to: "queue",
            label: "lesson",
          },
          {
            from: "queue",
            to: "desk",
            label: "playback",
          },
        ],
      },
    },
    {
      id: "decisions",
      nav: "Interruption",
      title: "The sentence that arrives too late",
      body: [
        "Pausing the audio is only half an interruption. The next drawing may already be waiting, and the request for another sentence may be in flight. Either one could put an answer on the board after the student asked the tutor to stop.",
        "I give playback a turn number. An interruption advances it and cancels pending work. Before playing audio or touching the board, each callback checks whether its number is still current. A late response from the previous turn can finish harmlessly.",
        "I keep the work already on the page. The student can mark up that exact step, then ask a new question. A snapshot of the PDF includes those annotations, so a reference like “this line” has something concrete to point to.",
      ],
      source: {
        label: "Inspect the interruption checks",
        url: "https://github.com/Alienware2000/better-office-hours/blob/a81efdbda3bff8fd92700c21ba3bb2493a823191/app/(session)/voice/useVoiceLoop.ts#L196-L282",
      },
    },
    {
      id: "status",
      nav: "Prototype",
      title: "From a two-day build to a workspace",
      body: [
        "Our prototype won the YaleAI × SpaceXAI Cursor Build Challenge. I continued working on the board, including progressive strokes, playback controls and local math typesetting. The hosted system runs for demonstrations. The example here is available anytime.",
      ],
    },
  ],
};
