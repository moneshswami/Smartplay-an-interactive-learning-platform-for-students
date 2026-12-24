import React, { useEffect, useState } from "react";
import { day } from "./streak.jsx";
import { all as course } from "./catalogue.js";
export async function call(student, input) {
  const res = await fetch("/api/school", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-SmartPlay-Token": await student.getIdToken(),
    },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw Error("Could not save or load data. Try again.");
  return res.json();
}
export function Reviews({ student }) {
  const [items, set] = useState([]),
    [msg, say] = useState("");
  async function get(id) {
    try {
      if (id) await call(student, { action: "approve", id });
      set((await call(student, { action: "reviews" })).pending);
      say("");
    } catch (e) {
      say(e.message);
    }
  }
  useEffect(() => {
    get();
  }, []);
  return (
    <section className="panel">
      <h2>Teacher verification</h2>
      <p>
        Check the applicant’s school and qualifications independently before
        granting access.
      </p>
      {items.map((t) => (
        <article key={t.id}>
          {t.name} · {t.email} · {t.school} · {t.qualification} · {t.subjects}{" "}
          <button onClick={() => get(t.id)}>Approve teacher</button>
        </article>
      ))}
      {msg || (!items.length && "No pending requests.")}{" "}
      <button onClick={() => get()}>Refresh</button>
    </section>
  );
}
export function Report({ l, period }) {
  const [days, set] = useState(period === "Monthly" ? 30 : 7);
  const list = l.results.filter(
      (r) => !days || r.at >= Date.now() - days * 86400000,
    ),
    scores = {};
  for (const r of list) {
    const t = (scores[r.subject] ??= { score: 0, total: 0 });
    t.score += r.score;
    t.total += r.total;
  }
  const lines = Object.entries(scores).map(
    ([s, r]) =>
      s +
      " · " +
      r.score +
      "/" +
      r.total +
      " · " +
      (r.score / r.total >= 0.8
        ? "Strength"
        : r.score / r.total < 0.6
          ? "Needs practice"
          : "Developing"),
  );
  for (const r of list) {
    if (r.missed?.length)
      lines.push(
        "Review · " + r.title + " · " + r.missed.slice(0, 3).join(" / "),
      );
  }
  let streak = 0,
    offset = l.days?.includes(day()) ? 0 : 1;
  while (l.days?.includes(day(offset + streak))) streak++;
  const activity =
    l.activity
      ?.sort((a, b) => b.at - a.at)
      .filter((x) => !days || x.at >= Date.now() - days * 86400000)
      .map((x) => course.find((c) => c.id === x.id)?.title)
      .filter(Boolean) || [];
  const extra = l.days
    ? [
        "Practice quizzes · " +
          (l.practice || []).filter((x) => !days || x.day >= day(days - 1))
            .length,
        "Current streak · " + streak + " days",
        "Recent lessons · " + (activity.join(", ") || "None"),
        ...l.upcoming.map(
          (e) =>
            "Upcoming · " +
            e.title +
            " · " +
            new Date(e.start).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
            }) +
            " IST",
        ),
      ]
    : [];
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          [
            l.name,
            days ? "Last " + days + " days" : "All time",
            ...extra,
            ...lines,
            ...list.map((r) =>
              [
                new Date(r.at).toLocaleDateString(),
                r.title,
                r.subject,
                r.score + "/" + r.total,
              ].join(" · "),
            ),
          ].join("\n"),
        ],
        { type: "text/plain;charset=utf-8" },
      ),
    );
    a.download = "SmartPlay-report.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }
  return (
    <>
      <div className="tools">
        <select
          aria-label="Report period"
          value={days}
          onChange={(e) => set(+e.target.value)}
        >
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="0">All time</option>
        </select>
        <button onClick={download}>Download report</button>
      </div>
      {[...extra, ...lines].map((s, i) => (
        <p key={i}>{s}</p>
      ))}
      {!list.length && <p>No exams in this period.</p>}
    </>
  );
}
export function Paper({ paper, set }) {
  const [idx, edit] = useState(-1),
    [adding, show] = useState(false);
  const q = paper[idx];
  function open(i) {
    edit(i);
    show(true);
  }
  return (
    <section className="panel">
      <h2>Question paper · {paper.length}</h2>
      {paper.map((item, i) => (
        <details key={i}>
          <summary>
            {i + 1}. {item.prompt}
          </summary>
          <p>{item.options.join(" · ")}</p>
          <p>
            Answer · {item.answer} — {item.explanation}
          </p>
          <button type="button" onClick={() => open(i)}>
            Edit
          </button>
          <button
            type="button"
            onClick={() => {
              show(false);
              set(paper.filter((_, j) => i !== j));
            }}
          >
            Delete
          </button>
        </details>
      ))}
      <button
        disabled={paper.length >= 50}
        type="button"
        onClick={() => open(-1)}
      >
        Add question
      </button>
      {adding && (
        <div key={idx} className="schedule">
          <label>
            Question
            <input defaultValue={q?.prompt} maxLength={350} />
          </label>
          {[0, 1, 2, 3].map((i) => (
            <label key={i}>
              Choice {i + 1}
              <input maxLength={160} defaultValue={q?.options[i]} />
            </label>
          ))}
          <label>
            Correct choice
            <select defaultValue={q ? q.options.indexOf(q.answer) : 0}>
              {[0, 1, 2, 3].map((i) => (
                <option value={i} key={i}>
                  {i + 1}
                </option>
              ))}
            </select>
          </label>
          <label>
            Explanation
            <input maxLength={500} defaultValue={q?.explanation} />
          </label>
          <button
            type="button"
            onClick={(e) => {
              const host = e.currentTarget.parentNode;
              const [prompt, ...values] = [
                  ...host.querySelectorAll("input"),
                ].map((el) => el.value.trim()),
                explanation = values.pop();
              if (
                !prompt ||
                !explanation ||
                values.includes("") ||
                new Set(values.map((v) => v.toLowerCase())).size !== 4 ||
                paper.some(
                  (x, i) =>
                    i !== idx &&
                    x.prompt.toLowerCase() === prompt.toLowerCase(),
                )
              ) {
                host.querySelector("output").textContent =
                  "Enter a unique question, four different choices and an explanation.";
                return;
              }
              let out = paper.slice();
              out[idx === -1 ? out.length : idx] = {
                prompt,
                options: values,
                answer: values[+host.querySelector("select").value],
                explanation,
              };
              set(out);
              show(false);
            }}
          >
            Save question
          </button>
          <button type="button" onClick={() => show(false)}>
            Cancel edit
          </button>
          <output />
        </div>
      )}
    </section>
  );
}
