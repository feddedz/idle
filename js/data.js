/* Let There Be: static game content (tiers, projects, text). No logic here. */
(function (G) {
  const Game = (G.Game = G.Game || {});

  Game.PHASES = ["The Void", "The Stars", "The Worlds", "The Cities", "The Heavens"];

  /* Staff. Each one makes "effort", which the slider splits between lobbying (approval) and creating (things). */
  Game.TIERS = [
    { id: "quark",   name: "Quark",            plural: "Quarks",            base: 10,    growth: 1.15, eff: 1,      phase: 0, shape: "quark",   motion: "bounce", size: 6,
      blurb: "Small, charged, and terrible at staying still." },
    { id: "atom",    name: "Atom",             plural: "Atoms",             base: 150,   growth: 1.15, eff: 3.75,   phase: 0, shape: "atom",    motion: "bounce", size: 9,
      blurb: "Mostly empty space, like most meetings." },
    { id: "star",    name: "Starlet",          plural: "Starlets",          base: 2200,  growth: 1.15, eff: 18,     phase: 1, shape: "star",    motion: "sine",   size: 9,
      blurb: "A baby star. Very bright. Won't stop talking about it." },
    { id: "planet",  name: "Planet",           plural: "Planets",           base: 35000, growth: 1.15, eff: 88,     phase: 2, shape: "planet",  motion: "orbit",  size: 8,
      blurb: "Round, rocky, and somewhat damp." },
    { id: "life",    name: "Primordial Puddle", plural: "Primordial Puddles", base: 6e5, growth: 1.15, eff: 400,    phase: 2, shape: "life",    motion: "drift",  size: 8,
      blurb: "Warm, wet, and starting to have opinions." },
    { id: "civ",     name: "Tiny Civilization", plural: "Tiny Civilizations", base: 1e7, growth: 1.15, eff: 3000,  phase: 3, shape: "civ",     motion: "sway",   size: 9,
      blurb: "They will invent taxes within the week." },
    { id: "deity",   name: "Junior Deity",     plural: "Junior Deities",    base: 1.8e8, growth: 1.15, eff: 2e4,    phase: 4, shape: "deity",   motion: "sine",   size: 9,
      blurb: "Bright, motivated, and already wondering why they weren't invited." },
    { id: "multi",   name: "Spare Universe",   plural: "Spare Universes",   base: 3e9,  growth: 1.15, eff: 1.2e5,   phase: 4, shape: "multi",   motion: "drift",  size: 11,
      blurb: "For when the first one doesn't work out. (It never does.)" }
  ];

  /*
   * One-off projects.
   *  req:    { k: made>=, t: totalApproval>=, own: [tierId, n], has: projectId }
   *  effect: { type:'mult', target:'knock|charm|effort|clickKnock|clickCharm|<tierId>', value }
   *          { type:'unlock', tier }   { type:'end' }
   *  "knock" = creating, "charm" = lobbying (internal names).
   */
  Game.PROJECTS = [
    { id: "steady",   name: "Steadier Hand",           cost: 15,     req: { k: 5 },
      effect: { type: "mult", target: "clickKnock", value: 2 },
      text: "Fewer wobbles. More universe." },
    { id: "handshake", name: "Confident Handshake",    cost: 20,     req: { t: 10 },
      effect: { type: "mult", target: "clickCharm", value: 2 },
      text: "Firm, brief, and slightly damp. Management respects that." },
    { id: "overtime", name: "Overtime (Unpaid)",       cost: 90,     req: { k: 40 },
      effect: { type: "mult", target: "clickKnock", value: 3 },
      text: "Passion is just wages you don't get." },
    { id: "smile",    name: "Strategic Smile",         cost: 120,    req: { t: 100 },
      effect: { type: "mult", target: "clickCharm", value: 3 },
      text: "Teeth: visible. Eyes: dead. Perfect." },
    { id: "seminar",  name: "Quark Training Seminar",  cost: 200,    req: { own: ["quark", 3] },
      effect: { type: "mult", target: "quark", value: 2 },
      text: "You teach them 'strong force.' They hear 'strong feelings.'" },
    { id: "coffee",   name: "Break Room Coffee",       cost: 500,    req: { own: ["quark", 8] },
      effect: { type: "mult", target: "effort", value: 1.5 },
      text: "It's mostly warm and brown. It works." },
    { id: "atoms",    name: "Requisition: Atoms",      cost: 700,    req: { own: ["quark", 10] },
      effect: { type: "unlock", tier: "atom" },
      text: "Form 27-B, in triplicate. Attached: one quark in a tiny hat." },
    { id: "meeting",  name: "A Productive Meeting",    cost: 2000,   req: { own: ["atom", 2] },
      effect: { type: "mult", target: "effort", value: 2 },
      text: "It could have been an email. It was an email. It was also a meeting." },
    { id: "deck",     name: "Quarterly Slide Deck",    cost: 2500,   req: { t: 1500 },
      effect: { type: "mult", target: "charm", value: 2 },
      text: "Fourteen slides. One was a pie chart of pie." },
    { id: "retreat",  name: "Atom Bonding Retreat",    cost: 3500,   req: { own: ["atom", 4] },
      effect: { type: "mult", target: "atom", value: 2 },
      text: "Trust falls. Covalent ones." },
    { id: "physics",  name: "Laws of Physics (Draft)", cost: 4000,   req: { k: 3000 },
      effect: { type: "mult", target: "knock", value: 2 },
      text: "Version 0.3. Gravity still says 'TBD'." },
    { id: "stars",    name: "Requisition: Stars",      cost: 9000,   req: { own: ["atom", 6] },
      effect: { type: "unlock", tier: "star" },
      text: "Management: 'Make it bright.' You: 'How bright?' Management: 'Yes.'" },
    { id: "fusion",   name: "Mandatory Fusion Hours",  cost: 25000,  req: { own: ["star", 3] },
      effect: { type: "mult", target: "star", value: 2 },
      text: "Hydrogen in, light out. It's basically a smoothie." },
    { id: "mission",  name: "Corporate Mission Statement", cost: 30000, req: { t: 20000 },
      effect: { type: "mult", target: "charm", value: 2 },
      text: "\"We create.\" Seven words shorter than it should be." },
    { id: "snacks",   name: "Free Snacks Fridge",      cost: 60000,  req: { own: ["star", 6] },
      effect: { type: "mult", target: "effort", value: 2 },
      text: "Productivity up 40%. Fridge: empty by Tuesday." },
    { id: "planets",  name: "Requisition: Planets",    cost: 1.2e5,  req: { own: ["star", 5] },
      effect: { type: "unlock", tier: "planet" },
      text: "The brief said: round, solid, somewhat damp. That was the whole brief." },
    { id: "cmb",      name: "Cosmic Microwave Background", cost: 2.5e5, req: { k: 1e5 },
      effect: { type: "mult", target: "knock", value: 2 },
      text: "Leftover warmth from a meeting that ended 13 billion years ago." },
    { id: "gravity",  name: "Gravity: Final Draft",    cost: 3e5,    req: { own: ["planet", 3] },
      effect: { type: "mult", target: "planet", value: 2 },
      text: "Orbits now stable. Mostly. Please don't look at Mercury." },
    { id: "lifereq",  name: "Requisition: Life",       cost: 2e6,    req: { own: ["planet", 6] },
      effect: { type: "unlock", tier: "life" },
      text: "A warm puddle. A bolt of lightning. Somebody said, \"What could go wrong?\"" },
    { id: "evolution", name: "Evolution (Beta)",       cost: 5e6,    req: { own: ["life", 3] },
      effect: { type: "mult", target: "life", value: 2 },
      text: "Survival of the fittest. Survival of the weirdest also works." },
    { id: "branding", name: "Branding Workshop",       cost: 1e7,    req: { t: 5e6 },
      effect: { type: "mult", target: "charm", value: 2 },
      text: "The logo is a circle. Nobody understands why it cost this much." },
    { id: "civreq",   name: "Requisition: Civilization", cost: 4e7,  req: { own: ["life", 6] },
      effect: { type: "unlock", tier: "civ" },
      text: "They have fire. They have opinions about fire. They are already arguing." },
    { id: "agile",    name: "Agile Transformation",    cost: 6e7,    req: { own: ["civ", 1] },
      effect: { type: "mult", target: "effort", value: 2 },
      text: "Every day, a stand-up. Every stand-up, a sit-down. Nothing is stable." },
    { id: "taxes",    name: "Invent Taxes (Optional)", cost: 1.5e8,  req: { own: ["civ", 3] },
      effect: { type: "mult", target: "civ", value: 2 },
      text: "They figured it out in a week. Nobody had to teach them." },
    { id: "hubble",   name: "Hubble Constant (Rounded)", cost: 3e8,  req: { k: 1e9 },
      effect: { type: "mult", target: "knock", value: 2 },
      text: "Expanding slightly faster than planned. Nobody's saying anything." },
    { id: "deityreq", name: "Requisition: Junior Deities", cost: 6e8, req: { own: ["civ", 5] },
      effect: { type: "unlock", tier: "deity" },
      text: "They glow. They gossip. They've already started a book club about you." },
    { id: "policy",   name: "Divine Intervention Policy", cost: 1e9, req: { own: ["deity", 1] },
      effect: { type: "mult", target: "effort", value: 3 },
      text: "Page one: \"Don't.\" Pages two through ninety: how." },
    { id: "align",    name: "Stakeholder Alignment",   cost: 2e9,    req: { t: 1e9 },
      effect: { type: "mult", target: "charm", value: 3 },
      text: "Everyone agreed. Nobody knows on what." },
    { id: "miracle",  name: "Miracle Quota",           cost: 3e9,    req: { own: ["deity", 3] },
      effect: { type: "mult", target: "deity", value: 2 },
      text: "Three per quarter. Burning bushes count double." },
    { id: "heat",     name: "Heat Death (Scheduled)",  cost: 5e9,    req: { k: 1e10 },
      effect: { type: "mult", target: "knock", value: 2 },
      text: "Added to the calendar. A Tuesday, billions of years out. Tentative." },
    { id: "multireq", name: "Requisition: Spare Universes", cost: 1.2e10, req: { own: ["deity", 5] },
      effect: { type: "unlock", tier: "multi" },
      text: "\"Just in case.\" You file it under 'contingency.' It's the only thing in the building that is." },
    { id: "synergy",  name: "Cross-Universe Synergy",  cost: 5e10,   req: { own: ["multi", 3] },
      effect: { type: "mult", target: "multi", value: 2 },
      text: "Synergy: (n.) a word used when the numbers don't add up and everyone's tired." },
    { id: "prioritize", name: "Ruthless Prioritization", cost: 1e11, req: { k: 1e11 },
      effect: { type: "mult", target: "knock", value: 2 },
      text: "You cut everything that wasn't the universe. That includes lunch." },
    { id: "presence", name: "Executive Presence",      cost: 2e11,   req: { t: 1e11 },
      effect: { type: "mult", target: "charm", value: 2 },
      text: "You stand a bit taller. You say 'circle back.' They give you whatever." },
    { id: "final",    name: "Submit the Final Report", cost: 5e12,   req: { own: ["multi", 10], k: 5e12 },
      effect: { type: "end" },
      text: "Everything that exists, summarized in one page. Management has asked for it by Friday." }
  ];

  /* "Just created: …" lines, by phase. */
  Game.MADE = [
    ["a quark", "a very small spark", "an electron (borrowed)", "a gluon (sticky)", "a quantum of mild optimism", "a photon, running late"],
    ["a modest star", "a nebula, for ambiance", "a comet (decorative)", "a small sun, dimmed", "a pulsar, for rhythm", "a black hole (just the one)"],
    ["a planet, slightly damp", "a moon with no stated purpose", "an ocean, unlabeled", "a mountain range, to scale", "a tide", "a puddle that's thinking about it"],
    ["a tiny city", "a tax", "a sandwich", "a poorly planned highway", "a government (provisional)", "a mild disagreement about fire"],
    ["a galaxy", "a minor deity", "a spare universe", "an afterlife (basic tier)", "a miracle, scheduled", "a gap in the timeline"]
  ];

  /* Falling-thing shapes by phase (see visuals.js). */
  Game.THING_SHAPES = [
    ["dot", "quark", "atom"],
    ["sun", "comet", "star"],
    ["planet", "moon", "cell"],
    ["house", "tree", "building"],
    ["halo", "galaxy", "bubble"]
  ];

  /* Random ticker lines by phase. */
  Game.FLAVOR = [
    [
      "A quark waves at another quark. It's a start.",
      "Management is out of office. The out-of-office says 'out of office.'",
      "It is very dark in here. Somebody should do something about that.",
      "You put 'Create the universe' on your to-do list. Item three of three.",
      "Nothing exists yet, but somehow there are already meetings.",
      "The Void asks if you could keep it down. You haven't said anything."
    ],
    [
      "A star lights up. A second star says, 'I was going to do that.'",
      "Gravity is drawing things together. HR calls it 'team-building.'",
      "A comet streaks by. You note it as 'decorative.'",
      "Management drops by to say it looks 'a little dim.' It's a star.",
      "Somebody replied-all on the nebula. Again."
    ],
    [
      "A planet forms. It has a lot of questions about the weather.",
      "A moon drifts by. It's not sure what it's for. It's in good company.",
      "Rain falls for the first time. Nobody asked for it. Everybody loves it.",
      "A new mountain range appears. It was in the budget, apparently.",
      "Management wants to know why it's so wet. You say 'for later.'"
    ],
    [
      "A civilization invents the wheel. A second one invents a worse wheel and sells it.",
      "Somebody has invented a form for requesting forms. You didn't do that. You think.",
      "They've started a war about a river. The river doesn't care.",
      "A city skyline blinks into existence. A tiny person looks up and says, 'Hey!'",
      "They've begun writing things down. You're not sure how you feel about being quoted."
    ],
    [
      "Deities are circling back on something. Nobody knows what.",
      "A very large cat watches you from another dimension. Nobody asked it.",
      "You find a file named 'universe_FINAL_v7_FINAL.docx.' It is the universe.",
      "Management is holding a 'quick sync' about eternity. It's been three weeks.",
      "A spare universe wanders through the break room. It's rather confident."
    ]
  ];

  /* "Management is …" */
  Game.MOODS = [
    [0,     "Not looking"],
    [10,    "Mildly curious"],
    [100,   "Nodding slowly"],
    [1e3,   "Taking notes"],
    [1e4,   "Forwarding your emails to other people"],
    [1e5,   "Taking credit for the stars"],
    [1e6,   "Scheduling a 'quick sync'"],
    [1e8,   "Learning your name"],
    [1e10,  "Nervous"],
    [1e12,  "Asking if you're okay"]
  ];

  Game.MILESTONES = [
    [1,    "Something exists. It is small. It is yours."],
    [10,   "Ten things. Management glances up from their phone. Briefly. Wow."],
    [100,  "A hundred things. Someone has made a spreadsheet about them."],
    [1e3,  "A thousand things. The spreadsheet has tabs now."],
    [1e4,  "Ten thousand things. A new hire asks, 'Wait, who approved all this?' Nobody answers."],
    [1e5,  "A hundred thousand things. Reality has taken on a vaguely 'enterprise' feel."],
    [1e6,  "A million things. Somebody has put 'Chief Existence Officer' on a door. It's not your door."],
    [1e7,  "Ten million things. A rumor starts that you're 'a bit much.'"],
    [1e8,  "A hundred million things. You've started getting emails addressed to 'The Universe, c/o Intern.'"],
    [1e9,  "A billion things. Management asks if it can 'take it from here.' You say it's pretty far along."],
    [1e10, "Ten billion things. There's a plant in the break room now. You didn't make it. You're a little offended."],
    [1e11, "A hundred billion. The break room has become a rumor, then a place, then a world."],
    [1e12, "A trillion things. The report is nearly ready. You have a good feeling. Management does not."]
  ];

  /* Finale lines: [seconds, text] */
  Game.FINALE = [
    [0.2,  "You carry the finished universe down the hall to Management's desk."],
    [2.4,  "Management looks at it. Management looks at you."],
    [4.2,  "STAMP."],
    [6.0,  "APPROVED."],
    [8.0,  "Management smiles. No one has ever seen this."],
    [10.0, "\"Great work, Intern. Now: the other eleven.\""]
  ];
})(typeof window !== "undefined" ? window : globalThis);
