// Bayesian knowledge tracing. Initial parameters are heuristics, not grades.
// Feedback changes the next recommendation, never a result or certificate.
export function observe(previous, correct, choices) {
  const prior = previous?.p ?? 0.24;
  const slip = 0.12,
    guess = 1 / choices,
    learn = 0.12;
  const known = prior * (correct ? 1 - slip : slip);
  const unknown = (1 - prior) * (correct ? guess : 1 - guess);
  const posterior = known / (known + unknown);
  return {
    p: posterior + (1 - posterior) * learn,
    attempts: (previous?.attempts || 0) + 1,
    last: correct,
  };
}
export function suggestions(items, entries) {
  const saved = new Map(entries.map((e) => [e.id, e]));
  const rank = (l) => {
    const e = saved.get(l.id);
    if (e?.skill) return e.skill.p < 0.7 ? e.skill.p : 4 + e.skill.p;
    return e?.complete ? 5 : e?.read ? 1 : l.number ? 2 : 3;
  };
  const sorted = items.filter((l) => l.note).sort((a, b) => rank(a) - rank(b));
  const picks = [];
  for (const l of sorted) {
    if (rank(l) < 1 || !picks.some((p) => p.subject === l.subject))
      picks.push(l);
    if (picks.length === 3) break;
  }
  return [...picks, ...sorted.filter((l) => !picks.includes(l))].slice(0, 3);
}
// Inverse document frequency gives distinctive topic words more weight.
const words = (s) =>
  String(s)
    .normalize("NFC")
    .toLowerCase()
    .match(/[\p{L}\p{M}\p{N}]+/gu) || [];
export function findHelp(items, text) {
  const query = [...new Set(words(text))]
    .filter(
      (x) =>
        ![
          "how",
          "what",
          "why",
          "can",
          "is",
          "a",
          "the",
          "do",
          "i",
          "to",
          "of",
          "explain",
          "me",
          "please",
        ].includes(x),
    )
    .slice(0, 16);
  if (!query.length) return [];
  const docs = items
    .filter((l) => l.note)
    .map((l) => ({
      l,
      title: new Set(words(l.title + " " + (l.topic || ""))),
      body: new Set(words([l.note, l.example, l.tip, l.goal].join(" "))),
    }));
  const weights = query.map((x) =>
    Math.log(
      1 +
        docs.length /
          (1 + docs.filter((d) => d.title.has(x) || d.body.has(x)).length),
    ),
  );
  return docs
    .map(({ l, title, body }) => ({
      l,
      score: query.reduce(
        (sum, x, i) =>
          sum + weights[i] * (title.has(x) ? 3 : body.has(x) ? 1 : 0),
        0,
      ),
    }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((r) => r.l);
}
