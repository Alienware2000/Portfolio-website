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
      nav: "A lesson",
      title: "How I synced an AI tutor’s voice and pen",
      demoLink: "Step through the calculus lesson",
      body: [
        "When a tutor asks you to find the inside function in sin(x²), you need a moment to think. If the board already says u = x², the tutor has answered its own question.",
        "We had two days to build a voice tutor for a Yale hackathon. I was responsible for what the student heard and saw. In our first version the model could finish a diagram before the browser had played the first sentence.",
      ],
    },
    {
      id: "solution",
      nav: "The timing rule",
      title: "Let the student pick up the marker",
      body: [
        "By the time the model writes “Let’s set u equal to x²,” the student might still be hearing the question. I needed to know when those words reached the student.",
        "I split the explanation into short audio clips and queued each drawing with the words it belongs to. The browser can prepare the next clip while the student listens. When the clip actually starts, the browser fires a playing event. That’s when I send its strokes to the board.",
      ],
      source: {
        label: "Read the playback queue",
        url: "https://github.com/Alienware2000/better-office-hours/blob/a81efdbda3bff8fd92700c21ba3bb2493a823191/app/(session)/voice/useVoiceLoop.ts#L501-L547",
      },
    },
    {
      id: "architecture",
      nav: "The voice loop",
      title: "What happens between a question and a stroke",
      body: [
        "A short acknowledgment can play while the tutor works out the lesson. Both it and the full answer go through one queue. Watch where the paths meet. That’s where the board can wait for the voice.",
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
      nav: "Interrupting",
      title: "What if I interrupt halfway through?",
      body: [
        "Stopping the speaker leaves a drawing waiting in the queue. Another clip might still be on its way. Either could interrupt the student right back.",
        "I numbered each turn. Say I interrupt turn 7. The app moves to turn 8 and cancels pending work. If a late clip from turn 7 arrives anyway, it checks its number before it can play or draw.",
        "The work already on the board stays there. Now I can circle x² and ask about this exact step. When I’m working on a PDF, the tutor gets a snapshot that includes my annotations.",
      ],
      source: {
        label: "Inspect the interruption checks",
        url: "https://github.com/Alienware2000/better-office-hours/blob/a81efdbda3bff8fd92700c21ba3bb2493a823191/app/(session)/voice/useVoiceLoop.ts#L196-L282",
      },
    },
    {
      id: "status",
      nav: "The prototype",
      title: "Try it with the sound off",
      body: [
        "We won first place at the YaleAI × SpaceXAI Cursor Build Challenge. I kept working on progressive strokes, playback controls and math typesetting after the event.",
        "The sample lesson uses captions and a script. Step through it and watch who marks x² first. The student gets a turn before the tutor names the function.",
      ],
    },
  ],
};
