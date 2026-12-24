import React, { useState, useEffect } from "react";
import { Check, Flame, CloudCheck } from "lucide-react";
export function day(offset = 0) {
  return new Date(Date.now() + 19800000 - offset * 86400000)
    .toISOString()
    .slice(0, 10);
}
export function useStreak(history, student) {
  const [account, setAccount] = useState({ days: [], state: "loading" });
  const [today, setToday] = useState(day());
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const refresh = () => {
      setToday(day());
      setRetry((v) => v + 1);
    };
    const timer = setInterval(() => setToday(day()), 30000);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  useEffect(() => {
    let active = true;
    async function sync() {
      const identity = student
        ? { "X-SmartPlay-Token": await student.getIdToken() }
        : {};
      const response = await fetch("/api/streak", {
        cache: "no-store",
        headers: identity,
      });
      if (response.status === 401) {
        if (active) setAccount({ state: "guest", days: [] });
        return;
      }
      if (!response.ok) throw Error();
      const profile = await response.json();
      const missing = [...new Set(history.map((x) => x.day))].filter(
        (d) =>
          !profile.days.includes(d) &&
          /^20\d\d-\d\d-\d\d$/.test(d) &&
          d <= today,
      );
      while (missing.length) {
        const days = missing.splice(0, 30);
        const saved = await fetch("/api/streak", {
          method: "POST",
          headers: { ...identity, "Content-Type": "application/json" },
          body: JSON.stringify({ days }),
        });
        if (!saved.ok) throw Error();
        profile.days.push(...days);
      }
      if (active) setAccount({ ...profile, state: "synced" });
    }
    sync().catch(() => {
      if (active) setAccount((old) => ({ ...old, state: "offline" }));
    });
    return () => {
      active = false;
    };
  }, [history, today, retry]);
  const days = new Set([...account.days, ...history.map((x) => x.day)]);
  const done = days.has(today);
  let streak = 0;
  while (days.has(day(streak + (done ? 0 : 1)))) streak++;
  return { account, days, done, streak, retry: () => setRetry((v) => v + 1) };
}
export function Tracker({ info }) {
  const { days, streak, done, account } = info;
  const [selected, selectDate] = useState(null);
  return (
    <section className="tracker">
      <div className="track-title">
        <Flame fill="#ffb14b" color="#ffb14b" />
        <b>{streak} day streak</b>
      </div>
      <div className="week">
        {Array.from({ length: 7 }, (_, i) => {
          const date = day(6 - i);
          const checked = days.has(date);
          return (
            <button
              type="button"
              onClick={() => selectDate(selected === date ? null : date)}
              aria-pressed={selected === date}
              key={date}
              className={i === 6 ? "today" : ""}
              aria-label={date + (checked ? " completed" : " incomplete")}
            >
              <span>
                {new Date(date).toLocaleDateString("en-IN", {
                  weekday: "short",
                  timeZone: "UTC",
                })}
              </span>
              <b className={checked ? "done" : ""}>
                {checked ? <Check size={17} /> : Number(date.slice(-2))}
              </b>
            </button>
          );
        })}
      </div>
      <strong aria-live="polite">
        {selected
          ? new Date(selected).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              timeZone: "UTC",
            }) +
            (days.has(selected)
              ? " · Practice complete"
              : selected === day()
                ? " · Quiz still due"
                : " · No quiz completed")
          : done
            ? "Today’s practice is complete"
            : streak
              ? "Complete a quiz to keep your streak"
              : "Complete a quiz to start your streak"}
      </strong>
      <small>
        One finished quiz per day counts. Missing a day resets your streak at
        midnight IST.
      </small>
      <small className="sync">
        <CloudCheck size={15} />
        {account.state === "synced"
          ? "Streak synced to your account"
          : account.state === "loading"
            ? "Checking your streak…"
            : "Streak saved on this device"}
      </small>
    </section>
  );
}
