export default {
  oneLiner:
    "I built a parkour game where a clean chain of jumps and dashes raises your top speed. A ghost of your quickest run makes the few frames you lost on a landing visible.",
  scope: "Solo developer · Aug 2026 · Playable browser prototype",
  results: [
    {
      value: "6",
      label: "playable characters with different movement abilities",
    },
    {
      value: "3",
      label: "chapters, each ending in a boss fight",
    },
    {
      value: "20 Hz",
      label: "target sampling rate for the ghost replay",
    },
  ],
  sections: [
    {
      id: "challenge",
      nav: "Engineering note",
      title: "How do you race a ghost that never drifts?",
      body: [
        "I can finish a level, beat my time and still have no idea which jump made the difference. I wanted to see my best run beside me, especially at the awkward landing where I always lose speed.",
        "The obvious thing to save is a list of key presses. That asks the physics simulation to reproduce every collision on a second run. Phaser’s Arcade Physics can advance by different time intervals. A tiny change at the edge of a platform can turn a landing into a fall.",
        "I decided to record where the player actually went. The ghost can follow that path without getting a second chance to miss the jump.",
      ],
    },
    {
      id: "solution",
      nav: "Movement",
      title: "Make a near miss feel fair",
      body: [
        "In Ember Run, chaining jumps, dashes and slides fills a flow meter that raises the speed cap. That makes a missed input unusually expensive. It costs the jump and the momentum that took several moves to build.",
        "I added a short grace period after leaving a ledge and a buffer for a jump pressed just before landing. One catches an input that came slightly late. The other catches one that came slightly early. I can tune those windows separately from the height of the jump.",
      ],
    },
    {
      id: "architecture",
      nav: "Architecture",
      title: "One run, two versions of the player",
      body: [
        "The live character collides with the level. A recorder samples the result. On a later attempt the ghost reads the previous best run against the level clock, leaving the player’s physics alone.",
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
      nav: "Ghost replay",
      title: "The one place I don’t interpolate",
      body: [
        "I save a sample at most once every 50 milliseconds. A frame at 225 ms sits halfway between samples at 200 and 250 ms. I blend their positions and use the earlier animation and facing direction.",
        "There’s a catch. After a fall, the next sample might be back at a checkpoint. Drawing every point in between would send the ghost flying backward through the level.",
        "I add the absolute horizontal and vertical changes. If their sum exceeds 250 pixels, I hold the earlier pose until the new timestamp, then snap to the checkpoint. Scrub through 450 to 500 ms in this illustrated jump to see the exception.",
      ],
      interactive: "ghost",
    },
    {
      id: "status",
      nav: "Play the build",
      title: "A prototype you can race",
      body: [
        "The playable build has six characters, three chapters, enemies and checkpoints. Try the same level twice. On your second run, watch where the ghost pulls ahead. That gap is the feedback I wanted the game to give.",
      ],
    },
  ],
};
