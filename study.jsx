import {Coach} from "./Coach.jsx";
import {External} from "./External.jsx";
import {enter, remember} from "./navigation.jsx";
import React, { useState, useEffect } from "react";
import {
  registeredShelf, resumeLesson,
  questions as bank,
  select,
  boards,
  portals,
} from "./catalogue.js";
import "./study.css";
import { useRef } from "react";
import { call } from "./extras.jsx";
import { Video } from "./video.jsx";
export function Study({ student, profile, routeChapter }) {
  const grade = Number(profile.grade);
  const board = profile.board;
  const shelf = registeredShelf(profile);
  const previous = history.state?.sp?.filters;
  const filters = previous?.grade === grade && previous.board === board ? previous : {};
  let decoded;
  try { decoded = decodeURIComponent(routeChapter || ""); } catch {}
  const lesson = shelf.find(item => String(item.id) === decoded);
  const attempt = history.state?.sp?.attempt;
  const savedAttempt = attempt?.uid === student.uid && attempt.grade === grade && attempt.board === board ? attempt : {};
  const queue = useRef(Promise.resolve());
  const [chapter, C] = useState(filters.chapter ?? "All"),
    [lang, L] = useState(filters.lang ?? "All");
  const [bookFilter,setBook]=useState(filters.bookFilter??"All");
  function reset() {
    setBook("All");
    C("All");
    T("");
    O(false);
  }
  const [subject, S] = useState(filters.subject ?? "All"),
    [term, T] = useState(filters.term ?? ""),
    [only, O] = useState(filters.only ?? false),
    [entries, E] = useState([]),
    [msg, M] = useState(""),
    [active] = useState(lesson || null),
    [paper, P] = useState(savedAttempt.paper || []),
    [answers, R] = useState(savedAttempt.answers || {}),
    [result, Q] = useState(savedAttempt.result || false),
    [difficulty, D] = useState("All"),
    [type, Y] = useState("Subject");
  React.useLayoutEffect(() => { remember({attempt:paper.length ? {uid:student.uid,grade,board,paper,answers,result} : null}); },[paper,answers,result]);
  const [external,setExternal]=useState([]);
  const [loadError,reportError]=useState(false);
  const revision=useRef(0);
  useEffect(()=>{
    let live=true;
    const refresh=async()=>{
      const id=++revision.current;
      try {
        const data=await call(student,{action:"external"});
        if(live && id===revision.current){setExternal(data.records);reportError(false)}
      } catch {if(live)reportError(true)}
    };
    refresh();
    window.addEventListener("focus",refresh);
    return ()=>{live=false;window.removeEventListener("focus",refresh)};
  },[student.uid,grade]);
  function coursesFor(item){
    return item.links.map(([label,url],slot)=>{
      const match=r=>r.id===item.id && r.slot===slot;
      return <External key={url} label={label} url={url} record={external.find(match)}
        save={async draft=>{
          const {record}=await call(student,{action:"external",id:item.id,slot,...(draft??{percent:null})});
          revision.current++;
          setExternal(old=>[...(record.percent===null?[]:[record]),...old.filter(r=>!match(r))]);
        }}/>;
    });
  }
  const rec = (id) => entries.find((x) => x.id === id) || {};
  function sync(id, kind, on) {
    queue.current = queue.current.then(async () => {
      try {
        M("");
        if (id === undefined) {
          const saved = (await call(student, { action: "study" })).entries;
          E(saved);
          return;
        }
        const {entry}=await call(student,{action:"study",kind,id,...(kind==="feedback"?on:{on})});
        E(old=>[entry,...old.filter(x=>x.id!==id)]);
      } catch (e) {
        M(e.message);
      }
    });
  }
  useEffect(() => {
    sync();
    if (lesson) sync(lesson.id,"read");
  }, []);
  React.useLayoutEffect(() => { if (!routeChapter) remember({filters:{grade,board,subject,chapter,lang,term,only,bookFilter}}); },[grade,board,subject,chapter,lang,term,only,bookFilter,routeChapter]);
  const last = resumeLesson(shelf, entries);
  const bookOptions = select({board,grade,lang,subject});
  const inBook=l=>bookFilter==="All" || l.book===bookFilter;
  const available = bookOptions.filter(inBook);
  const nextChapter=active?.number ? shelf.find(l=>l.book===active.book && l.number===active.number+1) : null;
  const filtered = select({
    board,
    grade,
    subject,
    term,
    only,
    entries,
    chapter,
    lang,
  }).filter(inBook);
  const portal = portals[boards.indexOf(board)];
  const publisher = board === "CBSE" ? "NCERT on DIKSHA" : "eBalbharati";
  const link = (url, label) => (
    <a href={url} target="_blank" rel="noopener noreferrer">
      {label} ↗
    </a>
  );
  const choices = (items, key) =>
    ["All", ...new Set(items.map((l) => l[key]))].map((v) => (
      <option key={v}>{v}</option>
    ));
  function open(l) {
    if (l) {
      remember({filters:{grade,board,subject,chapter,lang,term,only,bookFilter}});
      enter("/app/study/" + encodeURIComponent(l.id));
    } else if (history.state?.sp?.fromStudy) history.back();
    else enter("/app/study");
  }
  function test(ls,quick=false) {
    let q = ls
      .flatMap((l) =>
        bank(l,1+Math.floor(Math.random()*1000)).map((v) => ({
          ...v,
          passage: l.activity?l.example:null,
          lessonId: l.id,
          topic: l.title,
          subject: l.subject,
          board,
          grade,
        })),
      )
      .filter((v) => quick || difficulty === "All" || difficulty === v.difficulty);
    if (!q.length) {
      M("No questions at this difficulty. Choose All.");
      return;
    }
    q = [...new Map(q.map((v) => [v.prompt, v])).values()];
    for (let i = q.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [q[i], q[j]] = [q[j], q[i]];
    }
    P(
      q.slice(
        0,
        active || quick
          ? 5
          : { Subject: 10, Unit: 5, Midterm: 15, Final: 25, Mock: 10 }[type],
      ),
    );
    R({});
    Q(false);
    M("");
    window.scrollTo(0, 0);
  }
  const options = (
    <label>
      Difficulty{" "}
      <select value={difficulty} onChange={(e) => D(e.target.value)}>
        {["All", "Easy", "Medium", "Challenging"].map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
  const score = paper.filter((q, i) => answers[i] === q.answer).length;
  return (
    <section className="classroom study">
      {msg && <p role="alert">{msg}</p>}
      {loadError && <p role="alert">Could not load course progress. Refresh before making changes.</p>}
      {paper.length ? (
        <form
          className="panel schedule"
          onSubmit={(e) => {
            e.preventDefault();
            if(result)return;
            Q(true);
            for(const [i,q] of paper.entries())if(q.lessonId!==undefined)
              sync(q.lessonId,"feedback",{correct:answers[i]===q.answer,choices:q.options.length});
            if (active && score === paper.length) sync(active.id, "complete");
            window.scrollTo(0, 0);
          }}
        >
          <h2>
            {active?.title || (paper.every(q=>q.lessonId===paper[0].lessonId)?paper[0].topic:type)} test · {paper.length} {paper.length===1?"question":"questions"}
          </h2>
          {result && (
            <strong>
              Score · {score}/{paper.length} (
              {Math.round((100 * score) / paper.length)}%)
            </strong>
          )}
          {paper.map((q, i) => (
            <fieldset key={i}>
              <legend>
                {i + 1}. {q.prompt}
              </legend>
              <small>
                {q.subject} · {q.topic} · {q.difficulty}
              </small>
              {q.options.map((o) => (
                <label key={o}>
                  <input
                    type="radio"
                    required
                    disabled={result}
                    name={"answer" + i}
                    checked={answers[i] === o}
                    onChange={() => R({ ...answers, [i]: o })}
                  />
                  {o}
                </label>
              ))}
              {result && (
                <p>
                  {answers[i] === q.answer ? "Correct" : "Review"} · {q.answer}{" "}
                  — {q.explanation}
                  {answers[i]!==q.answer && shelf.some(l=>l.id===q.lessonId)&&
                    <button type="button" onClick={()=>{P([]);open(shelf.find(l=>l.id===q.lessonId))}}>Review lesson</button>}
                </p>
              )}
            </fieldset>
          ))}
          {!result && <button className="primary">Submit answers</button>}
          <button type="button" onClick={() => { if (result || window.confirm("Leaving this test will discard your answers. Leave test?")) P([]); }}>
            Back to study material
          </button>
        </form>
      ) : active ? (
        <>
          <div className="tools">
            <button onClick={() => open(null)}>Back to Study Material</button>
            <button
              className="save-chapter" aria-pressed={Boolean(rec(active.id).bookmark)}
              onClick={() =>
                sync(active.id, "bookmark", !rec(active.id).bookmark)
              }
            >
              {rec(active.id).bookmark ? "Remove bookmark" : "Bookmark"}
            </button>
            <button onClick={() => window.print()}>Print / Save PDF</button>
          </div>
          <article className="panel unit">
            <p>
              {board} · Class {grade} · {active.subject}
            </p>
            <h2>{active.title}</h2>
            <p>
              {active.book} · {active.lang}
              {active.page && " · Printed page " + active.page}
            </p>
            {active.topic && active.topic !== active.title && (
              <h3>{active.topic}</h3>
            )}
            {active.note ? (
              <>
                {active.activity&&<p><strong>{active.activity}</strong> · Original exercise for this class. Read the chapter in the linked book.</p>}
                <strong>Learning goal</strong>
                <p>
                  {active.goal ||
                    "Explain " +
                      active.title.toLowerCase() +
                      " and use it in a practice question."}
                </p>
                <p>{active.note}</p>
                {active.example && (
                  <>
                    <strong>{active.activity?"Read this passage":"Worked example"}</strong>
                    <p>{active.example}</p>
                  </>
                )}
                {active.tip && active.tip!==active.goal && active.tip!==active.note && <><strong>Remember</strong><p>{active.tip}</p></>}
                <details key={active.id}>
                  <summary>
                    Try it · {active.question || active.quiz[0].prompt}
                  </summary>
                  <p>
                    {active.answer || active.quiz[0].answer} —{" "}
                    {active.quiz?.[0].explanation || active.note}
                  </p>
                </details>
                <Video
                  key={active.id}
                  question={{
                    prompt: active.question || active.quiz[0].prompt,
                    answer: active.answer || active.quiz[0].answer,
                  }}
                />
              </>
            ) : (
              <p>
                Open the official textbook below. After reading, close the book and explain one idea from this chapter in your own words.
              </p>
            )}
            {active.links?.length > 0 && (
              <section className="external-study">
                <h3>Khan Academy · Class {grade}</h3>
                <p>Choose a course to open in a new tab. Enter your progress here after studying. Khan Academy does not send scores automatically.</p>
                {coursesFor(active)}
              </section>
            )}
            {active.url && (
              <>
                {link(
                  active.url,
                  active.url === portal ? "Choose this book in the publisher’s library" : active.url.includes("textbook.php") ? "Open NCERT textbook · choose a chapter" : board === "CBSE"
                    ? !active.url.includes("ps.pdf")
                      ? "NCERT chapter PDF"
                      : "NCERT introductory pages"
                    : "Balbharati textbook PDF",
                )}
                {active.contents && <div>{link(active.contents,"View the contents page")}</div>}
                {active.number && !active.page && <p>Look for “{active.title}” in the contents of {active.book}.</p>}
                {active.page && (
                  <p>
                    Find “{active.title}” on printed page {active.page} of{" "}
                    {active.book}.
                  </p>
                )}
              </>
            )}
            {portal!==active.url && link(portal, publisher + " library")}
          </article>
          <div className="tools">
            {bank(active).length > 0 && (
              <>
                {options}
                <button className="primary" onClick={() => test([active])}>
                  Chapter test · {bank(active).length} available
                </button>
              </>
            )}
            <div className="chapter-meter" role="progressbar" aria-label="Chapter completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={rec(active.id).complete ? 100 : 0}><i style={{width: rec(active.id).complete ? "100%" : "0%"}} /></div>
            <button
              disabled={rec(active.id).complete}
              onClick={() => sync(active.id, "complete")}
            >
              {rec(active.id).complete ? "Completed" : "Mark complete"}
            </button>
            {nextChapter && <button onClick={()=>open(nextChapter)}>Next chapter · {nextChapter.title}</button>}
          </div>
        </>
      ) : (
        <>
          <strong>Class {grade} · {board}</strong>
          <Coach items={filtered} entries={entries} open={open} start={test}/>
          {routeChapter && !lesson && <p role="status">This chapter is outside your current course. Choose a chapter below.</p>}
          <div className="studyFilters">
            <label>
              Lesson language
              <select
                value={lang}
                onChange={(e) => {
                  L(e.target.value);
                  S("All");
                  reset();
                }}
              >
                {choices(shelf, "lang")}
              </select>
            </label>
            <label>
              Subject
              <select
                value={subject}
                onChange={(e) => {
                  S(e.target.value);
                  reset();
                }}
              >
                {choices(select({ board, grade, lang }), "subject")}
              </select>
            </label>
            <label>
              Textbook or collection
              <select value={bookFilter} onChange={e=>{setBook(e.target.value); C("All"); T("");}}>
                {choices(bookOptions,"book")}
              </select>
            </label>
            <label>
              Chapter or topic
              <select
                value={chapter}
                onChange={(e) => {
                  C(e.target.value);
                  T("");
                }}
              >
                <option>All</option>
                {available.map((l) => (
                  <option value={l.id} key={l.id}>
                    {l.title} · {l.book}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p>
            {shelf.filter((l) => rec(l.id).complete).length} of {shelf.length}{" "}
            entries completed · Class {grade}
          </p>
          {chapter === "All" && bookFilter==="All" && !only && !term.trim() && shelf.some(l=>l.links?.length && (subject==="All" || subject===l.subject)) && (
            <section className="panel unit external-study">
              <h2>Khan Academy · Class {grade}</h2>
              <p>Open a course in a new tab. Save your percentage here to see it on other devices. Khan Academy does not send scores automatically.</p>
              {shelf.filter(l => l.links?.length && (subject === "All" || subject === l.subject)).map(l =>
                <details key={l.id}>
                  <summary>{l.subject} · {l.id === 8306 ? "Foundation" : l.subject === "English" ? "Reading and vocabulary" : "Full course"}{external.some(r=>r.id===l.id) && " · Progress saved"}</summary>
                  {coursesFor(l)}
                </details>)}
            </section>
          )}
          <details className="panel unit">
            <summary>Find more textbooks · {publisher}</summary>
            <p>
              These are selected resources. Check your school’s edition and
              language. Most explanations are in English. Language exercises also use Hindi and Marathi.
            </p>
            <p>
              {board === "CBSE"
                ? "Look for Grade " +
                  grade +
                  " in the NCERT collection. Use the book title and printed page shown in each entry."
                : "Select Text Books, standard " +
                  grade +
                  ", your medium and subject. Check the syllabus year on your book."}
            </p>
            {link(portal, "Browse " + publisher)}
          </details>
          {last && (
            <button onClick={() => open(last)}>
              Continue learning · {last.title}
            </button>
          )}
          <div className="tools">
            <input
              aria-label="Search topics"
              placeholder="Search this class"
              value={term}
              onChange={(e) => T(e.target.value)}
            />
            <button aria-pressed={only} onClick={() => O(!only)}>
              {only ? "Show all" : "Bookmarks"}
            </button>
          </div>
          <details className="panel unit">
            <summary>Practice exams from visible topics</summary>
            <div className="tools">
              {options}
              <select
                aria-label="Exam type"
                value={type}
                onChange={(e) => Y(e.target.value)}
              >
                {["Subject", "Unit", "Midterm", "Final", "Mock"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
              <button
                disabled={!filtered.some((l) => bank(l).length)}
                onClick={() => test(filtered)}
              >
                Start {type.toLowerCase()} practice
              </button>
            </div>
            <p>
              Includes only entries with SmartPlay questions. These are practice
              sets, not official exam papers.
            </p>
          </details>
          {!filtered.length && (
            <p>No matching topics. Try a different search or clear your filters.</p>
          )}
          {[...new Set(filtered.map((l) => l.book))].map((book) => (
            <section key={book} className="studyGroup">
              <h3>{book}</h3>
              {!only && !term && chapter==="All" && filtered.some(l=>l.book===book && l.number) && <BookMeter items={shelf.filter(l=>l.book===book && l.number)} rec={rec} open={open}/>}
              {book === "Supplementary" && (
                <p>
                  Extra practice shared across boards. These topics may differ
                  from your textbook.
                </p>
              )}
              <div className="studyList">
                {filtered
                  .filter((l) => l.book === book)
                  .map((l) => (
                    <button
                      style={{ textAlign: "left" }}
                      key={l.id}
                      onClick={() => open(l)}
                    >
                      <small>
                        {l.subject} · {l.lang} ·{" "}
                        {l.activity || (l.note ? "Practice" : l.overview && !l.number ? "Book overview" : "Official resource")}
                      </small>
                      <br />
                      {l.number && !/^(Unit |[0-9]+[.])/.test(l.title) && l.number+". "}{l.title} {rec(l.id).bookmark ? " · Saved" : ""}{" "}
                      {rec(l.id).complete ? " · Complete" : ""}
                    </button>
                  ))}
              </div>
            </section>
          ))}
        </>
      )}
    </section>
  );
}

function BookMeter({items,rec,open}){
  const done=items.filter(l=>rec(l.id).complete).length;
  const next=items.find(l=>!rec(l.id).complete);
  return <div className="book-meter">
    <progress aria-label={items[0].book} max={items.length} value={done}/>
    <span>{done} of {items.length} complete</span>
    {next && <button onClick={()=>open(next)}>Next in book · {next.title}</button>}
  </div>;
}
