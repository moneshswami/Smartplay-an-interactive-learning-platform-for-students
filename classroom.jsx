import React, { useState, useEffect } from "react";
import { Paper, Report } from "./extras.jsx";
import { subjects, makeQuestions } from "./questions.js";
import { Video } from "./video.jsx";
import { registeredShelf } from "./catalogue.js";
import { enter } from "./navigation.jsx";
export function Library({ begin, profile }) {
  const lessons = registeredShelf(profile).filter(l => l.note);
  const [filter, choose] = useState("All");
  return (
    <>
      <div className="tools">
        {["All", ...new Set(lessons.map(l=>l.subject))].map((name) => (
          <button
            className={filter === name ? "primary" : ""}
            key={name}
            onClick={() => choose(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <h2>Class {profile.grade} · {profile.board}</h2>
      {lessons.filter(l => filter === "All" || filter === l.subject).map(l => (
        <details className="panel unit" key={l.id}>
          <summary>{l.title} · {l.subject}</summary>
          <p>{l.note}</p>
          {l.example && <p>{l.example}</p>}
          <button onClick={() => enter("/app/study/"+l.id)}>Open lesson</button>
          {subjects.some(s => s.name === l.subject) && <button onClick={() => begin(l.subject)}>Practise {l.subject}</button>}
        </details>
      ))}
    </>
  );
}
const date = (value) =>
  new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }) + " IST";
export function Classroom({ student, profile, onResult }) {
  const role = profile.role || "Student",
    learner = role === "Student",
    teacher = role === "Teacher";
  const draftKey = "smartplay-exam-draft:"+student.uid;
  const cached = React.useMemo(() => {
    try { return learner ? JSON.parse(sessionStorage.getItem(draftKey)) : null; }
    catch { return null; }
  },[draftKey,learner]);
  const picks = React.useRef(cached?.picks || {});
  function persist(paper) {
    try {
      if (paper) sessionStorage.setItem(draftKey,JSON.stringify({paper,picks:picks.current}));
      else sessionStorage.removeItem(draftKey);
    } catch { say("This browser cannot save this attempt. Keep this page open."); }
  }
  const [data, set] = useState(null),
    [busy, lock] = useState(false),
    [message, say] = useState(""),
    [invite, show] = useState(""),
    [paper, start] = useState(cached?.paper || null);
  async function api(input) {
    const r = await fetch("/api/school", {
      method: input ? "POST" : "GET",
      headers: {
        "Content-Type": "application/json",
        "X-SmartPlay-Token": await student.getIdToken(),
      },
      body: input ? JSON.stringify(input) : undefined,
    });
    const result = await r.json().catch(() => null);
    if (!r.ok || !result)
      throw Error(
        result?.message || "Could not load classroom. Please refresh.",
      );
    return result;
  }
  async function run(input, after) {
    lock(true);
    say("");
    try {
      if (input) {
        const value = await api(input);
        if (input.action === "invite") {
          show(input.role + " code · " + value.code);
          return;
        }
        if (input.action === "start") {
          const attempt = {
            ...value,
            deadline: Date.now() + value.end - value.now,
            id: input.id,
            title: input.title,
          };
          picks.current = {}; persist(attempt); start(attempt);
          return;
        }
        if (input.action === "submit") { persist(null); start(null); }
        after?.();
        say(
          {
            join: "Student linked.",
            schedule: "Exam scheduled.",
            submit: "Exam submitted.",
            cancel: "Exam cancelled.",
            remove: "Connection removed.",
          }[input.action],
        );
      }
      const fresh = await api();
      set(fresh);
      if (input?.action === "submit")
        onResult?.(fresh.assignments.find((e) => e.id === input.id)?.result);
    } catch (e) {
      say(e.message);
    } finally {
      lock(false);
    }
  }
  useEffect(() => {
    run();
  }, []);
  const roster = data?.roster || [];
  const [draft, build] = useState([]),
    [group, choose] = useState(""),
    [left, tick] = useState(0);
  const examForm = React.useRef(null);
  useEffect(() => {
    if (!paper?.end) return;
    const update = () => {
      const sec = Math.ceil((paper.deadline - Date.now()) / 1000);
      tick(Math.max(0, sec));
      if (sec <= 0) {
        clearInterval(timer);
        examForm.current?.requestSubmit();
      }
    };
    const timer = setInterval(update, 500);
    update();
    return () => clearInterval(timer);
  }, [paper]);
  if (data?.pending)
    return (
      <section className="panel">
        <h2>Teacher verification</h2>
        <p>
          Complete your institution and teaching details in My profile. The site
          owner must verify them before you can manage students.
        </p>
        <button disabled={busy} onClick={() => run({ action: "request" })}>
          {data.requested
            ? "Update verification request"
            : "Request verification"}
        </button>
        <button onClick={() => run()}>Check status</button>
        <p role="status">
          {message || (data.requested ? "Pending review" : "")}
        </p>
      </section>
    );

  if (paper)
    return (
      <form
        ref={examForm}
        className="panel classroom"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          run({
            action: "submit",
            id: paper.id,
            answers: paper.questions.map((_, i) => form.get(String(i))),
          });
        }}
      >
        <h2>{paper.title}</h2>
        {paper.end && (
          <strong>
            {Math.floor(left / 60)} min {left % 60} sec left · Unanswered
            questions score zero.
          </strong>
        )}
        <p>Choose one answer per question. You can submit once.</p>
        {paper.questions.map((q, i) => (
          <fieldset key={i}>
            <legend>
              {i + 1}. {q.prompt}
            </legend>
            {q.options.map((o) => (
              <label key={o}>
                <input
                  required={!paper.end}
                  type="radio"
                  name={String(i)}
                  defaultChecked={picks.current[i] === o}
                  onChange={() => { picks.current[i]=o; persist(paper); }}
                  value={o}
                />
                {o}
              </label>
            ))}
          </fieldset>
        ))}
        <button className="primary" disabled={busy}>
          Submit exam
        </button>
        <p role="status">{message}</p>
      </form>
    );
  return (
    <div className="classroom">
      <div className="tools">
        <button disabled={busy} onClick={() => run()}>
          Refresh
        </button>
        <span role="status">{busy ? "Updating…" : message}</span>
      </div>
      {teacher && (
        <form
          className="panel schedule"
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget,
              f = new FormData(form);
            run(
              {
                action: "schedule",
                title: f.get("title"),
                subject: f.get("subject"),
                grade: Number(f.get("grade")),
                start: Date.parse(f.get("start") + ":00+05:30"),
                count: draft.length,
                paper: draft,
                duration: +f.get("duration"),
                marks: +f.get("marks"),
                pass: +f.get("pass"),
                targets: f.getAll("target"),
              },
              () => {
                form.reset();
                build([]);
                choose("");
              },
            );
          }}
        >
          <h2>Schedule an exam</h2>
          <label>
            Classroom
            <select value={group} onChange={(e) => choose(e.target.value)}>
              <option value="">All linked students</option>
              {data?.groups?.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
          {group && (
            <button
              type="button"
              onClick={() =>
                run({ action: "ungroup", id: group }, () => choose(""))
              }
            >
              Remove classroom
            </button>
          )}

          <label>
            Exam name
            <input required name="title" maxLength={80} />
          </label>
          <label>
            Subject
            <select name="subject" onChange={() => build([])}>
              {subjects.map((s) => (
                <option key={s.name}>{s.name}</option>
              ))}
            </select>
          </label>
          <label>
            Class
            <select name="grade" onChange={() => build([])}>
              {[1, 2, 3, 4, 5, 6].map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </label>
          <label>
            Questions to generate
            <select name="count" onChange={() => build([])}>
              <option>5</option>
              <option>10</option>
            </select>
          </label>
          <label>
            Start date and time (IST)
            <input type="datetime-local" name="start" required />
          </label>
          <fieldset>
            <legend>Select students</legend>
            {roster.length ? (
              roster
                .filter(
                  (l) =>
                    !group ||
                    data.groups
                      .find((g) => g.id === group)
                      ?.members.includes(l.child),
                )
                .map((l) => (
                  <label key={l.child}>
                    <input type="checkbox" name="target" value={l.child} />
                    {l.name} · Class {l.grade}
                  </label>
                ))
            ) : (
              <p>Link a student below to schedule an exam.</p>
            )}
          </fieldset>
          <button
            type="button"
            onClick={(e) => {
              const f = new FormData(e.currentTarget.form),
                name = prompt("New classroom name for selected students");
              if (name?.trim() && f.getAll("target").length)
                run({ action: "group", name, members: f.getAll("target") });
              else if (name) say("Select at least one student first.");
            }}
          >
            Save selection as classroom
          </button>
          <label>
            Duration in minutes (0 for untimed)
            <input
              name="duration"
              type="number"
              min="0"
              max="180"
              defaultValue="0"
              required
            />
          </label>
          <label>
            Total marks
            <input
              name="marks"
              type="number"
              min="1"
              max="1000"
              defaultValue="10"
              required
            />
          </label>
          <label>
            Passing marks
            <input
              name="pass"
              type="number"
              min="0"
              defaultValue="4"
              required
            />
          </label>
          <button
            type="button"
            onClick={(e) => {
              let f = new FormData(e.currentTarget.form);
              if (!draft.length || confirm("Replace the current draft?"))
                build(
                  makeQuestions(
                    f.get("subject"),
                    +f.get("grade"),
                    "Standard",
                    Date.now() % 10000,
                    +f.get("count"),
                  ),
                );
            }}
          >
            Generate MCQs & preview
          </button>
          <Paper paper={draft} set={build} />
          <p>
            {draft.length
              ? "The preview above will be assigned exactly as shown."
              : "Generate or add questions before scheduling."}
          </p>
          <button
            className="primary"
            disabled={busy || !roster.length || !draft.length}
          >
            Schedule exam
          </button>
        </form>
      )}
      {(teacher || learner) && (
        <section className="panel">
          <h2>{teacher ? "Scheduled exams" : "My exams"}</h2>
          {data && !data.assignments.length && <p>No exams assigned yet.</p>}
          {data?.assignments.map((e) => (
            <article key={e.id}>
              <h3>{e.title}</h3>
              <p>
                {e.subject} · Class {e.grade} · {e.count} questions{" "}
                {e.duration ? " · " + e.duration + " minutes" : ""}{" "}
                {e.marks ? " · " + e.marks + " marks · Pass at " + e.pass : ""}
              </p>
              <p>
                {date(e.start)} · {e.author}
              </p>
              {teacher ? (
                <>
                  <p>
                    Assigned to {e.recipients.join(", ")} · {e.submitted}/
                    {e.recipients.length} submitted
                  </p>
                  {e.start > data.now && (
                    <button
                      disabled={busy}
                      onClick={() => run({ action: "cancel", id: e.id })}
                    >
                      Cancel exam
                    </button>
                  )}
                </>
              ) : e.result ? (
                <details>
                  <summary>
                    Review score · {e.result.score}/{e.count}{" "}
                    {e.result.marks &&
                      " · " +
                        e.result.earned +
                        "/" +
                        e.result.marks +
                        " marks · " +
                        (e.result.earned >= e.result.pass
                          ? "Passed"
                          : "Needs practice")}
                  </summary>
                  {e.review.map((q, i) => (
                    <div className="answer-review" key={i}>
                      <strong>{q.prompt}</strong>
                      <p>
                        Your answer: {e.result.answers[i]} · Correct: {q.answer}
                      </p>
                      <p>{q.explanation}</p>
                      <Video question={q} />
                    </div>
                  ))}
                </details>
              ) : (
                <button
                  disabled={busy || e.start > data.now}
                  onClick={() =>
                    run({ action: "start", id: e.id, title: e.title })
                  }
                >
                  {e.start > data.now
                    ? "Upcoming · refresh at start time"
                    : "Start exam"}
                </button>
              )}
            </article>
          ))}
        </section>
      )}
      <section className="panel">
        <h2>{learner ? "Connect a parent or teacher" : "Link a student"}</h2>
        {learner ? (
          <>
            <p>
              Share a single-use code only with a trusted adult. Parents can see
              your exam results. Teachers can assign exams and see scores for
              their own exams.
            </p>
            <div className="tools">
              {["Parent", "Teacher"].map((r) => (
                <button
                  disabled={busy}
                  key={r}
                  onClick={() => run({ action: "invite", role: r })}
                >
                  Create {r.toLowerCase()} code
                </button>
              ))}
            </div>
            {invite && (
              <p className="notice">{invite} · Valid for 15 minutes</p>
            )}
          </>
        ) : (
          <form
            className="tools"
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              run({ action: "join", code: form.elements.code.value }, () =>
                form.reset(),
              );
            }}
          >
            <input
              name="code"
              aria-label="Student link code"
              required
              placeholder="16-character code"
            />
            <button disabled={busy}>Link student</button>
          </form>
        )}
        {roster.map((l) => (
          <article key={learner ? l.adult : l.child}>
            <strong>
              {learner
                ? l.adultName + " · " + l.role
                : l.name + " · Class " + l.grade}
            </strong>
            {!learner && (
              <>
                <Report l={l} period={profile.notifications} />
                {!l.results.length && <p>No submitted exams yet.</p>}
                {l.results
                  .sort((a, b) => b.at - a.at)
                  .map((r) => (
                    <p key={r.id}>
                      {r.title} · {r.score}/{r.total} · {date(r.at)}
                    </p>
                  ))}
              </>
            )}
            <button
              disabled={busy}
              onClick={() =>
                run({ action: "remove", id: learner ? l.adult : l.child })
              }
            >
              Unlink
            </button>
          </article>
        ))}
      </section>
    </div>
  );
}
