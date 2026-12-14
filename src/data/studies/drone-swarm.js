export default {
  oneLiner:
    "I’m studying how a drone can navigate a building with an imperfect map. A lidar brake cut crashes from 276 to 14 across two sets of 1,920 simulated flights. It also more than doubled the timeouts.",
  scope: "Undergraduate Researcher · O’Hern Lab at Yale · Sep 2026 to present · Simulation only",
  results: [
    {
      value: "276 → 14",
      label: "crashes per 1,920 indoor simulations",
    },
    {
      value: "74.4 → 81.0%",
      label: "flights that reached the goal",
    },
    {
      value: "73 → 178",
      label: "flights that ran out of time",
    },
  ],
  ongoing: true,
  sections: [
    {
      id: "challenge",
      nav: "Engineering note",
      title: "Did the drone actually learn to avoid obstacles?",
      body: [
        "I trained a drone to cross an obstacle course. Its score looked promising. Then I watched it head straight for the edge of the map and fly down an empty lane.",
        "The drone had solved the task I gave it. My score couldn’t tell whether it had learned to navigate through obstacles. I withdrew that result, extended the field past the boundary and tightened the collision checks.",
        "This question came out of a swarm project. I’d been studying how several simulated drones could share their plans. Before trusting a group of them in a building, I wanted to know exactly what one could do with limited sensing.",
      ],
    },
    {
      id: "solution",
      nav: "A fairer test",
      title: "Give both pilots the same view",
      body: [
        "I trained a controller using proximal policy optimization (PPO). Four narrow range sensors tell it what’s nearby. It turns to gather more observations and keeps a fading memory of obstacles and open space.",
        "For a baseline I wrote a grid planner that uses the same four beams. I gave both approaches 40 seconds per course and kept 10,000 simulated courses separate from training. Then I let the position estimate drift.",
        "The learned controller had a 7.7 percentage point lead when both knew their position. Doubling the time limit cut that lead to 3.8 points. Speed explained a substantial part of what I had been calling better navigation.",
      ],
      table: {
        caption: "Arrival rates on held-out obstacle courses",
        columns: ["Conditions", "Learned policy", "Grid planner"],
        rows: [
          ["Known position, 40 s", "94.9%", "87.2%"],
          ["Drifting estimate, 40 s", "82.8%", "73.4%"],
          ["Known position, 80 s", "95.8%", "92.0%"],
        ],
      },
    },
    {
      id: "footage",
      nav: "Simulation footage",
      title: "The replay that changed my benchmark",
      body: [],
      media: [
        {
          video: "/videos/drone/rl-pilot.mp4",
          poster: "/videos/drone/rl-pilot.jpg",
          caption:
            "I withdrew this first result after watching the drone fly around the obstacles. The empty lane at the edge let it reach the goal without learning to navigate the course.",
          title: "The shortcut in the first course",
        },
        {
          img: "/videos/drone/worlds.jpg",
          alt: "Before: obstacles only in the middle with empty lanes at the edges. Now: obstacles everywhere",
          caption: "I extended the obstacle field past the course boundary to close the empty lane.",
          title: "Closing the empty lane",
        },
        {
          video: "/videos/drone/old-vs-new.mp4",
          poster: "/videos/drone/old-vs-new.jpg",
          caption:
            "Both flights use the same world. The first controller knew its exact position and sensed everything within a metre. The second has four narrow beams and an estimate that drifts.",
          title: "What changed between controllers",
        },
        {
          video: "/videos/drone/building-floor.mp4",
          poster: "/videos/drone/building-floor.jpg",
          caption:
            "I trained the policy among pillars, then flew it through a building with no additional training. The planner supplies short waypoints while the policy tracks nearby walls.",
          title: "Moving through a building",
        },
        {
          img: "/videos/drone/lidar-floors.jpg",
          alt: "Six top-down flights through building floors comparing the true path, the drifted estimate and the lidar-corrected path",
          caption:
            "The drone builds its own map from lidar. Across these six flights, the final position error fell from 59–95 cm to 1–15 cm with correction.",
          title: "Correcting position from lidar",
        },
        {
          video: "/videos/drone/alone-vs-shared.mp4",
          poster: "/videos/drone/alone-vs-shared.jpg",
          caption:
            "In the earlier swarm experiment, four drones collided when planning independently. Sharing paths and replanning raised safe arrivals from 10 of 55 runs to 50 of 55.",
          title: "An earlier swarm experiment",
        },
        {
          img: "/videos/drone/speed.jpg",
          alt: "Chart of simulation speed: the Python loop at 50x real time, the compiled JAX loop near 80,000x with 4,096 parallel worlds",
          caption:
            "The dashed line shows the Python loop at 50× real time. The compiled JAX loop reached about 80,000× across 4,096 worlds on eight CPU cores.",
          title: "Timing the compiled simulator",
        },
      ],
    },
    {
      id: "buildings",
      nav: "Indoor routes",
      title: "The doorways changed the problem",
      body: [
        "I took the policies trained among pillars into simulations built from university floor plans, without training them again. This experiment uses a spinning lidar. One planner gets the floor plan up front. The other builds its map as it flies.",
        "Before adding the brake, 78.4% of flights with the floor plan reached the goal. With only the map built in flight, 70.3% did. To work out why, I ran all 276 crashes again and recorded the first point of contact.",
        "Only 173 crashed again. Of those, 129 hit a door frame. That was enough to investigate tight clearances. It also left 103 original crashes I couldn’t explain from a second flight.",
      ],
      kicker: "December 11–12, 2026",
    },
    {
      id: "architecture",
      nav: "Architecture",
      title: "Inside one simulated flight",
      body: [
        "A global planner picks a nearby target. The learned policy decides how to move toward it. I added a separate brake that checks the drone’s motion against nearby surfaces before the flight controller acts.",
      ],
      blueprint: {
        ownership:
          "I built the indoor courses, modeled lidar, trained the pilot and tested the brake. Crazyflow simulates how the drone responds to a command.",
        caption:
          "I compile the flight loop with JAX. Across 4,096 parallel worlds the simulator advanced about 80,000 seconds of flight per second of wall time, up from 50 in the earlier Python loop. That’s aggregate throughput.",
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
      id: "comparison",
      nav: "Flight results",
      title: "What did braking cost?",
      body: [],
      comparison: {
        title: "What did braking cost?",
        summary:
          "I ran each of 192 routes with five trained policies and two map settings. That gave me 1,920 simulated flights per setting of the brake. With the brake on, 128 more flights reached their goal and 105 more ran out of time.",
        columns: ["Outcome", "Brake off", "Brake on"],
        rows: [
          ["Reached goal", 1428, 1556],
          ["Crashed", 276, 14],
          ["Timed out", 73, 178],
          ["Stopped elsewhere", 143, 172],
        ],
      },
    },
    {
      id: "decisions",
      nav: "Counterexample",
      title: "The average hid a regression",
      body: [
        "Arrivals improved for each of the five policies with both map settings. Then I split the trips by length. On routes over 40 m with a known floor plan, the brake cut crashes from 10.7% to 1.5%, yet arrivals fell from 59.5% to 55.1%.",
        "A drone can spend the entire flight avoiding a collision and still fail to get where it’s going. I’m keeping all four outcomes in the chart because a single success rate hides that tradeoff.",
      ],
      kicker: "December 13, 2026",
    },
    {
      id: "status",
      nav: "Open questions",
      title: "What I still need to measure",
      body: [
        "Of the 14 crashes with braking enabled, five happened again with detailed logging. The position estimate had gone badly wrong in all five. Six others finished the route and three timed out. Those reruns can’t establish what caused the original nine failures.",
        "My next comparison is a second run with the brake off to estimate how often an outcome changes on its own. I also want to locate where the extra timeouts occur. All these experiments are in simulation. Hardware validation is still ahead.",
      ],
    },
  ],
};
