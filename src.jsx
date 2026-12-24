import { rememberTheme } from "./cookies.jsx";
import {routes,locationFor,Navigation,enter,useLocation} from "./navigation.jsx";
import { registeredShelf, resumeLesson } from "./catalogue.js";
import { Study } from "./study.jsx";
import { Reviews, call } from "./extras.jsx";
import { Classroom, Library } from "./classroom.jsx";
import { NotebookPen, LibraryBig } from "lucide-react";
import { Session, Login } from "./login.jsx";
import { usePage, Editor, Elements } from "./editor.jsx";
import { Tracker, useStreak, day } from "./streak.jsx";
import {
  BookOpen,
  ClipboardList,
  ChartColumn,
  Gamepad2,
  Users,
  Layers,
  GraduationCap,
  Calculator,
  FlaskConical,
  BookOpenText,
  Flame,
} from "lucide-react";
const icons = [
  BookOpen,
  ClipboardList,
  ChartColumn,
  Gamepad2,
  Users,
  Layers,
  NotebookPen,
  LibraryBig,
  BookOpen,
];
const subjectIcons = [Calculator, FlaskConical, BookOpenText];
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { makeQuestions, subjects } from "./questions.js";
import "./style.css";
import "./dashboard.css";
import "./light.css";
import { Video } from "./video.jsx";
import { Sun, Moon } from "lucide-react";
import "./night.css";
import "./academy.css";
import { Footer, Information, pages } from "./public-pages.jsx";
import "./editorial.css";
function Theme() {
  const [dark, setDark] = useState(
    document.documentElement.dataset.theme === "dark",
  );
  const label = dark ? "Light mode" : "Dark mode";
  return (
    <button
      className="theme-toggle"
      aria-label={label}
      title={label}
      onClick={() => {
        const next = dark ? "light" : "dark";
        document.documentElement.dataset.theme = next;
        setDark(!dark);
        rememberTheme(next);
      }}
    >
      {dark ? <Sun size={19} /> : <Moon size={19} />}
      <span>{label}</span>
    </button>
  );
}
import { Shuffle, Play, Sparkles, Trophy } from "lucide-react";

const initial = {
  board: "CBSE",
  grade: 3,
  history: [],
  tests: [],
  rooms: {},
  plan: "Free",
};
const navigation = [
  ["Learning Hub", "⌂"],
  ["Practice Tests", "▤"],
  ["Progress", "◫"],
  ["Game Zone", "✧"],
  ["Study Rooms", "♧"],
  ["Plans", "◇"],
  ["Exams"],
  ["Lessons"],
  ["Study Material"],
];
const roles = ["Student", "Admin"];
const plans = [
  {
    name: "Free",
    price: "₹0",
    items: ["Subject practice", "Instant feedback", "Math Sprint"],
  },
  {
    name: "Plus",
    price: "₹199",
    items: [
      "Practice and progress",
      "Parent learning reports",
      "Challenge practice",
    ],
  },
  {
    name: "Family",
    price: "₹349",
    items: [
      "Plus learning features",
      "Designed for siblings",
      "Parent study planning",
    ],
  },
];
function load(key) {
  try {
    return { ...initial, ...JSON.parse(localStorage.getItem(key)) };
  } catch {
    return initial;
  }
}

function App({ student, profile, onProfile, registration }) {
  const key = "smartplay-2:" + student.uid;
  const model = usePage(profile.owner, student);
  const copy = model.content;
  const [stored, setData] = useState(() => load(key));
  const data = profile
    ? { ...stored, grade: profile.grade, board: profile.board }
    : stored;
  const url = useLocation();
  const [, , slug, chapterId] = location.pathname.split("/");
  const adult = ["Teacher","Parent"].includes(profile.role);
  const home = adult ? "/app/"+profile.role.toLowerCase() : "/app/dashboard";
  const page = Object.keys(routes).find(key => routes[key]===slug) || "Learning Hub";
  React.useLayoutEffect(() => {
    const valid = adult ? location.pathname === home : Object.values(routes).includes(slug) && (!chapterId || slug==="study");
    if (!valid || !history.state?.sp?.series) enter(valid ? url : home,true);
    const pos=history.state?.sp?.scroll || 0;
    const frame=requestAnimationFrame(()=>window.scrollTo(0,pos));
    return ()=>cancelAnimationFrame(frame);
  },[url,home]);
  const [role, setRole] = useState("Student");
  const [recentLesson, setRecentLesson] = useState(null);
  React.useEffect(() => {
    if (page !== "Learning Hub" || role !== "Student") return;
    let current = true;
    setRecentLesson(null);
    call(student, { action: "study" }).then(({entries}) => {
      if (current) setRecentLesson(resumeLesson(registeredShelf(profile),entries));
    }).catch(() => {});
    return () => { current = false; };
  }, [student, page, role, profile.grade, profile.board]);
  const savedQuiz = React.useMemo(() => {
    try { return JSON.parse(sessionStorage.getItem(key+":quiz")); } catch { return null; }
  },[key]);
  const [session, setSession] = useState(savedQuiz?.session || null);
  const [index, setIndex] = useState(savedQuiz?.index || 0);
  const [answers, setAnswers] = useState(savedQuiz?.answers || []);
  const [complete, setComplete] = useState(savedQuiz?.complete || false);
  React.useEffect(() => { try { sessionStorage.setItem(key+":quiz",JSON.stringify({session,index,answers,complete})); } catch {} },[key,session,index,answers,complete]);
  const [code, setCode] = useState("");
  const [notice, setNotice] = useState("");
  const [difficulty, setDifficulty] = useState("Standard");
  const info = useStreak(data.history, student);
  const { streak } = info;
  const accuracy = data.history.length
    ? Math.round(
        (100 * data.history.reduce((a, b) => a + b.score, 0)) /
          data.history.reduce((a, b) => a + b.total, 0),
      )
    : null;
  React.useEffect(() => {
    if (["Parent", "Teacher"].includes(profile.role)) return;
    let live = true;
    call(student, { action: "history" })
      .then(({ items }) => {
        if (!live) return;
        setData((old) => {
          const ids = new Set(old.history.map((h) => h.uid));
          const missing = items.filter((i) => !ids.has(i.uid));
          if (!missing.length) return old;
          const next = {
            ...old,
            history: [...old.history, ...missing].sort((a, b) =>
              b.day.localeCompare(a.day),
            ),
          };
          try {
            localStorage.setItem(key, JSON.stringify(next));
          } catch {}
          return next;
        });
      })
      .catch(() => {
        if (live)
          setNotice(
            "Practice sync unavailable. Saved activity on this device is still available.",
          );
      });
    return () => {
      live = false;
    };
  }, [student.uid]);
  function update(patch) {
    if (
      patch.history?.[0] &&
      !patch.history[0].examId &&
      !patch.history[0].uid
    ) {
      const entry = {
        ...patch.history[0],
        grade: Number(patch.history[0].grade),
        uid: crypto.randomUUID(),
      };
      patch.history[0] = entry;
      call(student, { action: "history", entry }).catch(() =>
        setNotice("Practice saved locally. Cloud sync unavailable."),
      );
    }
    const next = { ...data, ...patch };
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      setNotice("Device storage unavailable.");
    }
    setData(next);
  }

  function go(next, resume = false) {

    enter(locationFor(next) + (resume && recentLesson ? "/"+encodeURIComponent(recentLesson.id) : ""));

    setNotice("");
    window.scrollTo(0, 0);
  }
  function begin(
    subject,
    label = subject,
    grade = data.grade,
    seed = Date.now() % 1000,
  ) {
    if (session && !complete && !window.confirm("Starting a new practice will discard your previous practice answers. Continue?")) return;
    enter(locationFor("Practice Tests"));
    setSession({
      label,
      subject,
      grade,
      board: data.board,
      questions: makeQuestions(subject, Number(grade), difficulty, seed),
    });
    setIndex(0);
    setAnswers([]);
    setComplete(false);
    window.scrollTo(0, 0);
  }
  const question = session?.questions[index];
  const score = session
    ? session.questions.filter((q, i) => q.answer === answers[i]).length
    : 0;
  function advance() {
    if (index < session.questions.length - 1) {
      setIndex(index + 1);
      return;
    }
    update({
      history: [
        {
          label: session.label,
          subject: session.subject,
          grade: session.grade,
          board: session.board,
          score,
          total: session.questions.length,
          day: day(),
        },
        ...data.history,
      ],
    });
    setComplete(true);
  }
  function createRoom() {
    const newCode = crypto.randomUUID().slice(0, 6).toUpperCase();
    update({
      rooms: {
        ...data.rooms,
        [newCode]: { grade: data.grade, seed: Date.now() % 1000 },
      },
    });
    setCode(newCode);
    setNotice("Room " + newCode + " is ready for a shared-device challenge.");
  }
  function subjectCards() {
    return (
      <div className="subject-grid">
        {subjects.map((s, i) => (
          <button
            key={s.name}
            className={"subject " + s.color}
            onClick={() => begin(s.name)}
          >
            <span className="subject-icon">
              {React.createElement(subjectIcons[i], { size: 28 })}
            </span>
            <span className="motif" aria-hidden="true">
              {["➗", "🪐", "📚"][i]}
            </span>
            <strong>{s.name}</strong>
            <span>{s.topics}</span>
            <span className="card-action">
              <Play size={15} fill="currentColor" />
              Start practice
            </span>
          </button>
        ))}
      </div>
    );
  }
  function progress() {
    return (
      <>
        <div className="stats">
          <div>
            <span>Practice sessions</span>
            <strong>{data.history.length}</strong>
          </div>
          <div>
            <span>Accuracy</span>
            <strong>{accuracy === null ? "—" : accuracy + "%"}</strong>
          </div>
          <div>
            <span>Day streak</span>
            <strong>{streak}</strong>
          </div>
        </div>
        <section className="panel">
          <h2>Recent activity</h2>
          {data.history.length ? (
            data.history.slice(0, 12).map((item, i) => (
              <div className="record" key={i}>
                <div>
                  <strong>{item.label}</strong>
                  <small>
                    {item.day} · Class {item.grade} · {item.board}
                  </small>
                </div>
                <b>
                  {item.score}/{item.total}
                </b>
              </div>
            ))
          ) : (
            <p>Complete a practice session to see your results here.</p>
          )}
        </section>
      </>
    );
  }
  function testList() {
    return (
      <section className="panel">
        <h2>Scheduled tests</h2>
        {data.tests.length ? (
          data.tests.map((test) => (
            <div className="record" key={test.id}>
              <div>
                <strong>{test.name}</strong>
                <small>
                  {test.date} · {test.subject} · Class {test.grade}
                </small>
              </div>
              {role === "Student" ? (
                <button
                  disabled={test.date > day()}
                  onClick={() => begin(test.subject, test.name, test.grade, 12)}
                >
                  {test.date > day() ? "Upcoming" : "Start test"}
                </button>
              ) : (
                <button
                  onClick={() =>
                    update({
                      tests: data.tests.filter((t) => t.id !== test.id),
                    })
                  }
                >
                  Remove
                </button>
              )}
            </div>
          ))
        ) : (
          <p>Scheduled practice from the Teacher dashboard appears here.</p>
        )}
      </section>
    );
  }
  if (["Teacher", "Parent"].includes(profile.role))
    return (
      <main className="adult">
        <header>
          <Navigation label={profile.role+" dashboard"} />
          <Login student={student} profile={profile} onProfile={onProfile} />
        </header>
        <div className="content">
          <h1>{profile.role} dashboard</h1>
          <p>
            {profile.nickname} ·{" "}
            {profile.role === "Parent"
              ? "Follow your children’s exam results"
              : "Manage students, assignments and results"}
          </p>
          {profile.owner && <Reviews student={student} />}
          <Classroom student={student} profile={profile} />
        </div>
      </main>
    );
  const dashboard = role === "Student" ? page : role + " Dashboard";
  return (
    <div className="layout">
      <aside>
        <button
          className="brand"
          onClick={() => {
            setRole("Student");
            go("Learning Hub");
          }}
        >
          <span className="brand-mark">
            <GraduationCap />
          </span>
          <span>SmartPlay</span>
        </button>
        <div className="nav-label">WORKSPACE</div>
        <nav aria-label="Workspace">
          {navigation.map(([name], i) => (
            <button
              className={role === "Student" && page === name ? "active" : ""}
              key={name}
              aria-current={
                role === "Student" && page === name ? "page" : undefined
              }
              onClick={() => {
                setRole("Student");
                go(name);
              }}
            >
              <span aria-hidden="true">
                {React.createElement(icons[i], { size: 20 })}
              </span>
              {name}
            </button>
          ))}
        </nav>
        <button
          className="sidebar-note"
          onClick={() => {
            setRole("Student");
            go("Progress");
          }}
        >
          <Flame color="#da661e" />
          <strong>{streak} day streak</strong>
          <small>{info.done ? "Completed today" : "Practice due today"}</small>
        </button>
      </aside>
      <main>
        <header>
          <Navigation label={dashboard} chapter={chapterId} />
          <div className="switches">
            {student ? (
              <span className="learner">
                {profile.nickname} · Class {profile.grade}
              </span>
            ) : (
              <>
                {" "}
                <select
                  aria-label="School board"
                  value={data.board}
                  onChange={(e) => update({ board: e.target.value })}
                >
                  <option>CBSE</option>
                  <option>Maharashtra State Board</option>
                </select>
                <select
                  aria-label="Class"
                  value={data.grade}
                  onChange={(e) => update({ grade: Number(e.target.value) })}
                >
                  {Array.from({ length: 6 }, (_, i) => (
                    <option key={i} value={i + 1}>
                      Class {i + 1}
                    </option>
                  ))}
                </select>
              </>
            )}{" "}
            {profile.owner && (
              <>
                <select
                  aria-label="Dashboard role"
                  value={role}
                  onChange={(e) => {
                    setRole(e.target.value);
                    go("Learning Hub");
                  }}
                >
                  {roles.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </>
            )}
            <Login
              student={student}
              profile={profile}
              onProfile={onProfile}
              registration={registration}
            />
          </div>
        </header>
        <div className="content">
          {session && page === "Practice Tests" ? (
            <section className="panel quiz">
              <button className="quiet" onClick={() => { if (complete || window.confirm("Leave this practice and discard its answers?")) { setSession(null); go(page); } }}>
                Back to {page}
              </button>
              <h1>{complete ? "Practice complete" : session.label}</h1>
              {complete ? (
                <>
                  <p className="score">
                    <Trophy color="#d98612" />
                    {score} / {session.questions.length} correct
                  </p>
                  <h2>Review your answers</h2>
                  {session.questions.map((q, i) => (
                    <div className="answer-review" key={i}>
                      <strong>{q.prompt}</strong>
                      <p>
                        Your answer: {answers[i]} · Correct answer: {q.answer}
                      </p>
                      <p>{q.explanation}</p>
                      <Video question={q} />
                    </div>
                  ))}
                  <button className="primary" onClick={() => go("Progress")}>
                    View progress
                  </button>
                </>
              ) : (
                <>
                  <p>
                    Question {index + 1} of {session.questions.length}
                  </p>
                  <progress
                    aria-label="Practice progress"
                    value={index + 1}
                    max={session.questions.length}
                  ></progress>
                  <h2>{question.prompt}</h2>
                  <div className="options">
                    {question.options.map((option, position) => (
                      <button
                        key={option}
                        disabled={Boolean(answers[index])}
                        className={
                          answers[index]
                            ? option === question.answer
                              ? "correct"
                              : option === answers[index]
                                ? "incorrect"
                                : ""
                            : ""
                        }
                        onClick={() => setAnswers([...answers, option])}
                      >
                        <span className="letter">
                          {String.fromCharCode(65 + position)}
                        </span>
                        {option}
                      </button>
                    ))}
                  </div>
                  {answers[index] && (
                    <div className="feedback" role="status">
                      <strong>
                        {answers[index] === question.answer ? (
                          <>
                            <Sparkles size={18} /> Correct!
                          </>
                        ) : (
                          "Correct answer: " + question.answer
                        )}
                      </strong>
                      <p>{question.explanation}</p>
                      <Video key={index} question={question} />
                      <button className="primary" onClick={advance}>
                        {index === session.questions.length - 1
                          ? "See results"
                          : "Next question"}
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>
          ) : role === "Student" && page === "Learning Hub" ? (
            <>
              <div className="intro">
                <div>
                  <h1>
                    {copy.title} <Sparkles color="#f19f30" size={28} />
                  </h1>
                </div>
                {profile.owner && <Editor model={model} />}
                <button
                  className="random"
                  onClick={() =>
                    begin(
                      subjects[Math.floor(Math.random() * subjects.length)]
                        .name,
                    )
                  }
                >
                  <Shuffle size={17} />
                  Surprise me
                </button>
              </div>
              {!model.draft && model.ready && model.message && (
                <span role="status">{model.message}</span>
              )}
              <div className="tools">
                <button className="learning-first" onClick={() => go("Study Material", Boolean(recentLesson))}>{recentLesson ? "Continue Learning · " + recentLesson.title : "Explore Study Material"}</button>
                {recentLesson && <button onClick={() => go("Study Material")}>Study Material</button>}
                <button onClick={() => go("Exams")}>Upcoming Exams</button>
                <button onClick={() => go("Lessons")}>Explore lessons</button>
              </div>
              <section className="hero">
                <div className="hero-copy">
                  <div className="launch" aria-hidden="true">
                    <span>🚀</span>
                    <i>✦</i>
                    <i>✦</i>
                    <i>✧</i>
                  </div>
                  <span>
                    {data.board.toUpperCase()} · CLASS {data.grade}
                  </span>
                  <h2>{info.done ? copy.finished : copy.welcome}</h2>
                  <p>
                    {profile?.subject
                      ? "Try five questions in " +
                        profile.subject +
                        " and check your answers."
                      : copy.intro}
                  </p>
                  <button
                    onClick={() => begin(profile?.subject || "Mathematics")}
                  >
                    <Play size={17} fill="currentColor" />
                    {profile?.subject
                      ? "Start " + profile.subject + " quiz"
                      : copy.start}
                  </button>
                </div>
                <Tracker info={info} />
              </section>
              <Elements items={copy.blocks} go={go} />
              <section>
                <div className="section-head">
                  <h2>{copy.subjects}</h2>
                  <button
                    className="quiet"
                    onClick={() => go("Practice Tests")}
                  >
                    View practice tests
                  </button>
                </div>
                {subjectCards()}
              </section>
              <section>
                <div className="section-head">
                  <h2>{copy.progress}</h2>
                </div>
                {progress()}
              </section>
            </>
          ) : (
            <>
              <h1>{dashboard}</h1>
              {page === "Exams" && role === "Student" && (
                <Classroom
                  student={student}
                  profile={profile}
                  onResult={(r) => {
                    if (r && !data.history.some((h) => h.examId === r.id))
                      update({
                        history: [
                          {
                            examId: r.id,
                            label: r.title,
                            day: day(),
                            grade: data.grade,
                            board: data.board,
                            subject: r.subject,
                            score: r.score,
                            total: r.total,
                          },
                          ...data.history,
                        ],
                      });
                  }}
                />
              )}
              {page === "Study Material" && role === "Student" && (
                <Study key={url+profile.grade+profile.board} routeChapter={chapterId} student={student} profile={profile} />
              )}
              {page === "Lessons" && role === "Student" && (
                <Library begin={begin} profile={profile} />
              )}
              {role === "Admin" && (
                <>
                  <Reviews student={student} />
                  <p>
                    Review practice activity and manage scheduled tests on this
                    device.
                  </p>
                  {progress()}
                  {testList()}
                </>
              )}
              {role === "Student" && page === "Practice Tests" && (
                <>
                  <p>Choose a difficulty and start a five-question test.</p>
                  <label className="level">
                    Difficulty{" "}
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value)}
                    >
                      <option>Standard</option>
                      <option>Challenge</option>
                    </select>
                  </label>
                  {subjectCards()}
                  {data.tests.length > 0 && testList()}
                  <button className="primary" onClick={() => go("Exams")}>
                    View assigned exams
                  </button>
                </>
              )}
              {role === "Student" && page === "Progress" && (
                <>
                  <Tracker info={info} />
                  {progress()}
                </>
              )}
              {role === "Student" && page === "Game Zone" && (
                <section className="panel game">
                  <span className="subject-icon">✧</span>
                  <h2>Math Sprint</h2>
                  <p>
                    Score a point for each correct answer across five quick
                    maths rounds.
                  </p>
                  <button
                    className="primary"
                    onClick={() => begin("Mathematics", "Math Sprint")}
                  >
                    Play Math Sprint
                  </button>
                </section>
              )}
              {role === "Student" && page === "Study Rooms" && (
                <section className="panel">
                  <h2>Shared-device challenge</h2>
                  <p>
                    Create a code and take turns solving the same set of
                    questions on this device.
                  </p>
                  <button className="primary" onClick={createRoom}>
                    Create room
                  </button>
                  <form
                    className="form room"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const room = data.rooms[code.trim().toUpperCase()];
                      if (room)
                        begin(
                          "Mathematics",
                          "Study Room",
                          room.grade,
                          room.seed,
                        );
                      else
                        setNotice("Enter a room code created on this device.");
                    }}
                  >
                    <label>
                      Room code
                      <input
                        value={code}
                        maxLength="6"
                        required
                        onChange={(e) => setCode(e.target.value.toUpperCase())}
                        placeholder="6-character code"
                      />
                    </label>
                    <button>Join room</button>
                  </form>
                </section>
              )}
              {role === "Student" && page === "Plans" && (
                <>
                  <p>
                    Compare sample family plans. Plan selections are saved on
                    this device for preview.
                  </p>
                  <div className="subject-grid">
                    {plans.map((plan, i) => (
                      <section
                        className={"panel plan " + subjects[i].color}
                        key={plan.name}
                      >
                        <h2>{plan.name}</h2>
                        <strong>
                          {plan.price}
                          <small> / month</small>
                        </strong>
                        <ul>
                          {plan.items.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                        <button
                          className="primary"
                          disabled={data.plan === plan.name}
                          onClick={() => {
                            update({ plan: plan.name });
                            setNotice(plan.name + " preview selected.");
                          }}
                        >
                          {data.plan === plan.name
                            ? "Selected"
                            : "Preview " + plan.name}
                        </button>
                      </section>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
          {notice && (
            <p role="status" className="notice">
              {notice}
            </p>
          )}
        </div>
        <footer>SmartPlay · Daily practice follows India Standard Time</footer>
      </main>
    </div>
  );
}
const path = window.location.pathname.replace(/\/$/, "") || "/";
createRoot(document.getElementById("root")).render(
  <>
    <Theme />
    {Object.hasOwn(pages, path) ? <Information path={path} /> : <Session workspace={App} />}
    <Footer />
  </>,
);
