import { CookieChoices } from "./cookies.jsx";
import React, { useEffect, useState } from "react";

export const pages = {
  "/about": "About Us",
  "/help": "Help & Support",
  "/contact": "Contact Us",
  "/privacy": "Privacy Policy",
};
const supportEmail = import.meta.env.VITE_SUPPORT_EMAIL || "support@example.com";
const faqs = [
  [
    "How do I save Khan Academy progress?",
    "Go to Study Material, expand a course under Khan Academy and choose Record progress. Enter your percentage or select one from your own single-row CSV report. Choose Save progress. Open Study Material on another device to see it. This does not change your exam marks or connect your Khan Academy account.",
  ],
  [
    "How do I sign in?",
    "Choose Student, Parent or Teacher on the welcome screen. Use the sign-in method associated with your account. Follow the verification prompt if one appears.",
  ],
  [
    "How do I reset my password?",
    "For an email and password account, select Forgot password?, enter your account email and submit the form. Open the reset link in your inbox.",
  ],
  [
    "Where is Study Material?",
    "From the Learning Hub, select Study Material. Your profile sets the class and board. Choose a subject or open a Khan Academy course for extra practice. Official resource links open the publisher’s website.",
  ],
  [
    "How do I bookmark a chapter?",
    "Open a chapter in Study Material and select Bookmark. Return to the list and select Bookmarks to find saved chapters. Select Remove bookmark inside a chapter to undo it.",
  ],
  [
    "How do I keep my daily streak?",
    "Finish a quiz each day. SmartPlay counts activity by the calendar day in India, so several quizzes on one day count as one active day.",
  ],
  [
    "Where is the 16-character code to link my child?",
    "In the student account, open Exams. Under Connect a parent or teacher, choose Create parent code. In the parent account, find Link a student, enter the code in Student link code and select Link student. Each code works once and expires after 15 minutes.",
  ],
  [
    "Where can I find a scheduled exam?",
    "In the student account, open Exams. Your teacher must select you for the assignment. If it shows Upcoming, refresh at the start time.",
  ],
];
function Help() {
  const [query, setQuery] = useState("");
  const matches = faqs.filter((pair) =>
    pair.join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <label className="faq-search">
        Search help topics
        <input
          type="search"
          value={query}
          placeholder="Try “parent code” or “bookmark”"
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <p role="status">
        {matches.length} {matches.length === 1 ? "answer" : "answers"}
      </p>
      {matches.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
      {!matches.length && (
        <button onClick={() => setQuery("")}>Show all answers</button>
      )}
    </>
  );
}
function Contact() {
  return (
    <>
      <p>
        Tell us what you were trying to do, which screen you were on and what
        happened. A short description is enough.
      </p>
      <h2>Email support</h2>
      <p>This link opens a draft in your email app. You can review it before sending.</p>
      <a href={"mailto:" + supportEmail}>{supportEmail}</a>
      <p>
        Please leave out passwords, linking codes and children’s personal
        information.
      </p>
    </>
  );
}
function About() {
  return (
    <>
      <p>
        SmartPlay began as a final-year engineering project built around a
        simple question: how can a student practise something new and find out
        what to work on next?
      </p>
      <h2>Learning, one chapter at a time</h2>
      <p>
        Students in Classes 1–6 can browse CBSE and Maharashtra State Board
        resources, practise questions, read explanations and take assigned
        exams. Study Material combines original SmartPlay lessons and exercises
        with links to official textbook resources. Coverage varies by class,
        subject and language.
      </p>
      <h2>A shared view of progress</h2>
      <p>
        Parents can follow a linked child’s progress. Verified teachers can
        organise classrooms and schedule exams for selected students.
      </p>
      <a href="/help">Find your way around SmartPlay →</a>
    </>
  );
}
function Privacy() {
  return (
    <>
      <p>
        SmartPlay uses account and learning information to sign you in, save
        your work and show the right information to your family or classroom.
      </p>
      <h2>Accounts and profiles</h2>
      <p>
        Firebase Authentication handles email and password, Google and Apple
        sign-in. SmartPlay uses your Firebase account identifier and
        verification status. The profile records your display name, role and the
        details you supply, such as class, board, medium, institution, teaching
        information or guardian consent.
      </p>
      <h2>Learning and linked accounts</h2>
      <p>
        The study coach saves topic estimates based on quiz answers. Your search text stays in your browser.
        The site backend saves profiles, bookmarks, chapter activity, streak
        days, practice results, classroom links, exam assignments and
        submissions in its object storage. A linked parent can view a child’s
        progress and results. Verified teachers manage their linked students and
        see results for their own exams. The project owner reviews teacher
        verification requests. Treat single-use linking codes as private.
        Study rooms store account identifiers, answers and scores on the server. Your classmate sees your score, not your account details. Room access expires after 30 minutes. Keep your code private.
      </p>
      <h2 id="cookies">Cookies and browser storage</h2>
      <p>
        Essential storage keeps your sign-in session, navigation, exam answers and cookie choice on this device.
        Optional storage remembers your light or dark mode between visits. Choose Cookie settings in the footer to change your choice.
        Selecting Strictly Necessary Only removes your saved theme. You can still switch modes while the page is open. SmartPlay also saves device-specific items such as practice
        history, room codes and sample plan selections. Sign out when you finish
        on a shared computer.
      </p>
      <h2>Other websites</h2>
      <p>
        Opening a Khan Academy course, an official textbook or loading a YouTube explanation connects
        your browser to that provider. For external courses, SmartPlay stores the course choice, saved percentage, entry method and time with your account. CSV files are read on your device. Only the selected percentage and course details go to SmartPlay. Use Update progress and Clear progress to remove the percentage. Its privacy practices apply there.
      </p>
      <h2>Corrections, deletion and retention</h2>
      <p>
        A guardian can request a correction or deletion through{" "}
        <a href="/contact">Contact Us</a>.
        Describe the request without sending a child’s private details in the
        first message. SmartPlay has not published a retention period. You can ask support about a particular record.
      </p>
    </>
  );
}
const content = {
  "/about": About,
  "/help": Help,
  "/contact": Contact,
  "/privacy": Privacy,
};
export function Footer() {
  return (
    <footer className="site-footer">
      <a className="footer-brand" href="/">
        SmartPlay
      </a>
      <nav aria-label="Information">
        {Object.entries(pages).map(([url, title]) => (
          <a key={url} href={url}>
            {title}
          </a>
        ))}
        <CookieChoices />
      </nav>
    </footer>
  );
}
export function Information({ path }) {
  const Page = content[path];
  useEffect(() => {
    document.title = pages[path] + " | SmartPlay";
  }, [path]);
  return (
    <main className="info-shell">
      <a href="/" className="back-home">
        ← Back to SmartPlay
      </a>
      <article>
        <h1>{pages[path]}</h1>
        <Page />
      </article>
    </main>
  );
}
