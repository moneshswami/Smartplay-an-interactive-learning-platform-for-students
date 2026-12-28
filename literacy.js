// Short independent reading tasks. They do not retell or replace textbook stories.
const passages = {
  English: [
    "Who did the action?|Maya gave a kite to Ravi.|Who gave the kite?|Maya|Ravi|The kite|Maya is the person doing the giving.",
    "Look for a place word.|A blue cup is under a chair.|Where is the cup?|Under the chair|On the chair|In a bag|The word under tells us the position.",
    "Listen to the final sound of each word.|A cat sat on a mat.|Which word rhymes with cat?|Mat|Cap|Cup|Cat and mat end with the same sound.",
    "Put the main events in order.|First Aman folded paper. Then he made a boat. Finally he floated it.|What came before making the boat?|Folding paper|Floating the boat|Buying a book|The word first introduces the earliest event.",
    "Find the word that describes a thing.|A tiny bird landed on the wall.|Which word describes the bird?|Tiny|Landed|Wall|Tiny tells us about size.",
    "Look at what a person does to understand a feeling.|Neha clapped and smiled when the results came.|How did Neha probably feel?|Pleased|Frightened|Sleepy|Clapping and smiling both suggest delight.",
    "Find the reason for an action.|The path was muddy, so Kiran wore boots.|Why did Kiran choose boots?|To walk through mud|To go swimming|To read indoors|The word so connects a reason with a choice.",
    "Use clues to infer the meaning of an unfamiliar word.|The path was steep. Each step took us higher very quickly.|What does steep mean here?|Rising sharply|Perfectly level|Covered in grass|The rapid change in height is the clue.",
    "Separate a fact from a personal opinion.|Our class has 30 pupils. It is the happiest class in town.|Which detail could you check by counting?|The number of pupils|How happy everyone is|Which class is best|A count can verify the number 30.",
    "Choose the strongest evidence for a claim.|Arun said the garden needed water. The earth was cracked and the leaves drooped.|Which detail best supports Arun’s claim?|Cracked soil|The garden has a name|Arun likes trees|Dry soil and drooping leaves are signs that the plants may need water.",
    "Identify a comparison that creates a picture.|The stream wound like a silver ribbon through the fields.|What is the stream compared with?|A ribbon|A field|A road|The word like introduces the comparison.",
    "Decide what the writer wants the reader to do.|Bring a reusable bottle tomorrow. Together we can cut the number of plastic cups we throw away.|What is the main purpose?|Encourage a change|Describe a holiday|Explain the water cycle|The opening request and its reason aim to persuade.",
  ],
  Hindi: [
    "काम करने वाले को पहचानो।|सीमा ने आम खाया।|आम किसने खाया?|सीमा ने|रीना ने|मोहन ने|वाक्य में सीमा आम खा रही है।",
    "स्थान बताने वाला शब्द खोजो।|गेंद मेज़ के नीचे है।|गेंद कहाँ है?|मेज़ के नीचे|मेज़ के ऊपर|डिब्बे में|नीचे शब्द स्थान बताता है।",
    "काम बताने वाले शब्द को क्रिया कहते हैं।|चिड़िया उड़ती है।|कौन सा शब्द काम बताता है?|उड़ती|चिड़िया|पंख|उड़ना एक काम है।",
    "विशेषण किसी की विशेषता बताता है।|बगीचे में लाल फूल खिला।|फूल का रंग कौन सा शब्द बताता है?|लाल|फूल|बगीचा|लाल शब्द फूल की विशेषता बताता है।",
    "कारण और परिणाम को जोड़ो।|बारिश हुई इसलिए मैच रुका।|मैच क्यों रुका?|बारिश हुई|धूप थी|छुट्टी थी|इसलिए से पहले मैच रुकने का कारण है।",
    "शब्दों के आधार पर भाव पहचानो।|पत्र पढ़ते ही मीरा खुशी से उछल पड़ी।|मीरा का भाव क्या था?|आनंद|डर|क्रोध|खुशी से उछलना आनंद का संकेत है।",
    "उपमा में दो चीज़ों की तुलना होती है।|तालाब का पानी शीशे जैसा चमक रहा था।|पानी की तुलना किससे हुई?|शीशे से|पत्थर से|बादल से|जैसा शब्द तुलना दिखाता है।",
    "संदर्भ से शब्द का अर्थ समझो।|पानी दुर्लभ था। कई दिन बाद एक घड़ा भर पाया।|दुर्लभ का अर्थ क्या है?|मुश्किल से मिलने वाला|बहुत सस्ता|हर जगह मिलने वाला|एक घड़ा भरने में कई दिन लगना कमी का संकेत है।",
  ],
  Marathi: [
    "कृती कोणी केली ते शोधा.|मीनाने फूल आणले.|फूल कोणी आणले?|मीनाने|रवीने|आईने|वाक्यात मीना फूल आणते.",
    "जागा दाखवणारा शब्द ओळखा.|चेंडू बाकाखाली आहे.|चेंडू कुठे आहे?|बाकाखाली|दारात|पिशवीत|खाली हा शब्द जागा दाखवतो.",
    "कृती सांगणाऱ्या शब्दाला क्रियापद म्हणतात.|ससा धावतो.|कृती कोणती?|धावणे|ससा|झाड|धावतो हा शब्द सशाची कृती सांगतो.",
    "विशेषण नावाचा गुण सांगते.|बागेत पिवळे फूल आहे.|फुलाचा रंग कोणता?|पिवळा|लाल|निळा|पिवळे हे फुलाचे विशेषण आहे.",
    "कारण आणि परिणाम यांचा संबंध शोधा.|जोराचा वारा सुटला म्हणून खिडकी बंद केली.|खिडकी का बंद केली?|वारा सुटला|सुट्टी होती|ऊन होते|म्हणून या शब्दाच्या आधी कारण दिले आहे.",
    "वाक्यातील संकेतांवरून भावना ओळखा.|बक्षीस मिळताच अनू हसली आणि तिने उडी मारली.|अनूला काय वाटले असेल?|आनंद|राग|भीती|हसणे हा आनंदाचा संकेत आहे.",
    "उपमेत दोन गोष्टींची तुलना होते.|तळे आरशासारखे चमकत होते.|तळ्याची तुलना कशाशी केली आहे?|आरशाशी|ढगाशी|दगडाशी|आरशासारखे हा शब्द तुलना दाखवतो.",
    "संदर्भावरून शब्दाचा अर्थ ओळखा.|पाऊस विरळ होता. अधूनमधून एखादा थेंब पडत होता.|विरळ म्हणजे काय?|तुरळक|मुसळधार|सतत|अधूनमधून पडणारे थेंब कमी पावसाचे लक्षण आहेत.",
  ],
};
export function readingGuide(b, title, i, j) {
  const lang = b.subject,
    rows = passages[lang];
  if (!rows) return;
  const g = b.grade,
    span = lang === "English" ? 3 : 2;
  const index =
    Math.min(rows.length - span, Math.max(0, (((g - 1) * span) / 2) | 0)) +
    ((j + i) % span);
  const [note, example, prompt, answer, x, y, explanation] =
    rows[index].split("|");
  const options = [x, y];
  options.splice((i + j) % 3, 0, answer);
  const goal =
    lang === "Marathi"
      ? "हा सराव करून पाठातील एक उदाहरण स्वतः शोधा."
      : lang === "Hindi"
        ? "अभ्यास के बाद पाठ से ऐसा ही एक उदाहरण खोजो।"
        : "Try this short reading exercise, then find an example in your textbook.";
  const quiz = [{ prompt, answer, options, explanation, difficulty: "Easy" }];
  const clean = (t) =>
    t
      .replace(/^(?:Unit\s*\d+\s*·|[\d०-९.\s]+)\s*/i, "")
      .replace(/\s*\([^)]*\)\s*$/, "")
      .trim();
  const words = (t) => clean(t).match(/[\p{L}\p{M}]+/gu) || [];
  const tokens = words(title);
  const pool = [...new Set(b.rows.flatMap(([t]) => words(t)))].filter(
    (w) => !tokens.includes(w),
  );
  if (tokens.length && pool.length > 1) {
    const word = tokens[(i + j) % tokens.length],
      choices = [pool[j % pool.length], pool[(j + 1) % pool.length]];
    choices.splice((i + j + 1) % 3, 0, word);
    const ask =
      lang === "Marathi"
        ? "शीर्षकातील योग्य शब्द ओळखा"
        : lang === "Hindi"
          ? "शीर्षक का सही शब्द चुनो"
          : "Which word appears in this title?";
    quiz.push({
      prompt: ask + " · " + clean(title),
      answer: word,
      options: choices,
      explanation: clean(title) + " → " + word,
      difficulty: "Easy",
    });
  }
  return { note, example, goal, tip: goal, quiz, activity: "Reading skills" };
}
