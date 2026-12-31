import { built, defineBlueprint, part, step } from "./define.js";

export default {
  "game-agents": defineBlueprint({
    question: "Should an agent have to plan how to pick up a key?",
    intro:
      "Put the agent one square from a key and two squares from a locked door. The shortest path to the door is useless until the agent has the key. Once it’s standing on the key, there’s very little left to decide.",
    source: {
      url: "https://github.com/Alienware2000/game-agents/blob/09942a2edcbf49f40d29455ab983bd9750ec862b/agent/policies/keydoor_policy.py#L6-L76",
      label: "Read the action rules",
    },
    summary:
      "I wrote small Python game worlds to study what belongs in a planner and what belongs in the rules of the world. In one, an agent has to find a key before it can open a door.",
    ownership:
      "I built the worlds, the planner and the rules that check proposed moves. I also exposed a separate GridWorld through an MCP server so a client can inspect and change the game state.",
    caption:
      "I split a turn into decisions and rules. The planner can suggest a move. The rules check the inventory and steer it toward a useful target. On the next turn, picking up the key happens before the planner even gets a call.",
    trace: "Find the key first",
    example:
      "Follow two turns in KeyDoor. On the first, the agent needs to move. On the second, look for the rule that can act right away.",
    grid: ["world state plan", ". move check"],
    narrow: ["world state", "check plan", "move ."],
    nodes: [
      built(
        "world",
        "blocks",
        "KeyDoor",
        "Python world",
        "The game maintains the grid, the player’s position and which objects are still in the world.",
      ),
      built(
        "state",
        "inspect",
        "Observation",
        "Tile + inventory",
        "The observation tells the policy what is under the player and whether the key is in the inventory.",
      ),
      built(
        "plan",
        "route",
        "Planner",
        "Agent intent",
        "The planner proposes how to make progress toward the goal. The proposal still has to make sense in the current state.",
      ),
      built(
        "check",
        "key",
        "Action checks",
        "KeyDoor policy",
        "I check prerequisites and handle simple interactions directly. The agent can open the door only at the door with the key.",
      ),
      built(
        "move",
        "gamepad",
        "Game action",
        "Python tools",
        "The game applies a move or an interaction such as picking up the key and reports the updated state for the next turn.",
      ),
    ],
    steps: [
      step(
        "Read the world",
        "The observation shows an empty inventory and the key on an adjacent tile. There’s nothing to pick up on this tile.",
        ["world", "state", "state"],
      ),
      step(
        "Consider the goal",
        "There’s no automatic action on this tile, so the planner gets a turn. In this example it proposes a move.",
        ["state", "plan", "context"],
      ),
      step(
        "Choose a direction",
        "The policy checks the inventory. Without a key, it directs the move toward the nearest one. With a key, it would aim for the door.",
        ["plan", "check", "intent"],
        ["state", "check", "items"],
      ),
      step(
        "Step onto the key",
        "The game moves the player onto the key. On the next turn a simple rule picks it up before the planner runs.",
        ["check", "move", "move"],
      ),
    ],
  }),
  exosense: defineBlueprint({
    question: "How do you tell an elbow bend from a raised arm?",
    intro:
      "Bend your elbow to a right angle. Now lift your whole arm without straightening it. A sensor on your upper arm and one on your forearm both turn. Their readings change, but your elbow is still bent 90 degrees.",
    source: {
      url: "https://github.com/Alienware2000/FaboIMUrig/blob/7d01792c96d8231b769f5bb742993166ef320a1a/Joint.cpp#L31-L54",
      label: "Compare the angle calculations",
    },
    summary:
      "I wrote calibration firmware for an upper-body soft exosuit. A single motion sensor reports how it is oriented. Estimating a joint angle means comparing two sensors in a shared frame.",
    ownership:
      "I worked on the C++ firmware for a Feather nRF52840, including multi-sensor readings, heading alignment and two ways to estimate angles between sensors.",
    caption:
      "Think of an arrow along each arm segment. Turning both arrows together preserves the angle between them. The calibration step matters because a sensor mounted sideways would point its arrow in the wrong direction even before you moved.",
    trace: "Compare two orientations",
    example:
      "Follow the two readings through calibration and the calculation that compares the directions of the arm segments.",
    grid: ["upper align angle", "lower . output"],
    narrow: ["upper lower", "angle align", "output ."],
    nodes: [
      part(
        "upper",
        "sensor",
        "First IMU",
        "BNO085",
        "An inertial measurement unit reports orientation as a quaternion, a compact way to represent a rotation in three dimensions.",
      ),
      part(
        "lower",
        "sensor",
        "Second IMU",
        "BNO085",
        "A second sensor tracks the neighboring segment. Its initial heading can differ from the first sensor’s heading.",
      ),
      built(
        "align",
        "chip",
        "Alignment",
        "Feather · C++",
        "My firmware keeps a reference pose and a heading offset for each node. It can align headings against the chest sensor.",
      ),
      built(
        "angle",
        "joint",
        "Joint estimate",
        "Vector math",
        "One method rotates each local segment axis into the shared frame and compares the two directions. Another uses the relative quaternion.",
      ),
      built(
        "output",
        "gauge",
        "Angle output",
        "Degrees",
        "The firmware converts the comparison to degrees. The direction of the mounted sensor axis matters for what that value represents.",
      ),
    ],
    steps: [
      step(
        "Align the sensor readings",
        "The two sensors can start out facing different directions. Their reference poses and heading corrections put the readings into a common frame.",
        ["upper", "align", "pose A"],
        ["lower", "align", "pose B"],
      ),
      step(
        "Compare segment directions",
        "In the vector method, the firmware rotates the local axis of each segment into the shared frame, then compares their directions.",
        ["align", "angle", "axes"],
      ),
      step(
        "Report the angle",
        "Parallel axes give zero degrees in this convention. As one segment bends away, the angle between the axes grows.",
        ["angle", "output", "angle"],
      ),
    ],
  }),
  "academic-matcher": defineBlueprint({
    question: "Can a search find an idea without matching the words?",
    intro:
      "A student types “robots learning from people.” A professor might describe that work as “imitation learning.” There’s only one word in common. How do you put that profile on the student’s shortlist?",
    source: {
      url: "https://github.com/Alienware2000/Academic-Matcher/blob/2c24b7493b32fd45fed8af0dc54dff48ae6207c8/scripts/search_faiss_cli.py#L151-L182",
      label: "Read the vector search",
    },
    summary:
      "I built a command-line tool to help students find Yale computer science faculty whose research overlaps with their interests. Each result includes text from the professor’s profile.",
    ownership:
      "I collected the faculty profiles, built a FAISS index, wrote the search CLI and added excerpts that let a student check the match.",
    caption:
      "An embedding represents a phrase as a list of numbers. I scale the lists to equal length so I can compare the directions they point in. Similar directions are a reason to read the excerpt. They say nothing about whether a lab is taking students.",
    trace: "Find a lab",
    example:
      "Watch the query become a point in the search index, then follow a match back to the faculty member’s own words.",
    grid: ["profiles index query", ". mapping results"],
    narrow: ["profiles query", "mapping index", "results ."],
    nodes: [
      built(
        "profiles",
        "book",
        "Faculty text",
        "Profile scraper",
        "I gather descriptions of faculty research and preserve the text and metadata behind each profile.",
      ),
      built(
        "query",
        "keyboard",
        "Student query",
        "Python CLI",
        "I encode the student’s phrase using the same embedding model as the profiles, then normalize the query vector.",
      ),
      built(
        "index",
        "graph",
        "Vector lookup",
        "FAISS",
        "The index searches normalized vectors by inner product. For these vectors that comparison gives cosine similarity.",
      ),
      built(
        "mapping",
        "records",
        "ID lookup",
        "Metadata",
        "I keep a map from index positions to profile records. The displayed professor and excerpt have to come from the same source as the match.",
      ),
      built(
        "results",
        "highlight",
        "Shortlist",
        "CLI excerpts",
        "The CLI shows profile details and research excerpts. Query terms are highlighted to help a student decide which profiles to read.",
      ),
    ],
    steps: [
      step(
        "Prepare the profiles",
        "Before a search, I embed the faculty descriptions and index their vectors. A separate mapping keeps each vector tied to its source.",
        ["profiles", "index", "vectors"],
      ),
      step(
        "Put the query in the same space",
        "The student’s phrase becomes a normalized vector. FAISS finds nearby descriptions, even when the wording differs.",
        ["query", "index", "query"],
      ),
      step(
        "Resolve the result IDs",
        "The index returns positions and scores. I map the positions back to the correct faculty records.",
        ["index", "mapping", "IDs"],
      ),
      step(
        "Make each match checkable",
        "The CLI shows excerpts from the retrieved profiles so the student can judge whether the connection is useful.",
        ["mapping", "results", "profiles"],
      ),
    ],
  }),
  "journal-ai": defineBlueprint({
    question: "If the rewrite fails, do you lose your entry?",
    intro:
      "Imagine spending twenty minutes writing and pressing Save just as the writing service goes down. I’d rather be able to reread the rough paragraph tomorrow than lose it while waiting for a nicer version.",
    source: {
      url: "https://github.com/Alienware2000/Journal.ai/blob/753bffcff91136d746b577cea46f53f7c8f83af0/src/app/api/entries/route.ts#L7-L35",
      label: "See how a failed rewrite is handled",
    },
    summary:
      "A journaling prototype that saves a rough entry alongside a suggested rewrite. If the writing service is unavailable, the original entry can still be saved.",
    ownership:
      "I built the entry form, rewrite and fallback paths, and storage through Prisma and Supabase Postgres.",
    caption:
      "The boundary of the fallback matters. I catch the error from the writing service and substitute a simple draft. The database still has to accept the entry before the app can say it’s saved.",
    trace: "Save a rough entry",
    example:
      "Follow one entry through a failed rewrite and a successful database write. See where the writer’s original survives.",
    grid: ["form route model", ". store draft"],
    narrow: ["form route", "draft model", "store ."],
    nodes: [
      built(
        "form",
        "book",
        "Entry form",
        "Next.js",
        "The writer types an entry. The form submits the source text to the entries route.",
      ),
      built(
        "route",
        "server",
        "Entries API",
        "Validation",
        "I check the incoming entry before attempting the optional rewrite. The original text stays available throughout the request.",
      ),
      part(
        "model",
        "neural",
        "Rewrite",
        "OpenAI",
        "The service can turn the original entry into a cleaner draft. A service error should not erase a person’s writing.",
      ),
      built(
        "draft",
        "sheet",
        "Draft choice",
        "Fallback",
        "I catch rewrite errors separately from storage errors. A simple draft based on the original text can replace an unavailable suggestion.",
      ),
      built(
        "store",
        "records",
        "Saved entry",
        "Prisma + Postgres",
        "I store the source and the draft together in Supabase Postgres. The page displays both versions after a successful save.",
      ),
    ],
    steps: [
      step(
        "Keep the original",
        "The entries route validates the submitted text before asking for a rewrite.",
        ["form", "route", "text"],
      ),
      step(
        "Request a suggestion",
        "The server asks the writing service for a draft. In this example that request fails.",
        ["route", "model", "prompt"],
      ),
      step(
        "Choose the fallback",
        "The rewrite error is caught. The handler can build a basic draft from the original text it kept.",
        ["model", "draft", "error"],
        ["route", "draft", "original"],
      ),
      step(
        "Save both versions",
        "Prisma writes the entry and the fallback draft to the database in one record. The writer can still see their own words.",
        ["draft", "store", "entry"],
      ),
    ],
  }),
  "imitation-learning": defineBlueprint({
    question: "What if the learner takes a slightly wider turn?",
    intro:
      "Imagine learning a course by watching someone drive straight down the middle. On your first try, you finish a bend near the edge. You’ve seen plenty of examples of staying in the middle. Have you seen anyone steer back?",
    summary:
      "Learning by trial and error can take a lot of attempts. Could a simulated agent learn what to do by watching a demonstration?",
    ownership:
      "I studied imitation learning in high school from 2021 to 2022. The example here illustrates the question I explored in simulation.",
    caption:
      "A small mistake changes the next example the learner has to handle. That’s how errors can compound. Testing one recorded decision at a time can miss trouble that only appears when the learner controls the whole run.",
    trace: "Learn from a demonstration",
    example:
      "Follow a single bend in this illustration. The last arrow brings back the view created by the learner’s own turn.",
    grid: ["example learn .", ". policy world"],
    narrow: ["example learn", "world policy"],
    nodes: [
      part(
        "example",
        "ghost",
        "Demonstration",
        "Example behavior",
        "A demonstration shows the learner what happened in a situation and what the demonstrator did next.",
      ),
      built(
        "learn",
        "neural",
        "Learning",
        "Deep learning",
        "The research question was how an agent could learn a behavior from examples and apply it in simulation.",
      ),
      built(
        "policy",
        "robot",
        "Learned policy",
        "Action choice",
        "A policy is a rule for picking an action from the situation the agent currently observes.",
      ),
      part(
        "world",
        "terrain",
        "Simulation",
        "Virtual world",
        "An action changes what the agent sees next. This is where a small difference from a demonstration can start to matter.",
      ),
    ],
    steps: [
      step(
        "Watch the example",
        "In this illustration the demonstrator turns at a bend. The learner has an example of what to do in that situation.",
        ["example", "learn", "example"],
      ),
      step(
        "Learn an action choice",
        "Training connects observations to actions. The result is a policy that the simulated agent can use on its own.",
        ["learn", "policy", "policy"],
      ),
      step(
        "Take a turn",
        "The learner acts in the simulation. Even a slightly different turn can put it somewhere the demonstrator never went.",
        ["policy", "world", "action"],
      ),
      step(
        "See what changed",
        "The updated observation comes back to the agent. It now has to choose again from the situation its own action created.",
        ["world", "policy", "view"],
      ),
    ],
  }),
};
