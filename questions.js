export const subjects = [
  {
    name: "Mathematics",
    short: "Math",
    icon: "✚",
    color: "mint",
    topics: "Numbers · Patterns · Problem solving",
  },
  {
    name: "Science",
    short: "Science",
    icon: "⚗",
    color: "lilac",
    topics: "Plants · Matter · The world around us",
  },
  {
    name: "English",
    short: "English",
    icon: "Aa",
    color: "peach",
    topics: "Words · Grammar · Reading",
  },
];

const science = [
  [
    "Which part of a plant takes in water from the soil?",
    ["Roots", "Flowers", "Fruit", "Leaves"],
    "Roots absorb water from the soil.",
  ],
  [
    "Which of these is a living thing?",
    ["Butterfly", "Pencil", "Stone", "Bottle"],
    "A butterfly grows, breathes and reproduces.",
  ],
  [
    "What change turns ice into water?",
    ["Melting", "Freezing", "Condensing", "Burning"],
    "Ice melts when it gains enough heat to become liquid water.",
  ],
  [
    "Which organ pumps blood through your body?",
    ["Heart", "Stomach", "Lungs", "Brain"],
    "The heart pumps blood through a network of blood vessels.",
  ],
  [
    "Why does a shadow form?",
    [
      "An object blocks light",
      "Light bends around Earth",
      "Air gets colder",
      "The object produces light",
    ],
    "A shadow forms where an opaque object blocks light from reaching a surface.",
  ],
  [
    "Which method separates sand from water?",
    ["Filtration", "Melting", "Freezing", "Magnetism"],
    "A filter traps sand particles while the water passes through.",
  ],
  [
    "What do green plants release during photosynthesis?",
    ["Oxygen", "Salt", "Sand", "Iron"],
    "Green plants use light energy to make sugars and release oxygen.",
  ],
  [
    "Which change can usually be reversed by cooling?",
    ["Melting wax", "Burning paper", "Cooking rice", "Rusting iron"],
    "Melted wax becomes solid again when it cools.",
  ],
];
const english = [
  [
    "Which word names an animal?",
    ["Tiger", "Jump", "Blue", "Quickly"],
    "Tiger names an animal, so it is a noun.",
  ],
  [
    "What is the plural of box?",
    ["Boxes", "Boxs", "Boxies", "Box"],
    "Add -es to form the plural of box.",
  ],
  [
    "Which word is a verb in “Ria reads a book”?",
    ["Reads", "Ria", "A", "Book"],
    "Reads tells us what Ria does.",
  ],
  [
    "Choose the past tense of bring.",
    ["Brought", "Bringed", "Brung", "Brings"],
    "Bring is irregular. Its past tense is brought.",
  ],
  [
    "Which word describes the noun in “a bright lamp”?",
    ["Bright", "Lamp", "A", "The"],
    "Bright is an adjective that describes the lamp.",
  ],
  [
    "Choose the conjunction in “I ran because I was late.”",
    ["Because", "Ran", "Late", "Was"],
    "Because joins two clauses and introduces a reason.",
  ],
  [
    "Which sentence uses the correct pronoun?",
    [
      "She and I walked home.",
      "Her and me walked home.",
      "Me and she walked home.",
      "Her and I walks home.",
    ],
    "She and I are subject pronouns.",
  ],
  [
    "Which word is an adverb in “The bird flew swiftly”?",
    ["Swiftly", "Bird", "Flew", "The"],
    "Swiftly tells us how the bird flew.",
  ],
];

export function makeQuestions(subject, grade, level, seed, count = 5) {
  return Array.from({ length: count }, (_, index) => {
    let prompt, options, explanation;
    if (subject === "Mathematics") {
      const a =
        grade + 2 + (seed % (grade * 3 + 3)) + index;
      const b = 2 + ((index + seed) % (grade + 1));
      const multiply = grade >= 3 && (level === "Challenge" || index % 2);
      const subtract = !multiply && grade >= 2 && index % 3 === 1;
      const answer = multiply ? a * b : subtract ? a - b : a + b;
      const sign = multiply ? "×" : subtract ? "−" : "+";
      prompt = "What is " + a + " " + sign + " " + b + "?";
      let result = answer;
      if (index % 5 === 2 && grade >= 3) {
        prompt =
          "Share " +
          a * b +
          " pencils equally among " +
          b +
          " children. How many does each get?";
        result = a;
        explanation =
          a * b + " ÷ " + b + " = " + a + ". Multiply to check your answer.";
      } else if (index % 5 === 3 && grade >= 4) {
        prompt =
          "What is the perimeter of a rectangle measuring " +
          a +
          " cm by " +
          b +
          " cm?";
        result = 2 * (a + b);
        explanation =
          "Add both lengths and both widths: 2 × (" +
          a +
          " + " +
          b +
          ") = " +
          result +
          " cm.";
      } else if (index % 5 === 4 && grade >= 3) {
        prompt = "What is one half of " + a * 2 + "?";
        result = a;
        explanation = "Two equal groups of " + a + " make " + a * 2 + ".";
      }
      options = [result, result + 1, Math.max(0, result - 1), result + 3].map(
        String,
      );
      explanation ??= multiply
        ? b + " groups of " + a + " make " + answer + "."
        : subtract
          ? "Start at " +
            a +
            " and take away " +
            b +
            ". You are left with " +
            answer +
            "."
          : "Start at " +
            a +
            " and count forward " +
            b +
            " places to reach " +
            answer +
            ".";
    } else {
      const bank = subject === "Science" ? science : english;
      const offset = Math.min(
        3,
        Math.floor((grade - 1) / 2) + Number(level === "Challenge"),
      );
      [prompt, options, explanation] =
        bank[
          (offset * 3 +
            ((index + seed) % Math.min(bank.length - offset * 3, 11 + grade))) %
            bank.length
        ];
    }
    const answer = options[0];
    const rotation = (seed + index) % 4;
    return {
      prompt,
      answer,
      explanation,
      options: [...options.slice(rotation), ...options.slice(0, rotation)],
    };
  });
}

export const units = [
  [
    "Mathematics",
    "Place value",
    "A digit changes value with its position. In 352, the 3 represents 300, the 5 represents 50 and the 2 represents 2.",
    "Write 407 as 400 + 7. The zero holds the tens place.",
  ],
  [
    "Mathematics",
    "Equal groups",
    "Multiplication counts equal groups. Division shares a total equally or finds the number of groups.",
    "Four boxes with six pencils each hold 24 pencils. Sharing 24 pencils among four friends gives each friend six.",
  ],
  [
    "Mathematics",
    "Fractions",
    "The denominator tells how many equal parts make a whole. The numerator counts the parts you have.",
    "Cut a rectangle into eight equal strips. Shade four. Four eighths covers the same area as one half.",
  ],
  [
    "Mathematics",
    "Perimeter",
    "Perimeter is the distance around a shape. Add the lengths of all the sides using the same unit.",
    "A garden measuring 6 m by 3 m needs 6 + 3 + 6 + 3 = 18 m of fencing.",
  ],
  [
    "Science",
    "Plant systems",
    "Roots absorb water and minerals. The stem carries water to leaves, where sunlight helps the plant make food.",
    "A celery stalk placed in coloured water develops coloured lines along its stem. These show the paths water takes.",
  ],
  [
    "Science",
    "The water cycle",
    "Sunlight warms water and it evaporates. Cooling turns water vapour into droplets through condensation. Droplets can fall as rain.",
    "Drops on the outside of a cold bottle come from water vapour in the surrounding air.",
  ],
  [
    "Science",
    "Forces and motion",
    "A push or pull can change speed or direction. Friction acts against sliding. Gravity pulls objects towards Earth.",
    "A rolling ball slows sooner on a rough carpet than on a smooth floor because the carpet resists its motion more.",
  ],
  [
    "Science",
    "Food chains",
    "Plants make food using sunlight. Consumers get energy by eating plants or animals. Decomposers return nutrients to soil.",
    "In a field, grass feeds a grasshopper. A frog eats the grasshopper. The energy originally came from sunlight.",
  ],
  [
    "English",
    "Parts of speech",
    "A noun names something. A verb describes an action or state. An adjective describes a noun and an adverb can describe a verb.",
    "In “The tiny bird sings softly”, bird is a noun, tiny is an adjective, sings is a verb and softly is an adverb.",
  ],
  [
    "English",
    "Tenses",
    "Verb tense tells when something happens. Regular verbs often take -ed in the past. Irregular verbs change in other ways.",
    "Today I walk and I sing. Yesterday I walked and I sang. Tomorrow I will walk and I will sing.",
  ],
  [
    "English",
    "Reading for clues",
    "An inference combines evidence from a passage with what you already know. Ask which detail supports your idea.",
    "“Mira shook out her umbrella and left muddy shoes at the door.” The wet umbrella and mud suggest rain.",
  ],
  [
    "English",
    "Sentence building",
    "A complete sentence expresses a complete thought. Conjunctions connect ideas. Because introduces a reason, while but introduces a contrast.",
    "“I took a jacket because it was cold.” The second part explains the reason for taking a jacket.",
  ],
];
const newScience = [
  [
    "Which sense organ helps us hear?",
    "Ear",
    "Nose",
    "Eye",
    "Tongue",
    "The ear detects sound vibrations.",
  ],
  [
    "Which object gives off its own light?",
    "Sun",
    "Moon",
    "Mirror",
    "Book",
    "The Sun produces light. The Moon reflects it.",
  ],
  [
    "Which body part helps a fish breathe underwater?",
    "Gills",
    "Fins",
    "Tail",
    "Scales",
    "Gills take oxygen from water.",
  ],
  [
    "What is a baby frog called?",
    "Tadpole",
    "Cub",
    "Chick",
    "Calf",
    "A tadpole grows legs as it develops into a frog.",
  ],
  [
    "Which material attracts a magnet?",
    "Iron",
    "Wood",
    "Paper",
    "Rubber",
    "Iron is a magnetic metal.",
  ],
  [
    "What carries water from roots towards leaves?",
    "Stem",
    "Petal",
    "Seed",
    "Fruit",
    "Tubes inside the stem transport water.",
  ],
  [
    "What changes liquid water into vapour?",
    "Evaporation",
    "Freezing",
    "Melting",
    "Condensation",
    "Water gains energy and changes into a gas.",
  ],
  [
    "What pulls a falling apple towards Earth?",
    "Gravity",
    "Friction",
    "Sound",
    "Light",
    "Gravity attracts objects towards Earth.",
  ],
  [
    "Which planet is closest to the Sun?",
    "Mercury",
    "Mars",
    "Venus",
    "Earth",
    "Mercury moves in the innermost orbit.",
  ],
  [
    "Which gas do humans need to breathe?",
    "Oxygen",
    "Helium",
    "Hydrogen",
    "Neon",
    "Cells use oxygen to release energy from food.",
  ],
  [
    "Which is a renewable energy source?",
    "Sunlight",
    "Coal",
    "Petrol",
    "Natural gas",
    "Sunlight is naturally replenished.",
  ],
  [
    "Which force slows a sliding book?",
    "Friction",
    "Magnetism",
    "Light",
    "Heat",
    "Friction resists motion between touching surfaces.",
  ],
  [
    "What forms droplets on a cold glass?",
    "Condensation",
    "Boiling",
    "Melting",
    "Filtration",
    "Water vapour in the air cools into liquid drops.",
  ],
  [
    "Which organism is a producer?",
    "Grass",
    "Rabbit",
    "Frog",
    "Hawk",
    "Grass makes its own food through photosynthesis.",
  ],
  [
    "Which organ helps us breathe?",
    "Lungs",
    "Stomach",
    "Kidney",
    "Heart",
    "Lungs exchange oxygen and carbon dioxide.",
  ],
  [
    "What causes day and night?",
    "Earth rotating",
    "Ocean tides",
    "The Moon spinning",
    "Cloud movement",
    "Different parts of Earth face the Sun as Earth spins.",
  ],
  [
    "Which substance dissolves in water?",
    "Salt",
    "Sand",
    "Chalk dust",
    "Oil",
    "Salt spreads through water to form a solution.",
  ],
  [
    "Which is an electrical insulator?",
    "Rubber",
    "Copper",
    "Aluminium",
    "Iron",
    "Rubber resists the flow of electricity.",
  ],
];
const newEnglish = [
  [
    "Choose the opposite of tall.",
    "Short",
    "Wide",
    "High",
    "Long",
    "Short describes a smaller height.",
  ],
  [
    "Which word rhymes with light?",
    "Night",
    "Late",
    "Little",
    "Leaf",
    "Light and night end in the same sound.",
  ],
  [
    "Choose the correct word. “I saw ___ elephant.”",
    "an",
    "a",
    "am",
    "are",
    "Elephant starts with a vowel sound.",
  ],
  [
    "Complete “Two ___ are playing.”",
    "children",
    "child",
    "childs",
    "childes",
    "Children is the irregular plural of child.",
  ],
  [
    "Which sentence asks a question?",
    "Where is Tara?",
    "Tara is here.",
    "Come here.",
    "What a day!",
    "Where asks for a location.",
  ],
  [
    "Which word means the same as happy?",
    "Glad",
    "Angry",
    "Tired",
    "Worried",
    "Glad and happy both express joy.",
  ],
  [
    "Choose the correct verb. “He ___ to school daily.”",
    "walks",
    "walk",
    "walking",
    "have walked",
    "He takes walks in the simple present.",
  ],
  [
    "Which is a proper noun?",
    "Pune",
    "city",
    "garden",
    "river",
    "Pune names a particular city.",
  ],
  [
    "Choose the past tense of go.",
    "Went",
    "Goed",
    "Gone",
    "Goes",
    "Go changes to went in the simple past.",
  ],
  [
    "Complete “The keys are ___ the table.”",
    "on",
    "slowly",
    "because",
    "but",
    "On describes where the keys are.",
  ],
  [
    "Which word joins contrasting ideas?",
    "But",
    "Because",
    "So",
    "And",
    "But signals that the next idea contrasts with the first.",
  ],
  [
    "“The road was wet. Ana folded her umbrella.” What probably happened?",
    "It rained",
    "It snowed indoors",
    "A race began",
    "The sun set",
    "Both the wet road and umbrella suggest rain.",
  ],
  [
    "Which word is a possessive pronoun?",
    "Mine",
    "Me",
    "My",
    "I",
    "Mine replaces a noun phrase to show ownership.",
  ],
  [
    "Which word contains a prefix meaning “again”?",
    "Rewrite",
    "Unkind",
    "Careless",
    "Helpful",
    "Re- means again. Rewrite means write again.",
  ],
  [
    "Choose the correct future form. “We ___ tomorrow.”",
    "will leave",
    "left",
    "have left",
    "were leaving",
    "Will leave describes a future action.",
  ],
  [
    "What is the subject in “The little fox ran home”?",
    "The little fox",
    "Ran",
    "Home",
    "Ran home",
    "The subject tells who performed the action.",
  ],
  [
    "Choose the correct comparative form of good.",
    "Better",
    "Best",
    "Gooder",
    "More good",
    "Better compares two things. Best is the superlative.",
  ],
  [
    "Which sentence uses a simile?",
    "Her smile was like sunshine.",
    "The sun rose.",
    "She smiled.",
    "The room was warm.",
    "A simile compares things using like or as.",
  ],
];
function expand(rows) {
  return rows.map(([q, a, b, c, d, e]) => [q, [a, b, c, d], e]);
}
science.push(...expand(newScience));
english.push(...expand(newEnglish));
