import React, { useEffect, useRef, useState } from "react";
import { CirclePlay } from "lucide-react";
const lessons = {
  "+": ["Addition", "fsTD_jqseBA"],
  "−": ["Subtraction", "AO9bHbUdg-M"],
  "×": ["Multiplication", "RNxwasijbAo"],
  Roots: ["Parts of a plant", "A-xScqCN0GA"],
  Butterfly: ["Living and nonliving things", "sHdmmDlnPSA"],
  Melting: ["Changes of state", "RLIOV5f_WzY"],
  Heart: ["The circulatory system", "Dw0WO2XZ5fM"],
  "An object blocks light": ["Light and shadows", "SJeiifQw9sk"],
  Filtration: ["Separating mixtures", "BihdNtS4BzE"],
  Oxygen: ["Photosynthesis", "Iln136eMl4g"],
  "Melting wax": ["Changes of state", "RLIOV5f_WzY"],
  Tiger: ["Nouns", "UejW-WQpujs"],
  Boxes: ["Plural nouns", "ETzngG8N3AU"],
  Reads: ["Verbs", "0T9xMqvjdLk"],
  Brought: ["Irregular verbs", "ZKr--3HpP_A"],
  Bright: ["Adjectives", "pt-cjNaErxI"],
  Because: ["Subordinating conjunctions", "IKrRuDWEP68"],
  "She and I walked home.": ["Subject pronouns", "q5HmV3Czl6g"],
  Swiftly: ["Adverbs", "4uMhQPNq0QI"],
};
let api;
function loadPlayer() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!api)
    api = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      window.onYouTubeIframeAPIReady = () => resolve(window.YT);
      script.onerror = () => {
        api = null;
        reject(new Error("Player unavailable"));
      };
      document.head.append(script);
    });
  return api;
}
export function Video({ question }) {
  const [open, toggle] = useState(false);
  const [status, setStatus] = useState("");
  const holder = useRef(null);
  const lesson =
    lessons[question.answer] || lessons[question.prompt.match(/[+−×]/)?.[0]];
  const [title, id] = lesson || [];
  useEffect(() => {
    if (!open || !id) return;
    let active = true,
      player;
    const box = holder.current;
    setStatus("Loading lesson…");
    const fallback = () => {
      if (active)
        setStatus("Use the YouTube link below if the player is unavailable.");
    };
    const timer = setTimeout(fallback, 12000);
    loadPlayer()
      .then((YT) => {
        if (!active) return;
        const frame = document.createElement("iframe");
        frame.title = title + " video explanation";
        frame.src =
          "https://www.youtube-nocookie.com/embed/" +
          id +
          "?enablejsapi=1&playsinline=1&rel=0&origin=" +
          encodeURIComponent(location.origin);
        frame.allowFullscreen = true;
        frame.referrerPolicy = "strict-origin-when-cross-origin";
        box.replaceChildren(frame);
        player = new YT.Player(frame, {
          events: {
            onReady: () => {
              clearTimeout(timer);
              if (active) setStatus("");
            },
            onError: fallback,
          },
        });
      })
      .catch(fallback);
    return () => {
      active = false;
      clearTimeout(timer);
      player?.destroy();
      box.replaceChildren();
    };
  }, [open, id, title]);
  if (!lesson) return null;
  return (
    <div className="lesson">
      <button
        className="video-toggle"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        <CirclePlay size={19} />
        {open ? "Hide video" : "Watch video"} · {title}
      </button>
      {open && (
        <div>
          <div ref={holder} />
          <small role="status">{status}</small>
          <a
            target="_blank"
            rel="noopener noreferrer"
            href={"https://www.youtube.com/watch?v=" + id}
          >
            Open on YouTube
          </a>
        </div>
      )}
    </div>
  );
}
