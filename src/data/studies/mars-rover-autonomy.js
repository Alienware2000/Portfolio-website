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
      nav: "The mission",
      title: "Testing a rover before it’s built",
      body: [
        "Our mechanical team needed a number from me. How high should they mount the camera on Yale’s Mars rover? We didn’t have a finished chassis to try it on.",
        "I lead autonomy. My job is to get the rover across rough terrain and stop within a meter of a marked post. I built a MuJoCo simulator so we could test the drive first.",
      ],
      media: [
        {
          video: "/videos/rover/crater-wall.mp4",
          poster: "/videos/rover/crater-wall.jpg",
          caption:
            "A simulated detour around a crater at 10× speed. Blue is the planned route, yellow is the drive and green is the goal. The Marsyard 2022 terrain comes from the LeoRover simulator (MIT).",
          title: "A detour around the crater",
          width: 704,
          height: 400,
        },
      ],
      after: [
        "From above, the detour looks obvious. From 33 cm off the ground, a gentle slope can look like a drop.",
      ],
      demoLink: "Watch a full drive with the planner’s map",
    },
    {
      id: "architecture",
      nav: "The driving loop",
      title: "What the rover gets to see",
      body: [
        "A photo from each mount wouldn’t tell me whether the rover could finish the drive. I connected the simulator to the ROS 2 software we plan to run on the rover. Now each turn changes the next image and the route the planner picks.",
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
      id: "mount",
      nav: "Camera height",
      title: "Would you drive over ground you can’t see?",
      body: [
        "My planner treated hidden ground just ahead of the wheels as a possible drop. With the low camera, I tried switching that rule off. The rover finished 18 of 20 yard routes instead of 17, but now it tilted past 25 degrees on four drives. With the rule on it never did.",
        "I kept the rule and moved the camera. For each mount I ran two courses with two GPS settings, 20 runs apiece.",
      ],
      table: {
        caption: "Completed drives under the two GPS settings",
        columns: ["Course", "33 cm, 15° up", "1 m, 20° down"],
        rows: [
          ["Crater wall", "28 / 40", "39 / 40"],
          ["Across the yard", "32 / 40", "40 / 40"],
        ],
      },
      after: [
        "At one meter up and 20 degrees down, the rover completed 79 of 80 drives, up from 60. The team adopted that mount. I’d changed two things at once, so I tested height and tilt separately too.",
      ],
    },
    {
      id: "tilt",
      nav: "Camera tilt",
      title: "How much did the tilt matter?",
      body: ["I ran a separate set of 20 routes at each of 12 camera positions. Look at the bottom row."],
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
      after: [
        "At 1.25 meters a level camera first saw ground two meters ahead. The blind spot covered the strip the planner checked for drops. Tilt the camera down 15 degrees and one pass became 20.",
        "Several mounts tied. Point too far down, though, and the marker can disappear above the frame as the rover approaches.",
      ],
      optional: true,
    },
    {
      id: "solution",
      nav: "Counting evidence",
      title: "Why going slower made the rover see walls",
      body: [
        "I slowed the rover to 0.3 m/s on the crater course. It boxed itself in on 19 of 20 drives. Open ground seemed to close up as the rover watched.",
        "Each camera frame got a vote on which patches were blocked. At two frames a second the rover moved 40 cm between votes at 0.8 m/s, but only 15 cm at 0.3 m/s. The same mistake could get almost three votes from nearly the same view.",
        "I saved the viewpoint behind each vote. A new reading counts once the rover moves 40 cm or turns 15 degrees.",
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
      after: [
        "With the same 20 random seeds, slow crater passes rose from one to 16. Faster runs slipped from 15 to 13. I needed more than one course to judge a change.",
      ],
    },
    {
      id: "fairness",
      nav: "A fair course",
      title: "Which of the 2,129 routes actually fit the rover?",
      kicker: "November–December 2026",
      body: [
        "An artificial yard only tells me so much about a competition site. I split a survey of the site into 225 tiles and tested routes across them. A referee could read the rover’s true position in the simulator while the navigation software had to rely on sensors.",
        "The rover finished 2,066 of 2,129 routes. Digging into the misses, I found two definitions of a gap. The course generator allowed a single cell of clearance. My planner insisted on two. A gap could be part of the exam even though I had explicitly told the rover to refuse it.",
      ],
      media: [
        {
          img: "/videos/rover/site-coverage.jpg",
          alt: "Grid of 225 tiles over the competition site, nearly all green",
          caption:
            "I checked the routes against the planner’s clearance rule on the true terrain. Each tile shows completed drives over the routes that passed that check. A green tile can have very few qualifying routes.",
          title: "Coverage across 225 tiles",
          width: 1355,
          height: 1400,
        },
      ],
      after: [
        "The rover finished 1,807 of the 1,811 routes that passed that check. I keep the original result alongside it. The check was so conservative that 259 of the drives it excluded actually succeeded.",
        "I measured the camera errors in 331 saved drives. For each proposed mission I scattered errors like those over the surveyed ground 200 times and checked whether a path stayed open.",
        "The crater route survived only 62% of those trials. I’d keep it for testing perception. If I were comparing route planners, I’d want to be more confident that both had a route to find.",
      ],
      optional: true,
    },
    {
      id: "footage",
      nav: "A full mission",
      title: "How I scored a two-post mission",
      kicker: "December 2026",
      body: [
        "A short route on one tile misses the last part of the job. I used the survey to lay out a mission with two posts. I wanted to see the handoff from long-range navigation to the camera at each finish.",
      ],
      media: [
        {
          img: "/videos/rover/plan-mission.jpg",
          alt: "Sim Lab Plan screen showing a two-target mission on survey data of the competition site, with steep ground shaded red",
          caption:
            "Mission plan. Red marks slopes too steep to drive. The radio coverage overlay shows where the rover could lose contact.",
          title: "Planning a two-post mission",
          width: 1400,
          height: 875,
        },
        {
          img: "/videos/rover/site-mission-pass.jpg",
          alt: "Sim Lab result for a passing two-target mission, stopping 0.82 m and 0.87 m from the posts",
          caption:
            "Result. The referee measured the rover’s distance from each post at the stop. It finished 0.82 m from the first and 0.87 m from the second.",
          title: "Measuring the final stop",
          width: 1400,
          height: 1050,
        },
      ],
      optional: true,
    },
    {
      id: "decisions",
      nav: "Rendering terrain",
      title: "Why the camera only renders 120 meters of terrain",
      body: [
        "A bigger test area also made the simulator slower. MuJoCo uses terrain twice, once for the wheels to roll over and once for the cameras to render. The wheels need the full surface, but most of it is out of sight.",
        "On large maps, I give the renderer a square 120 meters across. Drag the rover until the square moves, then reverse a little. The square stays put. I only recenter it when the rover gets more than 15 meters from its center along either axis.",
      ],
      interactive: "rover",
      kicker: "December 12, 2026",
      after: [
        "That margin lets the rover make small corrections without rebuilding the view each time it crosses a line. The ground beneath the wheels never changes.",
      ],
      optional: true,
    },
    {
      id: "status",
      nav: "Hardware handoff",
      title: "What I’d check on the chassis",
      body: [
        "I’ve reserved six of 12 surveyed hills for testing after tuning. The next step is to check the real camera and navigation code on the onboard computer.",
        "I’ll be looking for two things. Does the slope stay in view? Can the camera still see the post at the end? All the scores here come from simulation.",
      ],
    },
  ],
};
