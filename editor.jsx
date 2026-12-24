import React, { useState, useEffect } from "react";
import { Pencil, Plus } from "lucide-react";
import "./editor.css";
const defaults = {
  title: "Learning Hub",
  welcome: "Ready for today’s practice?",
  finished: "Great work today!",
  intro: "Solve five maths questions and check each answer as you go.",
  start: "Start maths quiz",
  subjects: "Choose a subject",
  progress: "Your progress",
  blocks: [],
};
const labels = {
  title: "Page title",
  welcome: "Before practice",
  finished: "After practice",
  intro: "Description",
  start: "Quiz button",
  subjects: "Subject heading",
  progress: "Progress heading",
};
const destinations = [
  "Practice Tests",
  "Progress",
  "Game Zone",
  "Study Rooms",
  "Plans",
];
const colors = {
  Sky: "#dff3ff",
  Pink: "#ffe6ef",
  Mint: "#dcf8ed",
  Lilac: "#ede6ff",
};
const local = import.meta.env.DEV;
export function usePage(enabled, student) {
  const [saved, save] = useState(defaults);
  const [draft, edit] = useState(null);
  const [ready, enable] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, say] = useState("");
  useEffect(() => {
    async function read() {
      if (!enabled) return;
      const res = local
        ? null
        : await fetch("/api/page", {
            headers: { "X-SmartPlay-Token": await student.getIdToken() },
          });
      if (res && !res.ok) throw Error();
      const content = local
        ? JSON.parse(localStorage.getItem("page-preview"))
        : await res.json();
      save({ ...defaults, ...content });
      enable(true);
    }
    read().catch(() => say("Page editor unavailable. Refresh to retry."));
  }, []);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const body = JSON.stringify(draft);
      if (local) localStorage.setItem("page-preview", body);
      else {
        const response = await fetch("/api/page", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-SmartPlay-Token": await student.getIdToken(),
          },
          body,
        });
        if (!response.ok) throw Error();
      }
      save(draft);
      edit(null);
      say("Changes saved.");
    } catch {
      say("Save failed. Your draft is still open. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  return {
    content: draft || saved,
    draft,
    edit,
    ready,
    busy,
    submit,
    message,
    say,
  };
}
export function Editor({ model }) {
  const { content, draft, edit, ready, busy, submit, message, say } = model;
  if (!draft)
    return ready ? (
      <button
        className="edit-trigger"
        onClick={() => {
          say("");
          edit(content);
        }}
      >
        <Pencil size={16} />
        Edit page
      </button>
    ) : (
      <span>{message}</span>
    );
  const blocks = draft.blocks;
  function change(blocks) {
    edit({ ...draft, blocks });
  }
  function move(i, delta) {
    const next = [...blocks];
    next.splice(i + delta, 0, ...next.splice(i, 1));
    change(next);
  }
  return (
    <form className="editor" onSubmit={submit}>
      <fieldset disabled={busy}>
        <legend>Edit Learning Hub</legend>
        <details open>
          <summary>Page text</summary>
          <div className="fields">
            {Object.entries(labels).map(([key, label]) => (
              <label key={key}>
                {label}
                <input
                  required
                  maxLength={key === "intro" ? 220 : 65}
                  value={draft[key]}
                  onChange={(e) => edit({ ...draft, [key]: e.target.value })}
                />
              </label>
            ))}
          </div>
        </details>
        <h3>Add elements</h3>
        <div className="tools">
          {["Heading", "Text", "Card", "Button"].map((type) => (
            <button
              type="button"
              key={type}
              disabled={blocks.length >= 20}
              onClick={() =>
                change([
                  ...blocks,
                  {
                    id: crypto.randomUUID(),
                    type,
                    text: "New " + type.toLowerCase(),
                    color: "Sky",
                    target: destinations[0],
                  },
                ])
              }
            >
              <Plus size={15} />
              {type}
            </button>
          ))}
        </div>
        {blocks.map((item, i) => {
          function update(key, value) {
            change(
              blocks.map((b) => (b === item ? { ...b, [key]: value } : b)),
            );
          }
          return (
            <div className="block-edit" key={item.id}>
              <label>
                {item.type}
                <textarea
                  required
                  maxLength={item.type === "Button" ? 60 : 500}
                  value={item.text}
                  onChange={(e) => update("text", e.target.value)}
                />
              </label>
              <div className="tools">
                {item.type === "Button" && (
                  <select
                    aria-label="Button destination"
                    value={item.target}
                    onChange={(e) => update("target", e.target.value)}
                  >
                    {destinations.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                )}
                {item.type === "Card" && (
                  <select
                    aria-label="Card colour"
                    value={item.color}
                    onChange={(e) => update("color", e.target.value)}
                  >
                    {Object.keys(colors).map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                )}
                <button type="button" disabled={!i} onClick={() => move(i, -1)}>
                  Move up
                </button>
                <button
                  type="button"
                  disabled={i === blocks.length - 1}
                  onClick={() => move(i, 1)}
                >
                  Move down
                </button>
                <button
                  type="button"
                  onClick={() => change(blocks.filter((b) => b !== item))}
                >
                  Remove
                </button>
              </div>
            </div>
          );
        })}
        <div className="tools savebar">
          <button className="primary">
            {busy ? "Saving…" : "Save changes"}
          </button>
          <button
            type="button"
            onClick={() => {
              edit(null);
              say("");
            }}
          >
            Cancel
          </button>
          <span role="status">{message}</span>
        </div>
      </fieldset>
    </form>
  );
}
export function Elements({ items, go }) {
  return items.map((b) => (
    <div className="custom" key={b.id}>
      {b.type === "Heading" ? (
        <h2>{b.text}</h2>
      ) : b.type === "Button" ? (
        <button className="primary" onClick={() => go(b.target)}>
          {b.text}
        </button>
      ) : b.type === "Card" ? (
        <section className="panel" style={{ background: colors[b.color] }}>
          {b.text}
        </section>
      ) : (
        <p>{b.text}</p>
      )}
    </div>
  ));
}
