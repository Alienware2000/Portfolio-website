export default {
  oneLiner:
    "I built a parkour game where a clean chain of jumps and dashes raises your top speed. A ghost of your quickest run makes the few frames you lost on a landing visible.",
  scope: "Solo developer · Aug 2026 · Playable browser prototype",
  results: [
    {
      to: "status",
      value: "6",
      label: "playable characters with different movement abilities",
    },
    {
      to: "status",
      value: "3",
      label: "chapters, each ending in a boss fight",
    },
    {
      to: "decisions",
      value: "20 Hz",
      label: "target sampling rate for the ghost replay",
    },
  ],
  sections: [
    {
      id: "challenge",
      nav: "The missing half second",
      title: "Racing my best run in a parkour game",
      body: [
        "I finish the level half a second slower than my best time. Was it the jump off the first roof, the landing, or the dash I wasted trying to catch up?",
        "I built Ember Run, a browser game where chaining jumps, slides and dashes lets you run faster. Losing one jump can cost you speed for the next three. A stopwatch tells me I lost time. I wanted to see where.",
        "So I gave myself someone to race. A translucent copy of my fastest run, usually called a ghost, starts beside me every time I try the level again.",
      ],
      demoLink: "Watch the first level",
    },
    {
      id: "solution",
      nav: "Timing a jump",
      title: "How late is too late to jump?",
      body: [
        "Try running off a platform and hitting jump just as your feet leave it. If the game checks only whether you’re touching the ground, you can fall even when you’re sure you made the jump.",
        "I give the player 110 milliseconds of grace after leaving a ledge. Game developers call this coyote time. I also remember an early jump press for 140 milliseconds so the game can use it on landing. That’s input buffering.",
        "Both changes make a jump more forgiving without changing how high the character can jump. They also mean that replaying the keys requires getting the timing exactly right.",
      ],
    },
    {
      id: "architecture",
      nav: "Recording a run",
      after: [
        "My physics engine, Phaser, can take slightly different steps depending on how quickly frames arrive. Replaying the same keys could put the character a few pixels off. At the edge of a roof, that’s the difference between landing and falling.",
        "I record where the character ended up, which way they faced and which animation was playing. The ghost can follow those positions without running a second collision simulation.",
      ],
      title: "What should the ghost remember?",
      body: [
        "The live player and the ghost take different paths through the game. Follow one jump from the key press to the saved run.",
      ],
      blueprint: {
        ownership:
          "I wrote the movement, level logic, ghost playback and sound effects. Phaser handles collisions. The character sprites come from licensed art packs.",
        caption:
          "The recorder takes a sample after the physics step. The ghost can replay a position without trying to reproduce a collision.",
        trace: "Follow one jump",
        example:
          "Make a jump on your fastest run, then race it again. Watch which parts of the game the ghost actually needs.",
        flow: [
          {
            via: ["jump"],
            title: "Catch the key press",
            detail: "A short input buffer lets a jump pressed just before landing still count.",
          },
          {
            via: ["level", "motion"],
            title: "Resolve the landing",
            detail:
              "Phaser combines the character’s motion with the platforms in the level to find the landing position.",
          },
          {
            via: ["pose", "cues"],
            title: "Save the pose and play the sound",
            detail:
              "The recorder samples the player’s position and pose. Live game events trigger the sound effects separately.",
          },
          {
            via: ["best run"],
            title: "Race the saved jump",
            detail:
              "On the next attempt the ghost follows the best run’s recorded positions, skipping a second physics simulation.",
          },
        ],
        grid: ["input player data", "audio scene .", ". record ghost"],
        narrow: ["input player", "audio scene", "data record", ". ghost"],
        nodes: [
          {
            id: "input",
            sketch: "keyboard",
            label: "Keyboard",
            tech: "Buffered input",
            detail:
              "The controller remembers a recent jump press. If the character lands during that short window, the jump can still fire.",
          },
          {
            id: "player",
            sketch: "jump",
            label: "Movement",
            tech: "Flow meter",
            mine: true,
            detail:
              "My controller decides when the character can jump, dash or slide. Chaining those moves changes the speed limit.",
          },
          {
            id: "data",
            sketch: "platforms",
            label: "Levels and kits",
            tech: "Game data",
            mine: true,
            detail:
              "I keep level geometry and character abilities in data files. That gives me a way to change the feel of a move and replay the same course.",
          },
          {
            id: "scene",
            sketch: "scene",
            label: "Game scene",
            tech: "Phaser Arcade",
            mine: true,
            detail:
              "Phaser resolves collisions. I use the resulting position and animation for the character the player sees and for the next recorded sample.",
          },
          {
            id: "record",
            sketch: "reel",
            label: "Run recorder",
            tech: "50 ms intervals",
            mine: true,
            detail:
              "I capture elapsed time, rounded x and y, animation state and facing direction. A finished recording also carries the character and total time.",
          },
          {
            id: "ghost",
            sketch: "ghost",
            label: "Ghost player",
            tech: "Saved samples",
            mine: true,
            detail:
              "A cursor advances through the saved samples. The sprite blends between nearby positions and holds at a large discontinuity until the next timestamp.",
          },
          {
            id: "audio",
            sketch: "speaker",
            label: "Synthesized audio",
            tech: "Web Audio",
            mine: true,
            detail:
              "I trigger synthesized effects from live game events. The replay only needs to draw the ghost.",
          },
        ],
        edges: [
          {
            from: "input",
            to: "player",
            label: "jump",
          },
          {
            from: "data",
            to: "scene",
            label: "level",
          },
          {
            from: "player",
            to: "scene",
            label: "motion",
          },
          {
            from: "scene",
            to: "record",
            label: "pose",
          },
          {
            from: "record",
            to: "ghost",
            label: "best run",
          },
          {
            from: "scene",
            to: "audio",
            label: "cues",
          },
        ],
      },
    },
    {
      id: "decisions",
      nav: "Drawing between frames",
      title: "The jump the ghost should never make",
      body: [
        "I save a sample at most once every 50 milliseconds. The screen can draw several frames between two samples. At 225 milliseconds, for example, I put the ghost halfway between the positions I saved at 200 and 250. Filling in those missing positions is called interpolation.",
        "There’s a catch. If the character falls and reappears at a checkpoint, drawing the places in between makes it look like they flew backward across the gap. Drag the clock from 450 to 500 milliseconds to see the exception.",
      ],
      interactive: "ghost",
      after: [
        "I add the number of pixels moved horizontally and vertically, ignoring direction. If the total exceeds 250, I hold the last pose until the next sample, then jump straight to the new position.",
        "That cutoff is a shortcut. If I add a dash that can travel that far between samples, I’d want to record the return to a checkpoint as its own event. Then the ghost could tell a very fast move from a teleport.",
      ],
    },
    {
      id: "status",
      nav: "Racing the replay",
      title: "Finding the lost time",
      body: [
        "The prototype has six characters with different abilities and three chapters, each ending in a boss fight. Try the same level twice with the same character. If you’re level with the ghost at takeoff but behind after the landing, you know which part of the run to practice.",
      ],
    },
  ],
};
