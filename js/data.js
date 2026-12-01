/* Knock It Off: static game content (tiers, projects, text). No logic here. */
(function (G) {
  const Cat = (G.Cat = G.Cat || {});

  Cat.PHASES = ["The Apartment", "The Neighborhood", "The City", "The Sky", "The Cosmos"];

  /* Things that produce "paw power". Mischief or charm, split by the slider. */
  Cat.TIERS = [
    { id: "kitten",  name: "Kitten",              plural: "Kittens",              base: 10,    growth: 1.15, eff: 1,      phase: 0, shape: "kitten",  motion: "bounce", size: 7,
      blurb: "Small. Loud. Gravity-curious." },
    { id: "tom",     name: "Alley Tom",           plural: "Alley Toms",           base: 150,   growth: 1.15, eff: 3.75,     phase: 1, shape: "tom",     motion: "bounce", size: 9,
      blurb: "Has seen things. Will knock them over." },
    { id: "cafe",    name: "Cat Café",            plural: "Cat Cafés",            base: 2200,  growth: 1.15, eff: 18,    phase: 2, shape: "cafe",    motion: "sway",   size: 9,
      blurb: "Humans pay to be ignored in a room full of cats." },
    { id: "pigeon",  name: "Pigeon Cabal",        plural: "Pigeon Cabals",        base: 35000, growth: 1.15, eff: 88,   phase: 3, shape: "pigeon",  motion: "sine",   size: 10,
      blurb: "Former enemies. Current business partners. Still pigeons." },
    { id: "station", name: "Orbital Cat Station", plural: "Orbital Cat Stations", base: 6e5,   growth: 1.15, eff: 650,  phase: 3, shape: "station", motion: "orbit",  size: 9,
      blurb: "Zero gravity. Infinite things to float away." },
    { id: "tabby",   name: "Cosmic Tabby",        plural: "Cosmic Tabbies",       base: 1e7,   growth: 1.15, eff: 6000,    phase: 4, shape: "tabby",   motion: "drift",  size: 12,
      blurb: "Roughly the size of a nebula. Roughly the mood of a cat." }
  ];

  /*
   * One-off projects.
   *  req:    { k: knocked>=, t: totalTreats>=, own: [tierId, n], has: projectId }
   *  effect: { type:'mult', target:'knock|charm|effort|clickKnock|clickCharm|<tierId>', value }
   *          { type:'unlock', tier }   { type:'end' }
   */
  Cat.PROJECTS = [
    { id: "paw",     name: "Weighted Paw",             cost: 15,     req: { k: 5 },
      effect: { type: "mult", target: "clickKnock", value: 2 },
      text: "A little heavier than it looks. Like you, according to the vet." },
    { id: "eyes",    name: "Larger Eyes",              cost: 20,     req: { t: 10 },
      effect: { type: "mult", target: "clickCharm", value: 2 },
      text: "You've been practicing in the toaster's reflection." },
    { id: "timing",  name: "3 A.M. Timing",            cost: 90,     req: { k: 40 },
      effect: { type: "mult", target: "clickKnock", value: 3 },
      text: "Nothing is knocked louder than a glass at 3 A.M." },
    { id: "blink",   name: "The Slow Blink",           cost: 120,    req: { t: 100 },
      effect: { type: "mult", target: "clickCharm", value: 3 },
      text: "Trust is built one half-closed eyelid at a time." },
    { id: "mentor",  name: "Kitten Mentorship",        cost: 200,    req: { own: ["kitten", 3] },
      effect: { type: "mult", target: "kitten", value: 2 },
      text: "You teach them everything you know. They only learn the knocking." },
    { id: "tuna",    name: "Tuna Incentive Plan",      cost: 500,    req: { own: ["kitten", 8] },
      effect: { type: "mult", target: "effort", value: 1.5 },
      text: "Benefits include dental. (There is no dental.)" },
    { id: "window",  name: "Open Window, Accidentally", cost: 700,   req: { own: ["kitten", 10] },
      effect: { type: "unlock", tier: "tom" },
      text: "The window was open. Was. The screen is in the garden now." },
    { id: "zoomies", name: "Scheduled Zoomies",        cost: 2000,   req: { own: ["tom", 2] },
      effect: { type: "mult", target: "effort", value: 2 },
      text: "Every night, 2:47 A.M. Calendar invite sent. Nobody accepted. It happens anyway." },
    { id: "guilt",   name: "Guilt-Trip Marketing",     cost: 2500,   req: { t: 1500 },
      effect: { type: "mult", target: "charm", value: 2 },
      text: "\"I haven't eaten in HOURS.\" (It is 6:05. You ate at 6:00.)" },
    { id: "tomunion", name: "Tom Cat Union",           cost: 3500,   req: { own: ["tom", 4] },
      effect: { type: "mult", target: "tom", value: 2 },
      text: "Collective bargaining. Collective yowling. Mostly the yowling." },
    { id: "gravity", name: "Gravity Is a Suggestion",  cost: 4000,   req: { k: 3000 },
      effect: { type: "mult", target: "knock", value: 2 },
      text: "Newton was probably a dog person." },
    { id: "cafe",    name: "Café License",             cost: 9000,   req: { own: ["tom", 6] },
      effect: { type: "unlock", tier: "cafe" },
      text: "Humans will pay to sit in a room while you ignore them. Genius." },
    { id: "naps",    name: "Mandatory Napping Hours",  cost: 25000,  req: { own: ["cafe", 3] },
      effect: { type: "mult", target: "cafe", value: 2 },
      text: "Productivity down 100%. Morale up 100%. Math checks out." },
    { id: "face",    name: "Resting Judgment Face",    cost: 30000,  req: { t: 20000 },
      effect: { type: "mult", target: "charm", value: 2 },
      text: "People tip better when they feel evaluated." },
    { id: "catnip",  name: "Catnip Futures",           cost: 60000,  req: { own: ["cafe", 6] },
      effect: { type: "mult", target: "effort", value: 2 },
      text: "Volatile market. Smells great." },
    { id: "pigeon",  name: "Pigeon Diplomacy",         cost: 1.2e5,  req: { own: ["cafe", 5] },
      effect: { type: "unlock", tier: "pigeon" },
      text: "They coo at you. You pretend to be offended. A fragile peace built on crumbs." },
    { id: "tension", name: "Surface Tension",          cost: 2.5e5,  req: { k: 1e5 },
      effect: { type: "mult", target: "knock", value: 2 },
      text: "Everything has an edge. You have simply found them all." },
    { id: "nudgers", name: "Wing-Mounted Nudgers",     cost: 3e5,    req: { own: ["pigeon", 3] },
      effect: { type: "mult", target: "pigeon", value: 2 },
      text: "Slightly aerodynamic. Mostly spiteful." },
    { id: "station", name: "Launch a Cat Into Orbit",  cost: 2e6,    req: { own: ["pigeon", 6] },
      effect: { type: "unlock", tier: "station" },
      text: "\"For science.\" The science is that it fits." },
    { id: "zerog",   name: "Zero-G Zoomies",           cost: 5e6,    req: { own: ["station", 3] },
      effect: { type: "mult", target: "station", value: 2 },
      text: "No friction means no stopping. Please send help. Or snacks." },
    { id: "purr",    name: "Intergalactic Purr",       cost: 1e7,    req: { t: 5e6 },
      effect: { type: "mult", target: "charm", value: 2 },
      text: "Resonates at the exact frequency of 'oh, fine, you can have it.'" },
    { id: "tabby",   name: "Achieve Cat-sciousness",   cost: 4e7,    req: { own: ["station", 6] },
      effect: { type: "unlock", tier: "tabby" },
      text: "A tabby the size of a nebula yawns. The stars flinch." },
    { id: "qzoom",   name: "Quantum Zoomies",          cost: 6e7,    req: { own: ["tabby", 1] },
      effect: { type: "mult", target: "effort", value: 2 },
      text: "The cat is both on the table and off it. Mostly off." },
    { id: "loaf",    name: "Astral Loaf Position",     cost: 1.5e8,  req: { own: ["tabby", 3] },
      effect: { type: "mult", target: "tabby", value: 2 },
      text: "Paws tucked. Eyes narrowed. Spacetime holds very still." },
    { id: "horizon", name: "Event Horizon Edging",     cost: 3e8,    req: { k: 1e9 },
      effect: { type: "mult", target: "knock", value: 2 },
      text: "You nudge the edge of everything. Slowly. While looking right at it." },
    { id: "spite",   name: "The Spite Engine",         cost: 1e9,    req: { own: ["tabby", 6] },
      effect: { type: "mult", target: "effort", value: 3 },
      text: "It runs on grudges. You have plenty. You have all of them." },
    { id: "stare",   name: "The Long Stare",           cost: 2e9,    req: { t: 1e9 },
      effect: { type: "mult", target: "charm", value: 3 },
      text: "Eye contact. No blinking. Reality gives you the thing." },
    { id: "entropy", name: "Entropy, But Smug",        cost: 5e9,    req: { k: 1e10 },
      effect: { type: "mult", target: "knock", value: 3 },
      text: "Everything falls apart. You were holding nothing. You were simply nearby." },
    { id: "table",   name: "Knock the Universe Off the Table", cost: 2e11, req: { own: ["tabby", 10], k: 4e11 },
      effect: { type: "end" },
      text: "It has been sitting there. Right at the edge. This whole time. Looking at you." }
  ];

  /* Things you can knock, by phase. */
  Cat.KNOCKS = [
    ["a mug", "a houseplant", "the TV remote", "a glass of water", "a candle", "a very expensive vase", "a phone charger", "a framed photo", "somebody's keys", "a stack of mail"],
    ["a recycling bin", "a garden gnome", "a mailbox flag", "a bicycle", "a flowerpot on a stranger's porch", "a lawn chair", "a wind chime", "the neighbor's sprinkler"],
    ["a traffic cone", "a street sign", "a parking meter", "a hot dog cart", "a billboard", "a manhole cover", "a bus stop bench", "a small bridge"],
    ["a weather balloon", "a drone", "a cloud (briefly)", "a satellite", "a parade blimp", "a commercial jet (it's fine)", "the ISS antenna"],
    ["a moon", "a minor planet", "a star cluster", "a comet", "a ringed planet", "one of Saturn's other rings", "a galaxy, gently"]
  ];

  /* Falling object shapes per phase, drawn by visuals.js */
  Cat.KNOCK_SHAPES = [
    ["mug", "plant", "book", "vase", "candle"],
    ["bin", "mailbox", "pot"],
    ["cone", "sign", "building"],
    ["balloon", "sat", "cloud"],
    ["moon", "planet", "star"]
  ];

  /* Random ticker lines by phase. */
  Cat.FLAVOR = [
    [
      "The human is looking for their glasses. They are on the floor. You know why.",
      "Somewhere, a mug is thinking about its choices.",
      "You maintain eye contact the entire time. That's the important part.",
      "The sun moves across the floor. You move across the sun. Nobody wins.",
      "A box arrives. The box is better than what was in it.",
      "The human says, \"Why do you do this?\" You have no notes."
    ],
    [
      "A neighbor waves. You file it under 'tolerated'.",
      "A dog barks. Statistically, this is a compliment.",
      "A man asks his wife whether a cat can be 'feral and well-informed.' It can.",
      "The block is starting to feel small.",
      "Three strays are now referring to you as 'boss.' You haven't corrected them."
    ],
    [
      "Rent is due. You have no rent. You have a throne and a rotating cast of lesser cats.",
      "City council has asked you to 'please stop.' You have placed the letter on the floor.",
      "A tourist photographs you. Your fee is $0 and a small piece of chicken.",
      "The mayor's phone is ringing. It is on the floor now. You made sure.",
      "The pigeons are watching. They seem to be taking notes."
    ],
    [
      "From up here, the city looks like a shelf. You have thoughts.",
      "A pigeon salutes. It is unclear if it is joking.",
      "Air traffic control asks you to stay off the radio. You step on the radio.",
      "The horizon is a very long edge. Everything is.",
      "A cloud passes by. You decide not to take it personally."
    ],
    [
      "It is very quiet out here. Perfect for things falling.",
      "A star flickers. You were just checking.",
      "Time has no meaning, only mass, and you are very concerned about the mass.",
      "Somewhere, a human is still looking for their glasses.",
      "The universe is a table. You have noticed. It has noticed that you have noticed."
    ]
  ];

  Cat.MOODS = [
    [0,     "Unaware"],
    [10,    "Mildly concerned"],
    [100,   "Sighing audibly"],
    [1e3,   "Googling 'is my cat okay'"],
    [1e4,   "Has stopped buying nice things"],
    [1e5,   "Negotiating with the cat"],
    [1e6,   "Has left the chat"],
    [1e8,   "Replaced by a plant (you knocked it too)"],
    [1e10,  "Legally a piece of furniture"],
    [1e12,  "Observing from another dimension"]
  ];

  Cat.MILESTONES = [
    [1,    "You knocked something off a surface. It made a noise. You made a note."],
    [10,   "Ten things. A single glance from the human. You have never been prouder."],
    [100,  "A hundred. The human's weekend is now 'organizing the floor.'"],
    [1e3,  "A thousand. The floor has filed a complaint, in a way. It is a floor, so it has not."],
    [1e4,  "Ten thousand. The Neighborhood Watch has a file on you. The file is just a drawing of a cat."],
    [1e5,  "A hundred thousand. Gravity has started to resent you personally."],
    [1e6,  "One million. A museum has requested a 'before and after.' There is no 'before.'"],
    [1e7,  "Ten million. You can no longer tell if the shelf is real. You knock it anyway."],
    [1e8,  "A hundred million. Economists blame you. You are not wrong."],
    [1e9,  "One billion. Entire languages now have a word for 'the sound.'"],
    [1e10, "Ten billion. You're no longer a cat. You are a weather system, with whiskers."],
    [1e11, "A hundred billion. Only one thing left that hasn't been knocked. It is very large. It is very polite about it."]
  ];

  Cat.FINALE = [
    [0.2,  "You walk slowly toward the edge of everything."],
    [2.2,  "You do not rush. A cat never rushes. A cat simply arrives."],
    [4.4,  "You look at the Universe. The Universe looks at you."],
    [5.6,  "One paw."],
    [8.0,  "It falls."],
    [10.0, "…"]
  ];
})(typeof window !== "undefined" ? window : globalThis);
