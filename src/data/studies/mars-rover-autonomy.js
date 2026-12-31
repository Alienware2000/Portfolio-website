export default {
  oneLiner:
    "I lead autonomy for Yale’s Mars rover. I write the navigation software and built a simulator that lets the team test it on surveyed competition terrain while the chassis takes shape.",
  scope: "Autonomy Lead · Yale Mars Rover Team · Sep 2026 to present · 70+ merged pull requests",
  results: [
    {
      to: "solution",
      value: "1 → 16",
      label: "passes in 20 slow crater drives after filtering repeat observations in simulation",
    },
    {
      to: "fairness",
      value: "2,066",
      label: "of 2,129 simulated routes completed across 225 terrain tiles",
    },
    {
      to: "mount",
      value: "79 / 80",
      label: "simulated drives completed with the agreed camera position. Hardware tests are pending.",
    },
  ],
  ongoing: true,
  sections: [
    {
      id: "challenge",
      nav: "The camera question",
      title: "Testing a rover before it’s built",
      body: [
        "At the University Rover Challenge, our rover has to cross rough ground, find a marked post and stop within a meter of it. There’s no one at the controls for this part.",
        "The mechanical team needed to know where to put the camera. Point it down and you can see the ground at your wheels. Point it up and you can spot the post from farther away. We didn’t have a finished rover to try either way.",
        "I lead the team’s autonomy work. I built a simulator so we could drive both versions of the rover over the same ground. Watch the yellow line in the clip. That’s the route the rover actually drove.",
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
        "From above, the detour looks obvious. Down at camera height, it’s hard to tell a gentle slope from the edge of a drop.",
      ],
      demoLink: "Watch a full drive with the planner’s map",
    },
    {
      id: "architecture",
      nav: "How the rover drives",
      after: [
        "I can load a test yard like the one in the clip or terrain from a laser survey of the competition site. The virtual camera reports how far away the ground is. The software turns those distances into a map, finds a route and sends a steering command.",
        "That feedback loop is why I needed more than a collection of photos. Change the mount and the rover can pick a different path on its very first turn. The new path changes every picture after that.",
      ],
      title: "The next picture depends on the last turn",
      body: [
        "I connected a physics simulator called MuJoCo to the navigation code we plan to run on the rover. Follow one steering decision through that loop.",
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
      nav: "Choosing the mount",
      title: "Could we keep the safety rule and still finish?",
      body: [
        "From 33 cm off the ground, the camera often couldn’t see past a small rise. I’d told the planner to treat a hidden patch just ahead of the wheels as a possible drop.",
        "I switched that rule off for a test. The rover finished 18 of 20 yard drives instead of 17. It also tilted past 25° on four of them. With the rule on, it never tipped that far.",
        "I kept the rule and tried moving the camera. For each mount I ran two courses with two levels of GPS accuracy, 20 times apiece.",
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
        "The original setup finished 60 of 80 drives. A camera one meter up, tilted 20° down, finished 79. The mechanical team agreed to that position. We still have to try it on the physical rover.",
        "I’d moved the camera and changed its angle together. A separate test of 12 positions showed why that distinction matters. Raising a level camera can actually make its blind spot bigger.",
      ],
    },
    {
      id: "solution",
      nav: "Repeated evidence",
      title: "Why did driving slower make things worse?",
      body: [
        "When I slowed the rover down on a crater route, it boxed itself in on 19 of 20 drives. The map kept filling up with obstacles on open ground.",
        "Every camera frame got a vote on whether a patch was blocked. That sounds reasonable until you take three pictures from almost the same spot. If the slope looked like a wall in the first picture, it probably would in the next two.",
        "The camera voted twice a second. At 0.8 meters per second, the rover traveled 40 cm between votes. At 0.3, it moved only 15 cm. Slowing down gave the same mistake more votes.",
        "I saved the position and angle behind each patch’s last vote. Another look at that patch only counted after the rover moved at least 40 cm or turned at least 15°. Then I ran the same trials again.",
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
        "On the slow crater route, passes went from one to 16. On the faster crater route they fell from 15 to 13. Counting independent views helped most where the camera was repeating itself. I’d have missed the cost if I’d reported only the slow runs.",
      ],
    },
    {
      id: "status",
      nav: "Hardware handoff",
      title: "What we still have to test",
      body: [
        "All these drives happened in simulation. On the real rover I want to check both ends of a drive. Does the higher camera see enough ground to cross a slope? Can it still see the post as we roll up to it?",
        "I’ve kept six of the twelve surveyed hills out of tuning. Once I’ve adjusted the software, I can test it on ground I didn’t use to pick the settings.",
      ],
    },
    {
      id: "tilt",
      nav: "Testing 12 mounts",
      group: "More from the rover simulator",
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
      nav: "Drawing the terrain",
      title: "Why I draw just 120 meters of terrain at a time",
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
  ],
};
