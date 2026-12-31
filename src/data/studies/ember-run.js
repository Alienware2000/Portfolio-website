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
      nav: "The run",
      title: "Racing my best run in a parkour game",
      body: [
        "I can knock half a second off a run and have no idea which jump made the difference. In Ember Run, the parkour game I built in Phaser, I wanted to race a ghost of my best attempt and see exactly where it pulled ahead.",
        "That meant solving two movement problems. My character had to be forgiving enough to control at speed. The ghost had to land in exactly the same spot every time.",
      ],
      demoLink: "Watch the first level",
    },
    {
      id: "solution",
      nav: "Movement",
      title: "A jump pressed a little too early",
      body: [
        "Every linked jump, slide and dash raises the speed cap. Missing a jump costs the momentum it took several moves to build.",
        "I gave the player a short window to jump after leaving a ledge. I also save a jump pressed just before landing and fire it on contact. I can tune an early input and a late one separately without changing the height of the jump.",
      ],
    },
    {
      id: "architecture",
      nav: "Recording",
      title: "What should the ghost remember?",
      body: [
        "I could record the keys I pressed and feed them through the physics engine again. But a small difference in frame timing can turn a landing on the edge of a platform into a fall.",
        "I saved the outcome of each move instead. The live player collides with the world. The ghost just needs to be at the right position when the clock reaches that moment.",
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
      nav: "Replay",
      title: "The jump the ghost should never make",
      body: [
        "I record at most one sample every 50 milliseconds. At 225 ms, halfway between samples at 200 and 250 ms, I draw the ghost halfway between the two positions.",
        "Now imagine a fall followed by a respawn. Fill in all the positions between those two frames and the ghost flies backward through the level. Scrub from 450 to 500 ms in the example.",
      ],
      interactive: "ghost",
      after: [
        "I add the absolute horizontal and vertical changes. When the sum exceeds 250 pixels, I hold the old pose until the next sample and snap to the checkpoint.",
      ],
    },
    {
      id: "status",
      nav: "Try a run",
      title: "The second lap",
      body: [
        "There are six playable characters and three chapters in the prototype. Try the same level twice. Watch the gap on the first landing and you can see what the final time alone leaves out.",
      ],
    },
  ],
};
