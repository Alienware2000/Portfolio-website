export default {
  oneLiner:
    "I built the voice and whiteboard systems for a tutor that draws as it speaks. Interrupt it mid-sentence and the drawing stops, too.",
  scope:
    "I built the voice interaction, whiteboard and document workspace on a team project · Sep to Oct 2026",
  results: [
    {
      to: "status",
      value: "1st place",
      label: "YaleAI × SpaceXAI Cursor Build Challenge",
    },
    {
      to: "challenge",
      value: "2 days",
      label: "to the winning prototype",
    },
  ],
  sections: [
    {
      id: "challenge",
      nav: "The lesson",
      title: "How I synced an AI tutor’s voice and pen",
      demoLink: "Step through the calculus lesson",
      body: [
        "Think of the last time a teacher asked a question at the board. Now imagine they wrote the answer while they were still asking it.",
        "At a Yale hackathon, my team had two days to build a tutor you could talk to while working through a problem. I built the voice and whiteboard systems. In our first version the tutor could finish a diagram before you heard the first sentence.",
        "Take the problem in the demo. The tutor asks which part of sin(x²) sits inside the parentheses. You don’t need calculus to see the problem with circling x² before the student gets a chance to answer.",
      ],
    },
    {
      id: "solution",
      nav: "Timing the pen",
      title: "Which clock should the pen follow?",
      body: [
        "The tutor writes a reply, a speech service turns the words into sound, and the browser plays it. Each can finish its part at a different time. A fixed delay might work over my Wi-Fi and give away the answer on yours.",
        "I divided the reply into short clips and paired each one with the marks it should put on the board. The browser can prepare a clip early. The pen waits for an event called “playing,” which the browser sends when playback actually starts.",
      ],
      source: {
        label: "Read the playback queue",
        url: "https://github.com/Alienware2000/better-office-hours/blob/a81efdbda3bff8fd92700c21ba3bb2493a823191/app/(session)/voice/useVoiceLoop.ts#L501-L547",
      },
    },
    {
      id: "architecture",
      nav: "Following a question",
      after: [
        "Think of the queue as a playlist where each track carries its own piece of the drawing. The quick acknowledgment can play first, and the explanation waits its turn.",
        "For the longer answer, the tutor also needs a picture of the student’s work. If you’ve written on a PDF, your marks are part of that picture.",
      ],
      title: "Two replies, one place to wait",
      body: [
        "The tutor can acknowledge a question while it’s still working out the answer. Follow both replies to the playback queue.",
      ],
      blueprint: {
        ownership:
          "I built voice input and playback, the queue that pairs speech with drawings, and the whiteboard and PDF workspace. My teammate worked on sign-in and retrieving course materials. We designed the tutoring behavior together.",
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
      nav: "Interruptions",
      after: [
        "That number solves a problem you also see in search boxes. A slow reply to an earlier query can arrive last. Checking which request it belongs to keeps it from replacing the answer you actually wanted.",
      ],
      exercise: {
        question: "What should the pen do?",
        columns: ["Sample lesson", "Audio", "Board"],
        scenarios: [
          {
            label: "Clip is ready",
            rows: [
              ["Question", "Playing", "Problem"],
              ["Hint", "Ready", "Waiting"],
            ],
            answer: "Hold the pen.",
            reason: "The browser has downloaded the hint. The student is still listening to the question.",
          },
          {
            label: "Hint starts",
            rows: [
              ["Question", "Finished", "Problem"],
              ["Hint", "Playing", "Circle x²"],
            ],
            answer: "Draw the circle.",
            reason: "The browser reports that the hint has started playing. Its drawing can appear now.",
          },
          {
            label: "Student interrupts",
            rows: [
              ["Question", "Finished", "Problem"],
              ["Old hint", "Arrives late", "Discard"],
            ],
            answer: "Keep the board as it is.",
            reason:
              "The student interrupted before the hint started. The late clip belongs to the previous turn, so neither the voice nor the pen should start.",
          },
        ],
      },
      title: "What happens if you cut the tutor off?",
      body: [
        "Pausing the speaker only stops what’s playing. A clip that’s still being prepared could arrive a second later and start talking over you.",
        "I give each exchange a number. Say you interrupt turn 7. I cancel the work I can and move the conversation to turn 8. Any clip that still arrives with a 7 on it has lost permission to play or draw. Try interrupting before the hint starts.",
      ],
      source: {
        label: "Inspect the interruption checks",
        url: "https://github.com/Alienware2000/better-office-hours/blob/a81efdbda3bff8fd92700c21ba3bb2493a823191/app/(session)/voice/useVoiceLoop.ts#L196-L282",
      },
    },
    {
      id: "status",
      nav: "The prototype",
      title: "What you can try",
      body: [
        "We won first place at the YaleAI × SpaceXAI Cursor Build Challenge. After the event I kept working on how the strokes appear, how students control playback and how the board displays math.",
        "The sample lesson below is scripted and uses captions in place of live audio. Step through it and watch who draws the first circle. This time the student gets there first.",
      ],
    },
  ],
};
