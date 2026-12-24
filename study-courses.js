// Stable IDs keep saved courses independent of the order of the textbook catalogue.
const maths = [
  ["Counting and comparing", "Count each object once. Match two groups in pairs to see which has more.", "Four cups and three lids make three pairs. One cup has no lid.", "How many more is 7 than 5?", "2", "1", "3", "Pair five objects from each group. Two are left in the larger group."],
  ["Building two-digit numbers", "A bundle of ten sticks is one ten. Count bundles before loose sticks.", "Four bundles and eight loose sticks make 48.", "What is 6 tens and 2 ones?", "62", "26", "8", "Six tens make 60. Add the two ones."],
  ["Multiplication and division", "Equal rows let you count a large group quickly. Divide the total by the number of rows to find the size of each row.", "Five trays with three cups each hold 15 cups. Dividing 15 by five gives three.", "How many seats are in 6 rows of 4?", "24", "10", "18", "Four seats repeated six times give 4 + 4 + 4 + 4 + 4 + 4."],
  ["Halves and quarters", "Divide a whole into four equal pieces. Each piece is a quarter. Two quarters together make a half.", "Cut a sandwich into four equal triangles. Eating two leaves half the sandwich.", "How many quarters make two whole sandwiches?", "8", "4", "6", "Each sandwich has four quarters, so count four twice."],
  ["Fractions and decimals", "A hundredth is one of a hundred equal parts. Ten hundredths make one tenth.", "A square grid has 100 cells. Colouring 35 cells covers 0.35 of the grid.", "Which decimal represents 7 hundredths?", "0.07", "0.7", "7.0", "The second digit after the decimal point counts hundredths."],
  ["Patterns and negative numbers", "To follow a number pattern, find the change between neighbours. On a number line, move left to subtract, even when you pass zero.", "A temperature starts at 4°C and drops by 3°C each hour. The readings are 4, 1, −2 and −5.", "What follows 7, 3, −1 if the change stays the same?", "−5", "−4", "3", "Each step subtracts four. From −1, move four places left."],
];
const reading = [
  ["Sounds and words", "Say a word slowly. Listen to its first sound.", "Sun and sock both begin with the sound s.", "Which word starts like moon?", "Milk", "Sun", "Dog", "Moon and milk both begin with m."],
  ["Story order", "Words such as first, next and finally show the order of events.", "First Diya dug a hole. Next she planted a seed. Finally she watered it.", "What did Diya do just before watering?", "Planted a seed", "Picked a flower", "Dug a hole", "The sentence starting with Next tells us what happened in the middle."],
  ["Reading for clues", "A writer can give clues without saying exactly what happened. Join the clues to make a sensible guess.", "Aarav came in with a dripping umbrella and muddy shoes.", "What was the weather probably like?", "Rainy", "Dry and sunny", "Snowy", "Water on the umbrella and wet ground both suggest rain."],
  ["Words in context", "Read the rest of the sentence to work out an unfamiliar word.", "The path was narrow, so we walked in a single line.", "What does narrow mean here?", "Not wide", "Very long", "Full of stones", "There was too little space for two people side by side."],
  ["Evidence in a story", "Choose the detail that best supports your idea about a character.", "Mira checked the map twice, packed water and carried a spare torch.", "Which trait do these actions show?", "Preparedness", "Impatience", "Carelessness", "Checking directions and taking supplies show that Mira planned ahead."],
  ["Fact and opinion", "A fact can be checked with evidence. An opinion expresses a judgement or preference.", "The library has 80 chairs is a claim we can check by counting. It has the nicest chairs is a judgement.", "Which statement can be checked by measuring?", "The desk is 90 cm wide", "The desk is beautiful", "It is the best desk", "A measuring tape can check the width. Beauty and preference depend on the observer."],
];
const vocabulary = [null,"cc-2nd-reading-vocab","cc-3rd-reading-vocab","4th-grade-reading-and-vocab","5th-grade-reading-and-vocab","new-6th-grade-reading-and-vocabulary"];
function lesson(id, grade, subject, row, links) {
  const [title,note,example,prompt,answer,b,c,explanation] = row;
  const options = [b,c];
  options.splice(grade % 3,0,answer);
  return {id,grade,subject,title,topic:title,lang:"English",book:"SmartPlay courses",
    note,example,links,goal:"Use the example to answer a question about " + title.toLowerCase() + ".",
    quiz:[{prompt,answer,options,explanation,difficulty:"Easy"}]};
}
export const courses = maths.flatMap((row,i) => {
  const grade = i+1;
  const ordinal = ["1st","2nd","3rd","4th","5th","6th"][i];
  const path = "in-in-class-"+ordinal+"-math-cbse";
  const english = [1,6].includes(grade) ? "class-"+grade+"-ncf" : path;
  return [
    lesson(8000+grade,grade,"Mathematics",row,[
      ["Maths · English","https://www.khanacademy.org/math/"+english],
      ["गणित · हिन्दी","https://hi.khanacademy.org/math/"+path],
      ["गणित · मराठी","https://mr.khanacademy.org/math/mr-class-"+grade],
      ...(grade===6 ? [["Maths · Hinglish","https://www.khanacademy.org/math/in-in-class-6-math-cbse-hindi"]] : [])
    ]),
    lesson(8100+grade,grade,"English",reading[i],i ? [["Reading and vocabulary · English","https://www.khanacademy.org/ela/"+vocabulary[i]]] : [])
  ];
});
courses.push(
  lesson(8206,6,"Science",["Observing and testing", "A fair test changes one thing at a time. Keep the other conditions alike so you can explain the result.", "To study how light affects seedlings, give both pots the same soil, water and seed type. Put one in bright light and one in shade.", "What should be different in this test?", "Amount of light", "Seed type", "Amount of water", "Changing only light helps you see its effect."],
    [["NCERT science · English","https://www.khanacademy.org/science/ncert-class-6-science"]]),
  lesson(8306,6,"Mathematics",["Maths foundations", "To add fractions, first express them in equal-sized parts.", "One half is two quarters. Add another quarter to get three quarters.", "What is 1/3 + 1/6?", "1/2", "2/9", "2/6", "Two sixths plus one sixth is three sixths, or one half."],
    [["Foundation · English","https://www.khanacademy.org/math/in-class-6-math-foundation"],["आधार · हिन्दी","https://hi.khanacademy.org/math/in-class-6-math-foundation"],["Foundation · मराठी","https://mr.khanacademy.org/math/6-mr-foundation"],["Foundation · Hinglish","https://www.khanacademy.org/math/in-class-6-math-foundation-hindi"]])
);
