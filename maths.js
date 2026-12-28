// The row maps select a skill for each edition, independent of display language.
const maps = {
  0: "position solid count ten add add length tens pattern day groups money data",
  1: "groups solid tens shape line add length share time money data",
  2: "data solid tens add shape tens money share tens groups capacity sub time pattern",
  20: "roman tens add groups fraction angle circle factor decimal time length area solid data pattern equation",
  40: "size position position day count size count count count count count count count count count zero compare compare add sub ten tens tens tens money tens tens tens tens tens tens tens tens hundred add add pattern position shape length length length length weight length position day pattern length week data",
  41: "shape solid line shape tens tens groups count tens tens pattern add add add zero add sub sub sub calendar compare compare compare tens ordinal data add add sub money length weight capacity data pattern groups groups add",
  42: "shape tens add sub groups money length pattern symmetry add sub groups share time calendar fraction data",
  43: "shape tens add sub groups share money time sub fraction length area groups share data pattern",
  53: "solid position pattern tens fraction length data weight groups compare symmetry time add data",
  54: "add fraction angle sub length decimal pattern capacity groups symmetry area time length map data",
};
maps[3] = maps[53];
maps[4] = maps[54];
const fixed = {
  position:
    "Position words tell us where something is compared with another object.|If a ball is under a chair, the chair is above it.|A cup is on a tray. What is below the cup?|Tray|Sky|Ceiling",
  size: "Compare objects along one feature at a time.|A football is larger than a marble.|Which could fit in a matchbox?|A pea|A bus|A bicycle",
  solid:
    "A solid has length, width and height.|A dice cube has six flat square faces.|Which object has no flat face?|Sphere|Cube|Cuboid",
  shape:
    "Look at the straight sides and corners of a flat shape.|A triangle has three sides and three corners.|Which shape has four equal straight sides and four right angles?|Square|Circle|Triangle",
  line: "A straight line can run in different directions.|A standing pole is vertical. A level shelf is horizontal.|Which line runs straight up and down?|Vertical|Horizontal|Slanting",
  day: "Put events in the order in which they happen.|You put on socks before you put on shoes.|Which comes first in a day?|Morning|Afternoon|Evening",
  week: "A week has seven days that repeat in order.|Monday comes just after Sunday.|Which day comes just after Wednesday?|Thursday|Tuesday|Saturday",
  calendar:
    "A year has twelve months. Months have different numbers of days.|April has 30 days and May has 31.|Which month follows August?|September|July|October",
  ordinal:
    "An ordinal number tells position in a line.|The child after the first is second.|Which place comes just after third?|Fourth|Second|First",
  symmetry:
    "A mirror line splits a shape into matching halves.|A square has two diagonal folds and two centre folds.|How many lines of symmetry does a non-square rectangle have?|2|4|1",
  roman:
    "In Roman numerals, I is one, V is five and X is ten. A smaller I before V means subtract one.|XIV represents ten plus four.|Which numeral means sixteen?|XVI|XIV|XIX",
  angle:
    "One complete turn measures 360 degrees.|A half turn measures 180 degrees.|How many degrees are in a quarter turn?|90|45|120",
  circle:
    "The radius joins the centre to the circle. The diameter goes across the centre.|A radius of 2 cm gives a diameter of 4 cm.|A radius of 5 cm gives what diameter?|10 cm|5 cm|25 cm",
  zero: "Zero means there are no objects left.|There were three birds. All three flew away.|How many birds remain?|0|1|3",
  ten: "Two groups can together make ten.|Six dots and four dots make ten.|How many more than seven make ten?|3|2|4",
  hundred:
    "Ten groups of ten make one hundred.|Nine tens make 90. Add one more ten to reach 100.|Which number comes after 99?|100|98|90",
};
export function numberGuide(i, j, g, attempt = 0) {
  const skill = maps[i]?.split(" ")[j];
  if (!skill) return;
  const seed = i * 37 + j * 13 + attempt * 19;
  function make(k) {
    const s = seed + k,
      x = 2 + (s % 4),
      y = 1 + ((Math.floor(s / 4) + s * 3) % 4);
    const a =
      g === 1
        ? x
        : g === 2
          ? 10 + x
          : g === 3
            ? 30 + x
            : g === 4
              ? 130 + x
              : 350 + x;
    const b = g === 1 ? Math.min(y, a) : g === 2 ? y + 2 : y + 11;
    const z =
      i === 40 && j >= 25 && j <= 32
        ? (j - 23) * 10 + x
        : i === 40 && j === 22
          ? 10 + x
          : g <= 2
            ? 10 * x + y
            : g === 3
              ? 100 * x + 10 * y + 2
              : 1000 * x + 10 * y + 3;
    const n = i === 40 && j >= 6 && j < 15 ? j - 5 : x;
    const cases = {
      count: [
        "Touch each object once as you count. The last number gives the total.",
        "How many dots? " + "● ".repeat(n),
        n,
        "Match one number to each dot.",
      ],
      tens: [
        "Read a number in groups of hundreds, tens and ones. Ten ones make a ten.",
        "How many full tens are in " + z + "?",
        Math.floor(z / 10),
        "Set aside the " +
          (z % 10) +
          " loose ones. Count the remaining groups of ten.",
      ],
      add: [
        "Join two groups and count on from the larger number.",
        a + " shells and " + b + " more make how many?",
        a + b,
        "Start at " + a + " and count on " + b + " steps.",
      ],
      sub: [
        "Subtraction finds what remains after a group is taken away.",
        a + " leaves are on a branch. " + b + " fall. How many remain?",
        a - b,
        "Count back " + b + " steps from " + a + ".",
      ],
      compare: [
        "On a number line, the greater number is farther to the right.",
        "Which is greatest among " +
          a +
          ", " +
          (a + 1) +
          " and " +
          (a - 1) +
          "?",
        a + 1,
        "Choose the last number you reach when counting up.",
        a,
        a - 1,
      ],
      groups: [
        "Each equal group adds the same amount.",
        "There are " +
          x +
          " packets of " +
          (g <= 2 ? 2 : y + 2) +
          " pencils. How many pencils?",
        x * (g <= 2 ? 2 : y + 2),
        "Add " + (g <= 2 ? 2 : y + 2) + " once for each packet.",
      ],
      share: [
        "Division shares a total into equal groups.",
        "Share " +
          x * (y + 1) +
          " beads equally among " +
          x +
          " children. How many each?",
        y + 1,
        "Find the number that times " + x + " gives " + x * (y + 1) + ".",
      ],
      length: [
        "Measure with equal units without gaps. Subtract the starting mark from the ending mark.",
        "A strip runs from " +
          y +
          " to " +
          (x + y) +
          " on a centimetre ruler. How long in cm?",
        x,
        "Count the spaces between the marks.",
      ],
      weight: [
        "Compare mass using the same unit on each side.",
        "Which bag is heavier in kg, " + (x + 2) + " or " + x + "?",
        x + 2,
        "The larger number of kilograms is heavier.",
        x,
        x + 1,
      ],
      capacity: [
        "Capacity tells us how much a container can hold.",
        "How many full 1 L bottles fill a " + x + " L can?",
        x,
        "Each bottle adds one litre.",
      ],
      money: [
        "Combine the value of each coin to find the total.",
        "How many rupees are " + x + " two-rupee coins worth?",
        2 * x,
        "Count in steps of two.",
      ],
      data: [
        "A tally mark counts one item. Compare groups by matching marks.",
        "Blue has " +
          (x + y) +
          " votes and green has " +
          y +
          ". How many more votes does blue have?",
        x,
        "Subtract the smaller count from the larger.",
      ],
      pattern: [
        "Find the step from one term to the next. Check it twice.",
        "Keep adding the same amount. What follows " +
          y +
          ", " +
          (y + x) +
          ", " +
          (y + 2 * x) +
          "?",
        y + 3 * x,
        "Add " + x + " to the last number.",
      ],
      time: [
        "An hour contains sixty minutes. When minutes stay the same, count the hour steps.",
        "How many hours pass from " + x + " am to " + (x + y) + " am?",
        y,
        "Subtract the earlier hour from the later one.",
      ],
      fraction: [
        "The bottom number counts equal parts. The top number counts selected parts.",
        "A cake is cut into " +
          (x + 3) +
          " equal slices. Two are eaten. What fraction was eaten?",
        "2/" + (x + 3),
        "Write two over the total number of slices.",
        x + 3 + "/2",
        "1/" + (x + 3),
      ],
      area: [
        "Area counts unit squares covering a surface.",
        "A mat is " +
          x +
          " m long and " +
          (y + 1) +
          " m wide. Find its area in square metres.",
        x * (y + 1),
        "Multiply the number of rows by squares per row.",
      ],
      map: [
        "A map scale connects a drawing to actual distance.",
        "If 1 cm stands for " +
          x +
          " km, how many km does " +
          (y + 1) +
          " cm show?",
        x * (y + 1),
        "Multiply the map length by the kilometres per centimetre.",
      ],
      factor: [
        "A multiple is the product of a number and a whole number.",
        "Which number is a multiple of " + x + "?",
        x * (y + 1),
        "Check for exact division by " + x + ".",
      ],
      decimal: [
        "The first digit after the decimal point counts tenths.",
        "How many tenths equal 0." + x + "?",
        x,
        "Read the digit in the tenths place.",
      ],
      equation: [
        "Undo the same operation on each side of the equals sign.",
        "Solve n + " + y + " = " + (x + y) + ".",
        x,
        "Subtract " + y + " from both sides.",
      ],
    };
    const [note, prompt, ans, why, d1, d2] = cases[skill] || [];
    if (!note) throw Error(skill);
    const answer = String(ans),
      options = [
        String(d1 ?? ans + 1),
        String(d2 ?? (ans === 0 ? 2 : ans - 1)),
      ];
    options.splice(s % 3, 0, answer);
    return {
      note,
      prompt,
      answer,
      options,
      explanation: why + " Answer: " + answer + ".",
      difficulty: k === 2 ? "Medium" : "Easy",
    };
  }
  if (fixed[skill]) {
    const [note, example, prompt, answer, b, c] = fixed[skill].split("|");
    const options = [b, c];
    options.splice(seed % 3, 0, answer);
    return {
      note,
      example,
      topic: "Maths practice",
      tip: note,
      quiz: [
        {
          prompt,
          answer,
          options,
          explanation: note + " " + example,
          difficulty: "Easy",
        },
      ],
    };
  }
  const first = make(0),
    quiz = [make(1), make(2)];
  return {
    note: first.note,
    example: first.prompt + " " + first.explanation,
    tip: first.note,
    quiz: quiz.filter((q, i) => !i || q.prompt !== quiz[0].prompt),
    variant: [i, j, g],
  };
}
