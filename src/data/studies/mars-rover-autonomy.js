export default {
  oneLiner:
    "I lead autonomy for Yale’s Mars rover. I write the navigation software and built a simulator that lets the team test it on surveyed competition terrain while the chassis takes shape.",
  scope: "Autonomy Lead · Yale Mars Rover Team · Sep 2026 to present · 70+ merged pull requests",
  results: [
    {
      value: "1 → 16",
      label: "passes in 20 slow-speed crater tests after changing how the camera votes",
    },
    {
      value: "2,066 / 2,129",
      label: "simulated routes completed across 225 terrain tiles",
    },
    {
      value: "79 / 80",
      label: "hard tests passed with the camera mount the team adopted",
    },
  ],
  ongoing: true,
  sections: [
    {
      id: "challenge",
      nav: "Engineering note",
      title: "Testing a rover before it’s built",
      demoLink: "Watch a simulated drive",
      body: [
        "Our mechanical team needed to decide where to mount the camera on Yale’s Mars rover. The chassis was still taking shape, so I built a simulator in MuJoCo that runs the same ROS 2 navigation code we plan to use on the rover.",
        "With the camera 33 cm off the ground, a gentle slope could disappear from view. The planner treated the blind spot as a possible drop. In the replay I could see a clear path, but the rover kept turning away.",
        "I raised the virtual camera to one meter and tilted it down 20 degrees. The rover finished 79 of 80 simulated drives, up from 60 with the original mount. The mechanical team adopted the higher mount.",
      ],
    },
    {
      id: "solution",
      nav: "The camera fix",
      title: "Why slowing down made the rover see walls",
      body: [
        "The simulator also let me replay the same course at different speeds. At 0.3 m/s the rover boxed itself in on 19 of 20 drives around a crater wall. Open ground seemed to close up as the rover watched it.",
        "The camera reported twice a second. I had given every frame an independent vote on which patches of ground were blocked. At 0.3 m/s, noise at the edge of the image got about 2.7 times as many votes in the same spot as it did at 0.8 m/s.",
        "I started recording where each cell’s last vote came from. Another reading counts once the rover has moved 40 cm or turned 15 degrees. A new angle can confirm an obstacle or clear a bad reading.",
        "I reran both versions with the same 20 random seeds per course. Slow crater drives went from one pass to 16. At the higher speed the crater score slipped from 15 to 13. That trade-off sent me back to the courses themselves.",
      ],
      kicker: "December 6, 2026",
      table: {
        caption: "Passes in 20 simulated runs per course and speed",
        columns: ["Course", "Every frame", "New viewpoints"],
        rows: [
          ["Crater wall, 0.3 m/s", "1 / 20", "16 / 20"],
          ["Cross yard, 0.3 m/s", "3 / 20", "13 / 20"],
          ["Crater wall, 0.8 m/s", "15 / 20", "13 / 20"],
          ["Cross yard, 0.8 m/s", "10 / 20", "14 / 20"],
        ],
      },
    },
    {
      id: "architecture",
      nav: "Architecture",
      title: "Getting from a GPS goal to a stop",
      body: [
        "I use the same ROS 2 navigation code in simulation that we plan to run on the rover. The mission runner chooses a goal. A planner finds a route through traversable ground, and the follower steers until the camera can guide the final approach.",
      ],
      blueprint: {
        ownership:
          "I built the simulator and the software that chooses a route, follows it and handles the final approach. Teammates provide terrain mapping, localization and chassis control.",
        caption:
          "The simulator publishes sensor readings over ROS 2. That lets the team test how our separate pieces work together before the chassis is ready.",
        trace: "Follow a mission",
        example:
          "A rover has to reach a post on the other side of a crater. Follow the sensor readings all the way to the wheels.",
        flow: [
          {
            via: ["depth"],
            title: "Survey the ground",
            detail: "The simulated stereo cameras send depth readings to the terrain mapper.",
          },
          {
            via: ["terrain", "goal"],
            title: "Find a passable route",
            detail:
              "The planner combines the mission goal with the slope and clearance of each patch of ground.",
          },
          {
            via: ["route"],
            title: "Aim ahead on the path",
            detail: "The path follower steers toward a point a little farther along the route.",
          },
          {
            via: ["handoff"],
            title: "Bring the post into view",
            detail: "Near the target, the camera takes over from the long-range path follower.",
          },
          {
            via: ["drive"],
            title: "Ease to a stop",
            detail:
              "The drive turns the final commands into wheel motion. Two still seconds confirm the stop.",
          },
        ],
        grid: ["sim map .", "mission plan follow", ". chassis approach"],
        narrow: ["sim map", "mission plan", "approach follow", "chassis ."],
        nodes: [
          {
            id: "sim",
            sketch: "rover",
            label: "Rover simulator",
            tech: "MuJoCo",
            mine: true,
            detail:
              "I model suspension and swerve drive on a terrain survey. The simulator publishes GPS, inertial measurements, wheel odometry and stereo images for the ROS 2 stack.",
          },
          {
            id: "map",
            sketch: "terrain",
            label: "Terrain mapping",
            tech: "Depth · slope",
            detail:
              "The team’s mapping interface describes the ground. Inside my planner I also keep a local record of camera observations so later views can correct earlier ones.",
          },
          {
            id: "mission",
            sketch: "flag",
            label: "Mission runner",
            tech: "ROS 2 goals",
            mine: true,
            detail:
              "My coordinator sends the next goal, waits for an outcome and handles cancellations and the trip back to base.",
          },
          {
            id: "plan",
            sketch: "route",
            label: "Route planner",
            tech: "A* · clearance",
            mine: true,
            detail:
              "A* weighs grade, ditches and room for the chassis. On large maps I plan a longer route first, then pass intermediate goals to the local planner.",
          },
          {
            id: "follow",
            sketch: "pursuit",
            label: "Path follower",
            tech: "Pure pursuit",
            mine: true,
            detail:
              "The controller aims at a point ahead on the path, turning a sequence of map coordinates into steering and speed requests.",
          },
          {
            id: "approach",
            sketch: "camera",
            label: "Final approach",
            tech: "Camera guidance",
            mine: true,
            detail:
              "Near the target I switch to the camera. Wheel odometry tells me whether the rover has stayed still for two seconds. Small GPS shifts used to restart that timer.",
          },
          {
            id: "chassis",
            sketch: "wheel",
            label: "Swerve drive",
            tech: "Team drivers",
            detail:
              "The chassis interface receives drive requests. In simulation the physics model carries them out, so I can compare the actual stop with the estimated one.",
          },
        ],
        edges: [
          {
            from: "sim",
            to: "map",
            label: "depth",
          },
          {
            from: "map",
            to: "plan",
            label: "terrain",
          },
          {
            from: "mission",
            to: "plan",
            label: "goal",
          },
          {
            from: "plan",
            to: "follow",
            label: "route",
          },
          {
            from: "follow",
            to: "approach",
            label: "handoff",
          },
          {
            from: "approach",
            to: "chassis",
            label: "drive",
          },
        ],
      },
    },
    {
      id: "fairness",
      nav: "Scoring a drive",
      title: "Some of my tests asked for the impossible",
      body: [
        "The rover has to cross uneven ground and stop within a meter of a post. To judge a drive, I built a referee that can see the simulated rover’s true position. The driving software has to work from its sensors.",
        "In a survey sweep, the rover reached 2,066 of 2,129 goals. When I inspected the misses, I found a disagreement about the rover’s width. The course generator allowed one cell of clearance. The planner required two. Some routes passed through gaps the rover was designed to refuse.",
        "I checked every route again using the rover’s clearance rule on the true terrain. Of the 1,811 routes that check found passable, the rover finished 1,807. That’s a subset of the original sweep. The check is conservative enough that the rover also finished 259 routes it excluded.",
        "I measured camera errors across 331 saved drives. For each test mission I scattered those errors over the true terrain 200 times and checked whether a route remained open. The crater route survived only 62% of those trials. That makes it a useful camera stress test and a poor way to compare two planners.",
      ],
    },
    {
      id: "footage",
      nav: "Simulation footage",
      title: "What a run looks like",
      body: [],
      media: [
        {
          video: "/videos/rover/crater-wall.mp4",
          poster: "/videos/rover/crater-wall.jpg",
          caption:
            "At 10× speed, watch the rover plan around the crater wall in blue and drive the yellow path to the green goal. This scene uses Marsyard 2022 terrain from the open-source LeoRover simulator (MIT).",
          title: "A detour around the crater",
        },
        {
          img: "/videos/rover/plan-mission.jpg",
          alt: "Sim Lab Plan screen showing a two-target mission on survey data of the competition site, with steep ground shaded red",
          caption:
            "I used the site survey to design a mission that follows competition rules. Red marks slopes that are too steep. The map also shows where the rover loses radio contact.",
          title: "Planning a two-post mission",
        },
        {
          img: "/videos/rover/site-mission-pass.jpg",
          alt: "Sim Lab result for a passing two-target mission, stopping 0.82 m and 0.87 m from the posts",
          caption: "The simulator measured where the rover stopped, 0.82 m and 0.87 m from the two posts.",
          title: "Measuring the final stop",
        },
        {
          img: "/videos/rover/site-coverage.jpg",
          alt: "Grid of 225 tiles over the competition site, nearly all green",
          caption:
            "The survey covered 225 tiles. For this view I counted routes with enough clearance for the rover. It reached 1,807 of those 1,811 goals in simulation.",
          title: "Coverage across 225 tiles",
        },
        {
          img: "/videos/rover/fair-missions.jpg",
          alt: "Map of 36 test missions on 12 hills of the competition site, half marked for tuning and half held out",
          caption:
            "I built a benchmark of 36 fair missions across 12 hills. I reserved six hills for testing so the rover encounters new terrain after tuning. Lines connect each start and goal.",
          title: "Hills reserved for testing",
        },
      ],
    },
    {
      id: "decisions",
      nav: "Camera window",
      title: "A smaller world for the cameras",
      body: [
        "A large terrain mesh does two jobs in MuJoCo. It gives the wheels something to drive on and the cameras something to see. I can save rendering work by changing the second job independently.",
        "On large maps the camera renderer gets a 120 m square of terrain. I move it only when the rover is more than 15 m from its center along either axis. In this drawing, reverse direction just after the square moves. It stays where it is until you cross the threshold again.",
      ],
      interactive: "rover",
      kicker: "December 12, 2026",
    },
    {
      id: "status",
      nav: "Hardware handoff",
      title: "How far down should the camera point?",
      body: [
        "I also compared 12 camera positions on the same 20 simulated routes across the yard. This was a separate test from the 80 drives at the start of this article.",
        "With the camera level at 1.25 m, the rover couldn’t see the ground just ahead and finished only one route. When I tilted the camera down 15 degrees, it finished all 20. Tilt too far and the marker on the finish post can disappear above the frame as the rover approaches.",
        "Several mounts finished all 20 routes, so this sweep alone can’t rank them. I’ve set aside six of 12 hills in a 36-mission benchmark for testing after tuning. Camera and navigation tests on the onboard computer come next when the chassis is ready.",
      ],
      table: {
        caption: "Routes completed out of 20 at each simulated camera height and downward tilt",
        columns: ["Height", "Level", "15°", "30°"],
        rows: [
          ["0.5 m", "20", "20", "19"],
          ["0.75 m", "18", "20", "19"],
          ["1 m", "18", "20", "19"],
          ["1.25 m", "1", "20", "20"],
        ],
      },
    },
  ],
};
