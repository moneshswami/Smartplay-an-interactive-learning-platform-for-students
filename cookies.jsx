import React, { useRef, useState, useEffect } from "react";
import { Cookie } from "lucide-react";
import "./cookies.css";

const key = "smartplay-cookies-v1";

function choice() {
  try {
    const value = localStorage.getItem(key);
    if (value === "all" || value === "essential") return value;
  } catch {}
  return null;
}

export function rememberTheme(theme) {
  if (choice() === "all") {
    try { localStorage.setItem("smartplay-theme", theme); } catch {}
  }
}

export function CookieChoices() {
  const dialog = useRef(null);
  const [settings, setSettings] = useState(false);
  const [theme, setTheme] = useState(false);
  const [warning, setWarning] = useState(false);

  useEffect(() => {
    if (!choice() && location.pathname.replace(/\/$/, "") !== "/privacy") {
      dialog.current.showModal();
    }
  }, []);

  function customise() {
    setTheme(choice() === "all");
    setSettings(true);
    if (!dialog.current.open) dialog.current.showModal();
    requestAnimationFrame(() => dialog.current?.querySelector("h2")?.focus());
  }

  function save(allow) {
    try {
      localStorage.setItem(key, allow ? "all" : "essential");
      if (allow) localStorage.setItem("smartplay-theme", document.documentElement.dataset.theme);
      else localStorage.removeItem("smartplay-theme");
      setWarning(false);
    } catch {
      setWarning(true);
    }
    dialog.current.close();
  }

  return <>
    <button className="cookie-link" onClick={customise}>Cookie settings</button>
    {warning && <span role="status">Your browser could not save this choice.</span>}
    <dialog className="cookie-panel" ref={dialog} aria-labelledby="cookie-title"
      onCancel={() => { if (!choice()) save(false); }}>
      <h2 id="cookie-title" tabIndex={-1}><Cookie aria-hidden="true" size={24} />
        {settings ? "Cookie settings" : "Use of cookies"}
      </h2>
      {settings ? <>
        <p><strong>Strictly necessary · Always on</strong><br />
          Keeps you signed in, saves your work and remembers your cookie choice.</p>
        <label><input type="checkbox" checked={theme} onChange={e => setTheme(e.target.checked)} />
          Remember light or dark mode on this device</label>
        <button className="save-choice" onClick={() => save(theme)}>Save choices</button>
        <button onClick={() => dialog.current.close()}>Cancel</button>
      </> : <>
        <p>SmartPlay uses cookies and browser storage to keep you signed in and save your work.
          With your permission, we’ll also remember your light or dark mode on this device.{" "}
          <a href="/privacy#cookies" target="_blank" rel="noopener noreferrer">Read our cookie policy</a>.</p>
        <button onClick={() => save(true)}>Accept All Cookies</button>
        <button onClick={() => save(false)}>Strictly Necessary Only</button>
        <button onClick={customise}>Cookie Settings</button>
      </>}
    </dialog>
  </>;
}
