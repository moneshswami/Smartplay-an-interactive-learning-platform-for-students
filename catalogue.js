import {numberGuide} from "./maths.js";
import {discovery} from "./discovery.js";
import {readingGuide} from "./literacy.js";
import { mathsGuides } from "./math-six.js";
import { courses } from "./study-courses.js";
import books from "./books.json" with { type: "json" };
import { course, bank } from "./course.js";
export const boards = ["CBSE", "Maharashtra State Board"];
export const portals = [
  "https://diksha.gov.in/ncert/",
  "https://books.ebalbharati.in/",
];
// Permanent keys use the book slot and item slot. Append new editions, never reorder.
const lessons = `30.1|मी · I|Use मी to talk about yourself.|मी means I. Start with मी and say something you do.|मी खेळतो. मी खेळते. Both tell someone “I play”.|Point to yourself when you say मी.|Which word means I?|मी|तो|ती|मी is the speaker.|Which sentence means I sing?|मी गाते.|ती गाते.|तो गातो.|मी tells us the speaker is singing.
30.2|कुटुंब · Family|Recognise words for people in a family.|आई means mother and बाबा means father. आजी means grandmother. Families can look different.|आजी गोष्ट सांगते. Grandmother tells a story.|Say each word slowly.|Who is आजी?|Grandmother|Brother|Sister|आजी is the word for grandmother.|Which word means mother?|आई|भाऊ|काका|आई means mother.
30.3|आदर · Respect|Recognise polite words in Marathi.|आदर means respect. Wait for your turn and listen when someone speaks.|कृपया मला पुस्तक द्या. Please give me the book.|कृपया means please.|Which word means please?|कृपया|पुस्तक|घर|कृपया makes a request polite.|What can you say when someone helps?|धन्यवाद|पाणी|पेन|धन्यवाद means thank you.
30.4|जबाबदारी · Responsibility|Name a small task you can do.|A responsibility is a job you take care of. Start by putting away the things you use.|मी खेळणी ठेवतो. I put away the toys.|खेळणी means toys.|What does खेळणी mean?|Toys|Fruit|Milk|खेळणी are things you play with.|Which action helps after drawing?|Put crayons away|Leave paper on the floor|Hide the pencils|Putting things away helps everyone find them later.
0.2|Counting in order|Count a set without skipping or repeating an object.|A set is a group. Touch one object for each number you say. The last number gives the total.|Line up three beans. Touch them in turn and say one, two, three. Move one more bean into the line and count four.|Move each bean aside as you count.|You count 5 blue beads and add one. How many now?|6|4|7|One more than five is six.|A row of four stones is spread out. How many now?|4|5|8|Moving stones changes their places, not their number.
1.0|Groups of ten|Count bundles and loose objects.|Ten single sticks make one bundle called a ten. Leftover sticks are ones.|Tie 24 sticks in two packs of ten. Four sticks are left. Add 20 and 4 to get 24.|Count a bundle once, then count the ones.|Three tens and six ones make which number?|36|63|9|Three bundles give 30. Six more make 36.|How many full bundles of ten can you make from 47 sticks?|4|7|5|Forty sticks fill four bundles. Seven are left.
2.7|Fair shares|Divide a collection equally.|Equal shares have the same amount. Give each person one item at a time until every item has been shared.|Give 12 crayons to 3 friends. Each round uses 3 crayons. Four rounds use 12, so each friend gets 4.|Multiply the share by the number of people to check.|Share 15 berries among 5 children. How many each?|3|5|10|Five groups of three use all 15.|Which split shares 8 fairly between two people?|4 and 4|3 and 5|2 and 6|Only four and four are equal and total eight.
3.5|Measuring length · लंबाई|Combine metres and centimetres.|A metre is a unit of length equal to 100 centimetres. Change to the same unit before adding.|A ribbon is 1 m 25 cm long. Replace 1 m with 100 cm. Add 25 to get 125 cm.|Line up the end with zero on your ruler.|How many centimetres are in 2 m 6 cm?|206|26|260|Two metres give 200 cm. Add 6 cm.|A pencil starts at 2 cm and ends at 11 cm. How long is it?|9 cm|11 cm|13 cm|Subtract the starting mark from the ending mark.
4.1|Fractions · भिन्न|Recognise equivalent fractions.|A fraction describes equal parts of a whole. Its denominator counts all the equal parts and its numerator counts the chosen parts.|Fold paper in half and shade one half. Fold it in half again. Two of four pieces are shaded, so 1/2 equals 2/4.|Compare parts of the same whole.|Which fraction equals 2/3?|4/6|2/6|3/4|Double both numbers to split each third into two equal parts.|Three of twelve equal tiles are blue. What fraction is blue in simplest form?|1/4|1/3|3/4|Divide 3 and 12 by 3 to get one quarter.
29.0|Growing number patterns|Find a rule and use it to predict the next term.|A sequence is an ordered list. Subtract neighbouring terms to see how the gaps change.|Start with 2, 5, 9, 14. The gaps are 3, 4 and 5. If each gap grows by one, add 6 to get 20.|Check the proposed rule against every step.|Start at 1 and add successive numbers 2, 3, 4, 5. What follows 10?|15|14|16|The next gap is 5, so add 5 to 10.|Double each term in 3, 6, 12. What comes next?|24|18|15|Doubling means adding 12 to itself.
17.0|One more, one less|Find the number just before or after another.|One more means adding one object. One less means taking one away.|Make a row of 6 bottle caps. Remove the last cap. Count the remaining 5.|Step forward for more and back for less.|One less than 8 is what?|7|9|6|Take one step back from eight.|Add one to 4 cups. How many cups now?|5|3|6|Five follows four when you count.
18.0|Expanded form|Write a two-digit number as tens plus ones.|Expanded form shows what each digit is worth. The left digit in a two-digit number counts tens.|In 52 the 5 means 50 and the 2 means two. Write 52 as 50 + 2.|A zero in the ones place means no loose ones.|Which sum shows 71 in expanded form?|70 + 1|7 + 1|10 + 7|The seven stands for seven tens.|What is the value of 8 in 86?|80|8|6|Eight is in the tens place.
19.0|Sorting flat shapes|Classify shapes by straight sides and corners.|A polygon is a closed flat shape made of straight lines. A triangle has three straight sides. A circle has a curved edge and no corners.|Trace a triangular flag. Count three straight sides and three corners. Turn it upside down and count again.|Turning a shape keeps its sides and corners.|Which shape has no corners?|Circle|Triangle|Square|A circle has one continuous curved edge.|A closed shape has four straight sides. What is it?|Quadrilateral|Triangle|Circle|Quad means four. A quadrilateral has four sides.
13.9|Action words|Find the verb in a sentence.|An action verb tells what someone or something does. A phrase is a group of words that can add detail.|Read “Neel carries a basket.” Ask what Neel does. He carries, so carries is the verb.|Try acting out a verb to check its meaning.|Which word shows action in “The kitten climbs slowly”?|climbs|kitten|slowly|Climbs tells what the kitten does. Slowly tells how.|Choose a verb for “The girls ___ the ball.”|kick|green|under|Kick tells what the girls do.
20.0|Reading Roman numerals|Read Roman numbers up to twenty.|I means one, V means five and X means ten. In IV and IX the I before a larger symbol takes one away.|Read XIV as X and IV. Ten plus four gives fourteen.|Compare IV with VI. Their order matters.|What does XIX mean?|19|21|16|X is ten and IX is nine.|Write sixteen in Roman numerals.|XVI|XIV|XIX|Add ten, five and one.
12.13|Light and shadows|Predict where a shadow will fall.|Light moves in straight lines through air. An opaque object blocks light. The darker patch behind it is a shadow.|Point a torch at a wall and hold a book between them. The book blocks some light, leaving a dark outline on the wall.|Look for a light source, an object and a surface.|Which object makes the darkest shadow?|Cardboard|Clear glass|Clear plastic film|Cardboard blocks much more light than the clear materials.|The torch is on your left. Which side of a ball is in shadow?|Right|Left|Both equally|The right side faces away from the light.`;
const guides = new Map(
  lessons.split("\n").map((row) => {
    let [key, topic, goal, note, example, tip, ...q] = row.split("|");
    return [
      key,
      {
        topic,
        goal,
        note,
        example,
        tip,
        quiz: [0, 5].map((j, i) => {
          let [prompt, answer, b, c, explanation] = q.slice(j);
          return {
            prompt,
            answer,
            options: i ? [b, c, answer] : [b, answer, c],
            explanation,
            difficulty: i ? "Medium" : "Easy",
          };
        }),
      },
    ];
  }),
);
export const resources = books.flatMap(({ rows, ...b }, i) =>
  rows.map(([title, page], j) => ({
    number:b.overview ? (j||null) : i===30 ? null : rows.length>1 ? (b.order?.[j] ?? j+1) : null,
    ...b,
    title,
    page,
    id: 1000 + i * 100 + j,
    board: boards[+b.url.includes("ebalbharati")],
    ...(guides.get(i+"."+j) || mathsGuides.get(i+"."+j) ||
      numberGuide(i,j,b.grade) || discovery(i,j) ||
      readingGuide({...b,rows},title,i,j) ||
      (i===27?{note:"A repeating design uses a small unit several times.",example:"Stamp a circle, then a triangle, and repeat the pair.",quiz:[{prompt:"Circle, triangle, circle, triangle. What comes next?",answer:"Circle",options:["Square","Circle","Star"],explanation:"The pair starts with a circle.",difficulty:"Easy"}]}:{})),


  })).sort((a,b)=>a.number-b.number),
);
export const all = [
  ...courses,
  ...resources,
  ...course.map((l) => ({
    ...l,
    lang: "English",
    book: "Supplementary",
    topic: l.title,
  })),
];
export const questions = (l, variation=0) => (variation && l.variant ? numberGuide(...l.variant,variation).quiz : l.quiz) || (l.board ? [] : bank(l));
export function select({
  board,
  grade,
  subject = "All",
  lang = "All",
  chapter = "All",
  term = "",
  only = false,
  entries = [],
}) {
  return all.filter(
    (l) =>
      (!l.board || l.board === board) &&
      l.grade === grade &&
      (subject === "All" || l.subject === subject) &&
      (lang === "All" || l.lang === lang) &&
      (chapter === "All" || String(l.id) === chapter) &&
      (!only || entries.some((x) => x.id === l.id && x.bookmark)) &&
      [l.book, l.subject, l.title, l.topic, l.note, l.example, l.tip, l.goal, l.links?.length ? "Khan Academy" : "", ...(l.links || []).map(([label])=>label)]
        .join(" ")
        .toLowerCase()
        .includes(term.trim().toLowerCase()),
  );
}

export function registeredShelf(profile) {
  return select({grade:Number(profile.grade),board:profile.board});
}
export function resumeLesson(shelf, entries) {
  const byId = new Map(shelf.map(item => [item.id,item]));
  const latest = entries.filter(entry => entry.read && !entry.complete && byId.has(entry.id))
    .sort((a,b) => b.at - a.at)[0];
  return byId.get(latest?.id);
}
