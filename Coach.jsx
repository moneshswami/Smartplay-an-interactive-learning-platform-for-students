import React, { useState } from "react";
import { findHelp, suggestions } from "./coach.js";
import "./coach.css";
export function Coach({ items, entries, open, start }) {
  const [text, type] = useState(""),
    [query, set] = useState("");
  const picks = query ? findHelp(items, query) : suggestions(items, entries);
  if (!items.length) return null;
  return (
    <aside className="coach panel" aria-label="Study coach">
      <h2>Study coach</h2>
      <p>
        Find an explanation in your lessons or try a topic picked from your
        recent answers.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          set(text.trim());
        }}
      >
        <input
          aria-label="Ask the study coach"
          maxLength={160}
          placeholder="What are fractions?"
          value={text}
          onChange={(e) => type(e.target.value)}
        />
        <button className="primary">Find help</button>
        {query && (
          <button
            type="button"
            onClick={() => {
              type("");
              set("");
            }}
          >
            Reset
          </button>
        )}
      </form>
      <div className="coach-grid" aria-live="polite">
        {!picks.length && (
          <p>Try a different topic word or clear your filters.</p>
        )}
        {picks.map((l) => {
          const entry = entries.find((e) => e.id === l.id);
          const tag = entry?.skill
            ? entry.skill.p < 0.7
              ? "Review again"
              : "Keep practising"
            : entry?.read
              ? "Continue"
              : "Explore";
          return (
            <section key={l.id}>
              <small>
                {tag} · {l.subject}
              </small>
              <h3>{l.title}</h3>
              {query && <p>{l.note}</p>}
              <div>
                <button onClick={() => open(l)}>Read lesson</button>
                <button onClick={() => start([l], true)}>Quick quiz</button>
              </div>
            </section>
          );
        })}
      </div>
      <small>
        Suggestions adapt to your SmartPlay quizzes. They do not affect your
        marks.
      </small>
    </aside>
  );
}
