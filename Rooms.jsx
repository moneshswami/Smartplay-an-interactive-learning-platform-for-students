import React, { useEffect, useState, useRef } from "react";
import { call } from "./extras.jsx";
export function Rooms({ student, profile, onFinish }) {
  const key = "duel:" + student.uid;
  const [room, set] = useState(null),
    [code, type] = useState(""),
    [error, say] = useState(""),
    [busy, lock] = useState(false);
  const live = useRef(true),
    pending = useRef(false);
  async function send(op, extra = {}) {
    if (pending.current) return;
    pending.current = true;
    if (op !== "poll") lock(true);
    try {
      const r = await call(student, {
        action: "room",
        op,
        code: room?.code || code,
        ...extra,
      });
      if (!live.current) return;
      set(r);
      say("");
      try {
        sessionStorage.setItem(key, r.code);
      } catch {}
      if (r.entry) onFinish(r.entry);
    } catch {
      if (live.current)
        say(
          op === "join"
            ? "Check the code. Use the same class and board in a room with a free seat."
            : "Cannot reach this room. Check your connection or start a new room if the code expired.",
        );
    } finally {
      pending.current = false;
      if (live.current) lock(false);
    }
  }
  useEffect(() => {
    live.current = true;
    try {
      const saved = sessionStorage.getItem(key);
      if (saved) send("join", { code: saved });
    } catch {}
    return () => {
      live.current = false;
    };
  }, []);
  useEffect(() => {
    if (!room || room.review || room.question || error) return;
    const timer = setInterval(() => {
      if (!document.hidden) send("poll");
    }, 3000);
    return () => clearInterval(timer);
  }, [room, error]);
  return (
    <section className="panel quiz">
      <h2>Maths together</h2>
      <p>
        Class {profile.grade} · {profile.board} · Five rounds
      </p>
      {error && <p role="alert">{error}</p>}
      {!room ? (
        <>
          <p>
            Invite one classmate on a second device. Use separate student
            accounts. Each round opens when both of you have answered.
          </p>
          <button
            className="primary"
            disabled={busy}
            onClick={() => send("create")}
          >
            Create room
          </button>
          <form
            className="form room"
            onSubmit={(e) => {
              e.preventDefault();
              send("join");
            }}
          >
            <label>
              Room code
              <input
                required
                pattern="[A-F0-9]{10}"
                maxLength={10}
                placeholder="10 characters"
                value={code}
                onChange={(e) => type(e.target.value.trim().toUpperCase())}
              />
            </label>
            <button disabled={busy}>Join room</button>
          </form>
        </>
      ) : (
        <>
          <p>
            Room <strong>{room.code}</strong> · Expires at{" "}
            {new Date(room.ends).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
          <div aria-live="polite">
            {!room.ready ? (
              <p>
                Waiting for your classmate. Share the code privately. It lasts
                30 minutes.
              </p>
            ) : (
              <>
                <h3>
                  You {room.score} · Classmate {room.peer}
                </h3>
                <progress
                  aria-label="Rounds completed"
                  value={room.round}
                  max={room.total}
                />
                {room.waiting && (
                  <p>Answer locked in. Waiting for your classmate…</p>
                )}
                {room.question && (
                  <>
                    <p>
                      Round {room.round + 1} of {room.total}
                    </p>
                    <h2>{room.question.prompt}</h2>
                    <div className="options">
                      {room.question.options.map((v, i) => (
                        <button
                          key={i}
                          disabled={busy}
                          onClick={() =>
                            send("answer", { choice: i, round: room.round })
                          }
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {room.review && (
                  <>
                    <h2>
                      {room.score === room.peer
                        ? "It’s a tie!"
                        : room.score > room.peer
                          ? "You won!"
                          : "Your classmate won!"}
                    </h2>
                    <p>Saved in Progress</p>
                    {room.review.map((q) => (
                      <details key={q.prompt}>
                        <summary>
                          {q.prompt} ·{" "}
                          {q.selected === q.answer ? "Correct" : "Review"}
                        </summary>
                        <p>
                          You chose {q.selected}. Answer · {q.answer}
                        </p>
                        <p>{q.explanation}</p>
                      </details>
                    ))}
                  </>
                )}
              </>
            )}
          </div>
          {error && (
            <button disabled={busy} onClick={() => send("poll")}>
              Retry
            </button>
          )}
          <button
            disabled={busy}
            onClick={() => {
              try {
                sessionStorage.removeItem(key);
              } catch {}
              set(null);
              type("");
              say("");
            }}
          >
            Back to rooms
          </button>
        </>
      )}
    </section>
  );
}
