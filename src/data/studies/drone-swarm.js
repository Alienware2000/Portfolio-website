// December 15 rerun. Each entry counts matched (route, pilot, map) pairs.
// Rows = brake off, columns = brake on, both in the order below.
const labels = ["Reached goal", "Crashed", "Timed out", "Stopped elsewhere"];
const pairs = [
  [1316, 0, 64, 39],
  [161, 0, 77, 21],
  [21, 0, 66, 6],
  [50, 0, 7, 92],
];
const totals = labels.map((label, i) => [
  label,
  pairs[i].reduce((sum, n) => sum + n, 0),
  pairs.reduce((sum, row) => sum + row[i], 0),
]);

export default {
  oneLiner:
    "We want a team of drones to find a hidden object in a building without a floor plan. I build the simulations and train the software that steers a drone from room to room.",
  scope: "Undergraduate Researcher · O’Hern Lab at Yale · Sep 2026 to present · Simulation only",
  results: [
    { to: "swarm", value: "50 / 55", label: "safe swarm runs with shared plans and replanning" },
    {
      to: "solution",
      value: "94.9%",
      label: "of 10,000 unseen courses completed within 40 seconds by a trained pilot (PPO) given its position",
    },
    {
      to: "comparison",
      value: "259 → 0",
      label: "crashes per 1,920 indoor simulations in the corrected brake test",
    },
  ],
  ongoing: true,
  sections: [
    {
      id: "challenge",
      nav: "The missed stop",
      title: "How does a drone know it’s arrived?",
      kicker: "December 2026",
      body: [
        "Say you hid a backpack somewhere in a building. Could a few drones find it without a floor plan or anyone steering them?",
        "At Yale’s O’Hern Lab, I write software to get those drones from room to room. To test it, I gave one drone a simpler job. I marked a spot in a simulated building and told it to stop when it got within 10 cm.",
        "On one flight, the drone crossed into that 10 cm circle 35 times. Every time, it kept flying. My code said it never arrived.",
      ],
      figure: {
        kind: "flight",
        caption:
          "I recorded the same eight seconds two ways. The drone enters the green circle twice. The blue dot, where the drone thinks it is, stays outside.",
      },
      after: [
        "Look at 1:50. The simulator puts the center of the drone just 3 cm from the target. The software steering it thinks it’s 18 cm away. That’s the number my code checks before it tells the drone to stop.",
        "You know when you’re outside a friend’s house and the blue dot on your phone still has you across the street? You can look up, check the house number and put your phone away. My drone had only the blue dot.",
      ],
      demoLink: "See the four sensors I started with",
    },
    {
      id: "buildings",
      nav: "Position error",
      title: "Why it kept coming back",
      body: [
        "I could have let the drone ask the simulator for its exact position. But then what would it do in a real building?",
        "Instead, it keeps track of how far it’s flown and which way it’s turned. A spinning laser measures the distance to nearby walls. The drone uses those measurements to draw a map and correct its position as it goes.",
        "Little mistakes add up. Near the goal, the blue dot was about 20 cm off, almost always in the same direction. So I worked backwards. Where would the drone have to fly to put that dot right on the target?",
      ],
      figure: {
        kind: "clearance",
        caption:
          "This time I’ve drawn the drone to scale. The red area shows how much of it would overlap the wall if the blue dot were centered on the goal.",
      },
      after: [
        "The drone’s center would have to be just 13 cm from a wall. The drone was 37 cm across. I’d written a brake to keep it from hitting walls, so every time it tried to close that last gap, the brake held it back.",
        "Over the whole flight, the drone spent 102 seconds inside the circle. The closest its blue dot ever got was 14 cm from the center.",
        "I’d borrowed that 10 cm rule from research on a tiny drone called a Crazyflie. When I switched to a model four times as wide for the indoor simulations, I kept the same idea of “close enough.”",
      ],
    },
    {
      id: "architecture",
      nav: "Steering and braking",
      after: [
        "A drone can point through a doorway while it’s still sliding toward the frame. The brake uses the latest distances from a laser scanner called lidar to check whether there’s room to stop.",
        "The brake was doing its job. It kept the drone clear of the wall. The mistake was in the test for arrival. I was asking whether the estimated position had reached the target, even when the drone itself was already there.",
      ],
      title: "How the drone steers and brakes",
      body: [
        "A planner picks the next target. A pilot I trained proposes a move. Follow both arrows into the brake to see why it can overrule that move.",
      ],
      blueprint: {
        ownership:
          "I built the indoor courses, modeled lidar, trained the pilot and tested the brake. Crazyflow simulates how the drone responds to a command.",
        caption:
          "Two arrows enter the brake. One carries the pilot’s proposed motion. The other tells it how much space the lidar sees. The brake can limit motion toward a wall while letting the drone move along it.",
        trace: "Trace a flight",
        example:
          "A simulated drone is turning through a doorway. Follow one scan to see when the brake changes the pilot’s command.",
        flow: [
          {
            via: ["walls"],
            title: "Scan the doorway",
            detail:
              "The simulator casts lidar rays into the floor plan. Each return measures the distance to a wall.",
          },
          {
            via: ["ranges"],
            title: "Locate the opening",
            detail:
              "The route planner uses those ranges to correct the drone’s estimated position and find a way through.",
          },
          {
            via: ["target"],
            title: "Pick a nearby target",
            detail: "The planner gives the learned pilot a short waypoint on the route to the goal.",
          },
          {
            via: ["motion", "clearance"],
            title: "Check the turn",
            detail: "The brake compares the pilot’s proposed motion with the space the lidar sees ahead.",
          },
          {
            via: ["command"],
            title: "Limit the approach",
            detail:
              "If the drone needs more room to stop, the brake limits motion toward the wall before the simulator moves it.",
          },
          {
            via: ["outcome"],
            title: "Score the flight",
            detail:
              "At the end of the run, the simulator records an arrival, a crash, a timeout or a stop in the wrong place.",
          },
        ],
        grid: ["floor sense map", ". brake policy", "scores physics ."],
        narrow: ["floor sense", "brake map", "physics policy", "scores ."],
        nodes: [
          {
            id: "floor",
            sketch: "floor",
            label: "Floor plan",
            tech: "Simulated walls",
            mine: true,
            detail:
              "I turn floor geometry into walls and open doorways, then choose start and goal pairs. The simulator has the true geometry for scoring.",
          },
          {
            id: "sense",
            sketch: "lidar",
            label: "Simulated lidar",
            tech: "Range readings",
            mine: true,
            detail:
              "I model a scan over time. Moving during the scan distorts the readings, so I account for the drone’s changing pose as it gathers them.",
          },
          {
            id: "map",
            sketch: "flightPath",
            label: "Route planner",
            tech: "Map · position",
            mine: true,
            detail:
              "Sensor readings help correct the drifting position estimate. The planner uses the supplied or reconstructed map to choose a local goal.",
          },
          {
            id: "policy",
            sketch: "pilot",
            label: "Learned pilot",
            tech: "PPO",
            mine: true,
            detail:
              "The pilot reuses weights trained on pillar courses. It receives a local target and observations, then proposes a movement.",
          },
          {
            id: "brake",
            sketch: "brake",
            label: "Lidar brake",
            tech: "Stopping distance",
            mine: true,
            detail:
              "I compare the drone’s motion toward each nearby surface with its measured stopping distance. The brake can limit that movement even when the pilot is trying to turn.",
          },
          {
            id: "physics",
            sketch: "copter",
            label: "Flight simulator",
            tech: "Crazyflow",
            detail:
              "The simulator advances the vehicle. The next lidar scan comes from its new pose. My compiled loop repeats these steps across many simulated worlds.",
          },
          {
            id: "scores",
            sketch: "chart",
            label: "Flight outcomes",
            tech: "Paired trials",
            mine: true,
            detail:
              "I keep the route, policy and map setting together when comparing runs. The score separates arrival, collision, timeout and a stop in the wrong place.",
          },
        ],
        edges: [
          {
            from: "floor",
            to: "sense",
            label: "walls",
          },
          {
            from: "sense",
            to: "map",
            label: "ranges",
          },
          {
            from: "map",
            to: "policy",
            label: "target",
          },
          {
            from: "policy",
            to: "brake",
            label: "motion",
          },
          {
            from: "sense",
            to: "brake",
            label: "clearance",
          },
          {
            from: "brake",
            to: "physics",
            label: "command",
          },
          {
            from: "physics",
            to: "scores",
            label: "outcome",
          },
        ],
      },
    },
    {
      id: "status",
      nav: "Testing a search",
      after: [
        "I removed the destination and marked possible hiding places instead. A spot counted if the camera had a clear view from within four meters for at least 0.6 seconds. Across 64 simulated floor plans, always heading to the nearest unchecked spot put 71% of the hiding places in view in five minutes. Choosing a spot that revealed more new ground brought that average to 77% at the same speed.",
        "I can now measure whether the camera saw the hook. Recognizing the backpack and getting the drone to stop reliably are still open problems.",
      ],
      title: "Did the camera get a good look?",
      body: [
        "I checked 65 flights that had run out of time in a later set of 960. In 46 of the 65, the drone had already reached the goal. I could have spent weeks improving the route to a place it had already been.",
        "Separating the true position from the drone’s estimate is one reason I use a simulator. The simulator knows exactly where the drone is. I can use that information to grade a flight without giving it to the pilot.",
        "Now go back to the backpack. Say it’s on a hook just inside a doorway. A drone could fly right past it looking the wrong way. Another might see it from across the hall. How would I score a search?",
      ],
    },
    {
      id: "swarm",
      nav: "Four drones",
      group: "How the experiments progressed",
      title: "How do four drones share one doorway?",
      kicker: "October–November 2026",
      body: [
        "In an earlier test I gave each drone a map. There’s a gap in a wall and all four drones want to get to the other side. Planning a route through the gap is easy for one drone. The trouble starts when the other three pick the same opening at the same time.",
        "In the top row of the video, the drones on the left each pick a route on their own. On the right they share where they plan to go and can change course along the way.",
      ],
      media: [
        {
          video: "/videos/drone/alone-vs-shared.mp4",
          poster: "/videos/drone/alone-vs-shared.jpg",
          caption:
            "Across 55 swarm tests, the group arrived safely 10 times with independent plans, 40 with shared plans and 50 with shared plans plus replanning.",
          title: "An earlier swarm experiment",
          width: 1280,
          height: 870,
        },
      ],
      after: [
        "I scored the whole group together. Even if three drones got through, one collision meant the team failed. Sharing routes helped. Letting each drone revise its plan as the others moved got another ten groups through.",
      ],
      optional: true,
    },
    {
      id: "throughput",
      nav: "Running 4,096 worlds",
      title: "How much flying fits into one second?",
      kicker: "November 3, 2026",
      optional: true,
      body: [
        "Before I could train a pilot, I needed it to make a lot of mistakes. I started with a 9.4-second flight between two points. Even that short trip meant asking Python to read the drone’s position, calculate a command and advance the simulation 940 times.",
        "I used JAX to compile that whole loop into one program. I flew the same route both ways and checked the positions along the way. The biggest difference was 0.14 micrometers. That gave me a reason to trust the faster version on this route.",
        "Then I timed three runs of each setup on an M5 Pro CPU, leaving out the one-time compilation. Each world is an independent copy of the flight. The last column adds up the flight time across all copies.",
      ],
      table: {
        caption: "Average seconds of simulated flight per second of computer time",
        columns: ["Flight loop", "Worlds", "Flight time"],
        rows: [
          ["Python", "1", "49.8 s"],
          ["JAX, 1 core", "1", "10,411 s"],
          ["JAX, 1 core", "4,096", "16,140 s"],
          ["JAX, 8 cores", "4,096", "80,743 s"],
        ],
      },
      after: [
        "For one drone the compiled loop ran about 209 times faster. That’s the comparison I’d use if I were waiting for a single flight to finish.",
        "Training is different. I can learn from thousands of flights at once. On eight cores I got roughly 1,600 times as much flying done in the same time. That’s throughput. A flight still depends on its own previous move, but it doesn’t have to wait for a drone in another world.",
      ],
    },
    {
      id: "footage",
      nav: "The shortcut",
      title: "The shortcut my drone found on every course",
      kicker: "November 2026",
      body: [
        "I wanted to teach a drone to weave between obstacles. I let it try the course over and over in simulation and gave it points for getting closer to the finish. At first I even told it where the four closest obstacles within a meter were.",
        "If you were trying to earn as many points as possible, which way would you go?",
      ],
      media: [
        {
          video: "/videos/drone/rl-pilot.mp4",
          poster: "/videos/drone/rl-pilot.jpg",
          caption:
            "The first course. The pilot reaches the goal by flying down the empty strip along the outside.",
          title: "The shortcut in the first course",
          width: 1280,
          height: 720,
        },
        {
          img: "/videos/drone/worlds.jpg",
          alt: "Before: obstacles only in the middle with empty lanes at the edges. Now: obstacles everywhere",
          caption:
            "The old and new course generators. Look along the outside edges. The new generator closes the guaranteed detour.",
          title: "Closing the empty lane",
          width: 1400,
          height: 670,
        },
      ],
      after: [
        "I’d been moving the obstacles around between flights, but I always left the edges empty. The drone had learned to go around the entire course. It could do that on a brand new layout, so even a good score on courses it had never seen didn’t catch my mistake.",
        "I changed the program that places obstacles so it kept going past the edges of the course, fixed a collision check that let the drone overlap a pillar by a few centimeters and started training again.",
      ],
      optional: true,
      recommended: true,
    },
    {
      id: "memory",
      nav: "Four sensors",
      title: "Why a drone needs to remember a pillar",
      kicker: "November 2026",
      body: [
        "Imagine walking through a dark room with four narrow flashlights pointing forward, back, left and right. One beam hits a pillar. Turn just a little and all four beams miss it. You still know the pillar is there.",
        "The small drone I modeled, a Crazyflie, has four distance sensors arranged like those flashlights. I gave its software a short memory. At each turn I redrew the last 48 sets of readings around the drone’s new position and let older marks fade.",
        "To test whether the memory helped, I trained two versions of the program that steers the drone. Both learned by trying moves in simulation. After each batch of flights, a training algorithm called proximal policy optimization (PPO) made moves that worked well a little more likely the next time the pilot saw a similar situation.",
      ],
      after: [
        "I trained each version ten times and tested it on 256 courses. With just the current readings, the drone reached the goal 81.8% of the time on average. With the little map it reached 90.2%. That left me wondering how far I could get with the map alone.",
      ],
      optional: true,
    },
    {
      id: "solution",
      nav: "PPO vs. a planner",
      title: "Did my drone learn a better route or just fly faster?",
      kicker: "December 4, 2026",
      body: [
        "I had two programs that could steer a drone through a field of pillars. I trained one by rewarding it for getting closer to the finish, using a method called proximal policy optimization (PPO). For the other, I wrote rules to map the pillars on a grid and find a path around them.",
        "Both got four distance sensors and an exact position. I’d taught the first pilot to remember empty space as well as obstacles. It could also slide sideways. My planner had to face the way it was going, so it turned about twice as much.",
        "I’d allowed 40 seconds to finish. What would happen if I gave both pilots another 40?",
      ],
      table: {
        caption: "Goals reached on 10,000 unseen courses with a known position",
        columns: ["Time limit", "PPO pilot", "Grid planner"],
        rows: [
          ["40 seconds", "94.9%", "87.2%"],
          ["80 seconds", "95.8%", "92.0%"],
        ],
      },
      experiment: "deadline",
      after: [
        "With twice the time, the planner gained 4.8 percentage points and the trained pilot gained just 0.9. Half the gap disappeared. My original test gave the faster pilot a bigger advantage than I’d realized.",
        "For the building tests I used both. A planner picks a short stretch of the route, then the trained pilot flies it.",
      ],
      optional: true,
      recommended: true,
    },
    {
      id: "decisions",
      nav: "A simulator error",
      kicker: "December 13–14, 2026",
      title: "Why I reran 3,840 flights",
      body: [
        "The first time I tested my brake, crashes dropped from 276 to 14 per 1,920 flights. I could reproduce five of those crashes with detailed recording turned on. In all five the drone had lost track of its position.",
        "Imagine walking one meter north while your compass says east. Your map should show a one-meter step east. My simulator could make the step almost twice as long. I’d used a shortcut in the math that worked for small errors in direction, but those errors could grow over dozens of turns.",
      ],
      after: [
        "I fixed it so a turn can’t change the length of a step. On 10,000 short courses with position errors, the share of successful flights barely changed, from 82.8% to 82.5%. But I couldn’t use those short flights to tell me what would happen in a building. I had to run the full 1,920 indoor flights again with the brake off and another 1,920 with it on.",
      ],
      optional: true,
    },
    {
      id: "comparison",
      nav: "The brake test",
      kicker: "December 15, 2026",
      title: "What happened to the 259 flights that crashed?",
      body: [
        "Before I added the brake, 259 flights crashed. When I ran the same test with it switched on, none crashed. So why did only 129 more flights make it to the goal?",
      ],
      comparison: {
        title: "Where did the 259 crashes go?",
        summary:
          "I tested the lidar brake on 192 simulated indoor routes with five pilots, each with and without a floor plan. I repeated all 1,920 flights with braking enabled. Both runs used the corrected drift calculation.",
        columns: ["Outcome", "Brake off", "Brake on"],
        rows: totals,
        paired: pairs,
      },
      after: [
        "I matched each flight with its repeat. Of the 259 that crashed the first time, 161 reached the goal with the brake on, 77 ran out of time and 21 stopped in the wrong place.",
        "The surprise was in the flights that had already worked. With the brake on, 103 of those missed the goal. Another 71 that had timed out or stopped elsewhere made it through. That’s how I got 129 extra arrivals. A single flight can vary between runs, so I use the full set to judge the change.",
      ],
      optional: true,
      recommended: true,
    },
    {
      id: "speed",
      nav: "Faster flight",
      optional: true,
      kicker: "December 16, 2026",
      title: "Can a spinning laser miss a wall?",
      body: [
        "The camera saw more of the building when I doubled the speed limit from half a meter per second to one. The trained pilots also hit walls in 6 of 192 simulated searches. Those were longer flights at a higher speed than the earlier brake test.",
        "Imagine taking a panorama while walking around a corner. The left edge of the picture comes from a different spot than the right edge. My scanner takes a tenth of a second to turn once. While the drone moved and turned, a narrow slice of space could fall between the end of one sweep and the start of the next.",
        "On two crashes I could reproduce, the drone had seen the end of the wall a moment earlier. I tried increasing the number of measurements per turn. That still left the gap. Instead I kept the previous sweep and shifted those readings to account for how the drone had moved.",
      ],
      after: [
        "I retested the five floor plans where a crash had happened with five trained pilots each. No wall hits in those 25 flights, but the closest pass was just 1.5 cm. I still need a complete repeat across all 64 floors before I can say how well the change holds up.",
      ],
    },
  ],
};
