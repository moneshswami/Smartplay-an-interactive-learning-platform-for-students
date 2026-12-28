import app from "./dist/server/index.js";
import { course, bank } from "./course.js";
import { makeQuestions } from "./questions.js";
import assert from "node:assert/strict";
const db = new Map(),
  BUCKET = {
    list: async ({ prefix }) => ({
      objects: Array.from(db.keys())
        .filter((k) => k.startsWith(prefix))
        .map((key) => ({ key })),
    }),
    get: async (k) =>
      db.has(k) ? { etag:db.get(k),json: async () => JSON.parse(db.get(k)) } : null,
    put: async (k, v, opt) => {
      if (opt?.onlyIf?.etagDoesNotMatch && db.has(k)) return null;
      if (opt?.onlyIf?.etagMatches && db.get(k)!==opt.onlyIf.etagMatches) return null;
      db.set(k, v);
      return {};
    },
    delete: async (k) => db.delete(k),
  };
global.fetch = async (url, o) =>
  Response.json({
    users: [{ emailVerified: true, localId: JSON.parse(o.body).idToken }],
  });
async function call(uid, input, path = "school", expectedStatus = 200) {
  let r = await app.fetch(
    new Request("https://local.test/api/" + path, {
      method: input ? "POST" : "GET",
      headers: {
        "X-SmartPlay-Token": uid,
        origin: "https://local.test",
        "content-type": "application/json",
      },
      body: JSON.stringify(input),
    }),
    { BUCKET },
  );
  assert.equal(r.status, expectedStatus);
  return r.json();
}
for (const [id, role] of Object.entries({
  a: "Student",
  b: "Student",
  t: "Teacher",
  p: "Parent",
}))
  await call(
    id,
    {
      role,
      consent: "on",
      school: "Test",
      experience: "5",
      medium: "English",
      teachingBoard: "CBSE",
      classes: "3",
      teaches: "Math",
      qualification: "Degree",
      relationship: "Parent",
      nickname: id,
      grade: 3,
      board: "CBSE",
      subject: "",
    },
    "profile",
  );
assert((await call("t")).pending);
await call("t", { action: "request" });
assert(db.has("reviews/t"));
db.set("approved/t", "{}");
await call("a", { action: "study", id: 18, kind: "complete" });
assert((await call("a", { action: "study" })).entries[0].complete);
for (const [id, role] of [
  ["t", "Teacher"],
  ["p", "Parent"],
])
  await call(id, {
    action: "join",
    code: (await call("a", { action: "invite", role })).code,
  });
for (const subject of ["Mathematics", "Science", "English"]) {
  const spec = {
    paper: makeQuestions(subject, 3, "Standard", 34, 10),
    duration: 5,
    marks: 20,
    pass: 8,
    subject,
    count: 10,
    grade: 3,
    level: "Easy",
    seed: 34,
  };
  await call("t", {
    ...spec,
    title: subject,
    start: Date.now(),
    targets: ["a"],
    action: "schedule",
  });
  const { id } = (await call("a")).assignments.find((a) => a.title === subject);
  const qs = makeQuestions(subject, 3, "Standard", 34, 10);
  assert.deepEqual(
    (await call("a", { action: "start", id })).questions,
    qs.map(({ prompt, options }) => ({ prompt, options })),
  );
  await call("a", { action: "submit", id, answers: qs.map((q) => q.answer) });
  assert.equal((await call("b")).assignments.length, 0);
  assert.equal(
    (await call("p")).roster[0].results.find((r) => r.id === id).score,
    10,
  );
}
console.log(
  "All three previews match assigned exams, scoring, parent visibility and recipient checks passed",
);
assert.equal((await call("p")).roster[0].activity.length, 1);
await call("t", { action: "group", members: ["a"], name: "Class 3" });
assert.equal((await call("t")).groups.length, 1);
await call("a", { action: "remove", id: "p" });
assert.equal((await call("p")).roster.length, 0);
let n = 0;
for (const l of course) {
  const qs = bank(l);
  assert.equal(new Set(qs.map((q) => q.prompt)).size, qs.length);
  for (const q of qs) {
    assert(q.options.includes(q.answer));
    assert.equal(q.options.length, new Set(q.options).size);
    n++;
  }
}
console.log(course.length, "topics", n, "questions passed structure checks");
const entry = {
  uid: crypto.randomUUID(),
  label: "Math",
  grade: 3,
  score: 3,
  total: 5,
  subject: "Mathematics",
  board: "CBSE",
  day: "2026-12-09",
};
await call("a", { action: "history", entry });
assert.deepEqual((await call("a", { action: "history" })).items, [entry]);
assert.equal((await call("b", { action: "history" })).items.length, 0);
assert.equal((await call("t")).assignments[0].submitted, 1);
assert.equal(
  (
    await call("a", {
      action: "submit",
      id: (await call("a")).assignments[0].id,
      answers: Array(10).fill(null),
    })
  ).ok,
  true,
);
assert.equal((await call("a")).assignments[0].result.score, 10);
console.log(
  "Practice isolation, duplicate protection and submission counts passed",
);

const {
  resources,
  select,
  boards,
  questions: studyQuestions,
} = await import("./catalogue.js");
assert.equal(new Set(resources.map((x) => x.id)).size, resources.length);
for (const board of boards)
  for (let grade = 1; grade <= 6; grade++) {
    const set = select({ board, grade }).filter((l) => l.board);
    assert(set.every((l) => l.board === board && l.grade === grade));
    assert(set.some((l) => l.quiz));
    for (const l of set) {
      assert.deepEqual(
        select({
          board,
          grade,
          lang: l.lang,
          subject: l.subject,
          chapter: String(l.id),
        }),
        [l],
      );
      assert(l.url.startsWith("https://"));
      for (const q of studyQuestions(l))
        assert(
          q.options.includes(q.answer) &&
            new Set(q.options).size === 3 &&
            q.explanation,
        );
    }
  }
const lesson = select({ board: "CBSE", grade: 3, term: "crayons" })[0];
assert.equal(lesson.title, "Fair Share");
const id = lesson.id;
for (const kind of ["read", "bookmark", "complete"])
  await call("a", { action: "study", id, kind, on: true });
const saved = (await call("a", { action: "study" })).entries;
assert(saved.some((x) => x.id === 18 && x.complete));
assert(saved.some((x) => x.id === id && x.bookmark && x.read && x.complete));
assert.equal(
  select({ board: "CBSE", grade: 3, only: true, entries: saved })[0].id,
  id,
);
assert(
  !(await call("b", { action: "study" })).entries.some((x) => x.id === id),
);
await call("a", { action: "study", id, kind: "bookmark", on: false });
assert(
  (await call("a", { action: "study" })).entries.some(
    (x) => x.id === id && !x.bookmark && x.complete,
  ),
);
console.log(
  resources.length,
  "entries across 12 board/class combinations passed, including isolated study saves",
);
const {registeredShelf,resumeLesson,all:items} = await import("./catalogue.js");
const {courses} = await import("./study-courses.js");
assert.equal(new Set(items.map(l=>l.id)).size,items.length);
for(const board of boards) for(let grade=1;grade<=6;grade++){
  const shelf=registeredShelf({board,grade});
  assert(shelf.every(x=>x.grade===grade && (!x.board || x.board===board)));
  assert(shelf.some(x=>x.id===8000+grade));
  assert.equal(resumeLesson(shelf,[{id:8000+(grade===1?2:1),read:true,at:2},{id:8000+grade,read:true,at:1}]).id,8000+grade);
}
for(const l of courses) {
  for(const q of studyQuestions(l)) assert(q.options.includes(q.answer) && q.explanation);
  for(const [,href] of l.links) assert(new URL(href).hostname.endsWith(".khanacademy.org"));
}
await call("a",{action:"study",id:8002,kind:"bookmark",on:true},"school",400);
await call("a",{action:"study",id:8003,kind:"bookmark",on:true});
assert((await call("a",{action:"study"})).entries.some(x=>x.id===8003 && x.bookmark));
console.log("Class restrictions passed",courses.length,courses.flatMap(x=>x.links).length);
const {readReport}=await import("./report.js");
assert.deepEqual(readReport('"Course, name",Mastery %,Score\r\n"Test, 3",76%,83'),[{label:"Mastery %",percent:76}]);
assert.throws(()=>readReport("Progress\n98%\n88%"));
assert.throws(()=>readReport("Progress\n105%"));
const updateCourse={action:"external",id:8003,slot:0,percent:76,source:"report"};
for (const bad of [{percent:101},{id:8004},{slot:-1},{slot:22},{source:"automatic"},{percent:"4"}])
  await call("a",{...updateCourse,...bad},"school",400);
await call("p",updateCourse,"school",400);
await call("a",updateCourse);
const records=async uid=>(await call(uid,{action:"external"})).records;
assert.equal((await records("a"))[0].percent,76);
assert.equal((await records("b")).length,0);
await call("a",{...updateCourse,slot:1,source:"manual",percent:0});
assert.equal((await records("a")).length,2);
await call("a",{...updateCourse,percent:null});
assert.equal((await records("a")).length,1);
console.log("External percentages, CSV parsing, student isolation and reset passed");

const duel=(who,op,extra={},status=200)=>call(who,{action:"room",op,...extra},"school",status);
await duel("p","create",{},400);
const {code}=await duel("a","create");
assert.equal((await duel("a","join",{code})).ready,false);
const joined=await duel("b","join",{code});
assert(joined.ready && !("answer" in joined.question));
await call("third",{role:"Student",school:"Test",medium:"English",subject:"",nickname:"three",board:"CBSE",grade:3,consent:"on"},"profile");
await duel("third","join",{code},400);
await duel("third","poll",{code},400);
await duel("b","answer",{code,round:0,choice:9},400);
const rounds=makeQuestions("Mathematics",3,"Standard",JSON.parse(db.get("duels/"+code)).seed);
for(const [round,q] of rounds.entries()){
  const choice=q.options.indexOf(q.answer);
  const next=await Promise.all(["a","b"].map((uid,i)=>duel(uid,"answer",{code,round,choice:(choice+i)%q.options.length})));
  assert(next.some(x=>x.waiting));
  await duel("a","answer",{code,round,choice},400);
  const state=await duel("a","poll",{code});
  assert.equal(state.score,round+1);
  assert.equal(state.peer,0);
  assert.equal(state.round,round+1);
}
assert.equal((await duel("b","poll",{code})).review.length,5);
for(const uid of ["a","b"])assert.equal((await call(uid,{action:"history"})).items.filter(x=>x.label==="Study Room").length,1);
const savedRoom=JSON.parse(db.get("duels/"+code));
db.set("duels/"+code,JSON.stringify({...savedRoom,ends:1}));
await duel("a","poll",{code},400);
console.log("Study rooms passed simultaneous answers, access, expiry, scoring and history checks");
const mathsSix=resources.filter(l=>l.grade===6 && l.subject==="Mathematics" && l.number);
assert.equal(mathsSix.length,28);
assert(mathsSix.every(l=>l.note && l.example && l.quiz?.[0]?.explanation));
console.log("All 28 numbered Class 6 mathematics chapters have guided practice");

const {observe,findHelp,suggestions}=await import("./coach.js");
const weak=observe(undefined,false,3);
assert(weak.p<0.24 && observe(undefined,true,3).p>0.24);
const shelf6=registeredShelf({grade:6,board:"CBSE"});
assert.equal(findHelp(shelf6,"What are fractions?")[0].title,"Fractions");
assert.equal(suggestions(shelf6,[{id:6506,skill:weak}])[0].id,6506);
const feedback={action:"study",id:8003,kind:"feedback",correct:false,choices:3};
await call("a",{...feedback,id:8006},"school",400);
await call("a",{...feedback,choices:0},"school",400);
const learned=await call("a",feedback);
assert.deepEqual(learned.entry.skill,weak);
assert(learned.entry.bookmark);
assert(!(await call("b",{action:"study"})).entries.some(x=>x.skill));
for(const l of resources){
 assert(l.note && l.example && l.quiz?.length,String(l.id));
 for(let v=0;v<(l.variant?32:1);v++){
  for(const q of studyQuestions(l,v)){
   assert(q.prompt && q.explanation && q.options.every(x=>typeof x==="string"&&x.trim()));
   assert.equal(q.options.filter(x=>x===q.answer).length,1);
   assert.equal(new Set(q.options).size,q.options.length);
   if(l.grade===1 && l.variant)assert(!q.options.includes("-1"));
  }
 }
}
console.log("Coach, account isolation and practice validated for",resources.length,"resources,",resources.filter(x=>x.variant).length,"with variable maths");
