import React, { useState, useEffect } from "react";
import { sendEmailVerification, reload } from "firebase/auth";
import { GraduationCap } from "lucide-react";
export function ProfileFields({ initial = {} }) {
  const [role, setRole] = useState(initial.role || "Student");
  return (
    <>
      <label>
        Account type
        <input type="hidden" name="role" value={role} />
        <select value={role} disabled onChange={(e) => setRole(e.target.value)}>
          <option>Student</option>
          <option>Parent</option>
          <option>Teacher</option>
        </select>
      </label>
      <label>
        {role === "Student"
          ? "Student’s first name or nickname"
          : "Display name"}
        <input
          name="nickname"
          required
          maxLength={40}
          pattern=".*\S.*"
          defaultValue={initial.nickname || ""}
          placeholder="First name or nickname"
          autoComplete="off"
        />
      </label>
      {role === "Student" && (
        <>
          <label>
            Class
            <select required name="grade" defaultValue={initial.grade || ""}>
              <option disabled value="">
                Select class
              </option>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  Class {n}
                </option>
              ))}
            </select>
          </label>
          <label>
            School board
            <select required name="board" defaultValue={initial.board || ""}>
              <option disabled value="">
                Select board
              </option>
              <option>CBSE</option>
              <option>Maharashtra State Board</option>
            </select>
          </label>
          <label>
            Favourite subject (optional)
            <select name="subject" defaultValue={initial.subject || ""}>
              <option value="">No preference</option>
              <option>Mathematics</option>
              <option>Science</option>
              <option>English</option>
            </select>
          </label>
        </>
      )}
      {(role === "Student"
        ? [
            ["age", "Age group", ["5–6", "7–8", "9–10", "11–12", "Other"]],
            ["medium", "Medium of instruction"],
            ["school", "School (optional)"],
            ["preferences", "Preferred subjects"],
          ]
        : role === "Parent"
          ? [
              [
                "relationship",
                "Relationship to child",
                ["Mother", "Father", "Legal guardian", "Other guardian"],
              ],
              ["phone", "Mobile (optional)"],
              [
                "notifications",
                "Report preference",
                ["Weekly", "Monthly", "On demand"],
              ],
            ]
          : [
              ["school", "School or institution"],
              ["qualification", "Qualification"],
              ["experience", "Teaching experience (years)"],
              ["teaches", "Subjects taught"],
              ["classes", "Classes taught"],
              ["teachingBoard", "Education board"],
              ["medium", "Medium of instruction"],
              ["phone", "Contact number (optional)"],
            ]
      ).map(([key, title, options]) => (
        <label key={key}>
          {title}
          {options ? (
            <select name={key} required defaultValue={initial[key] || ""}>
              <option value="">Select</option>
              {options.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          ) : (
            <input
              name={key}
              type={
                key === "experience"
                  ? "number"
                  : key === "phone"
                    ? "tel"
                    : "text"
              }
              min="0"
              max="80"
              maxLength={100}
              required={!title.includes("optional")}
              defaultValue={initial[key] || ""}
            />
          )}
        </label>
      ))}
      {role === "Student" && !initial.consent && (
        <label>
          <input name="consent" required type="checkbox" /> I am the parent or
          guardian. I agree to the storage of this learner’s profile, activity
          and results. Only share a linking code with a trusted adult.
        </label>
      )}
      {role !== "Teacher" && (
        <small>
          {role === "Student"
            ? "Create a parent linking code under Exams after registration."
            : "Enter your child’s one-time linking code on your dashboard after signing in."}
        </small>
      )}
    </>
  );
}
export function readProfile(form) {
  return {
    ...Object.fromEntries(
      [...form.entries()].filter(([k]) =>
        [
          "age",
          "medium",
          "school",
          "preferences",
          "relationship",
          "phone",
          "notifications",
          "qualification",
          "experience",
          "teaches",
          "classes",
          "teachingBoard",
          "consent",
        ].includes(k),
      ),
    ),
    nickname: form.get("nickname").trim(),
    role: form.get("role") || "Student",
    grade: Number(form.get("grade") || 1),
    board: form.get("board") || "CBSE",
    subject: form.get("subject") || "",
  };
}
async function requestProfile(user, values) {
  const response = await fetch("/api/profile", {
    method: values ? "POST" : "GET",
    headers: {
      "X-SmartPlay-Token": await user.getIdToken(),
      "Content-Type": "application/json",
    },
    body: values ? JSON.stringify(values) : undefined,
    cache: "no-store",
  });
  if (!response.ok) throw Error("Profile unavailable");
  return response.json();
}
export function ProfileForm({ initial, user, onSaved, onExit }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const values = readProfile(new FormData(e.currentTarget));
    setBusy(true);
    setError(false);
    try {
      onSaved(await requestProfile(user, values));
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit}>
      <p>
        Account email
        <br />
        <strong>{user.email}</strong>
      </p>
      <fieldset disabled={busy}>
        <ProfileFields initial={initial} />
        <small>
          SmartPlay saves these details with this account to personalise
          quizzes. You can edit them in My profile.
        </small>
        <button className="primary">
          {" "}
          {busy ? "Saving…" : "Save profile"}
        </button>
        <button type="button" className="quiet" onClick={onExit}>
          {initial?.saved ? "Cancel" : "Sign out"}
        </button>
        {error && (
          <p role="alert">Couldn’t save the profile. Please try again.</p>
        )}
      </fieldset>
    </form>
  );
}
export function StudentWorkspace({
  student,
  workspace: Workspace,
  registration,
  exit,
}) {
  const [profile, setProfile] = useState(undefined);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    const pending =
      registration.current?.email === student.email?.toLowerCase()
        ? registration.current.values
        : null;
    requestProfile(student, pending)
      .then((value) => {
        if (active) {
          registration.current = null;
          setProfile(value);
        }
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [student, retry]);
  if (
    profile &&
    registration.role &&
    registration.role !== (profile.role || "Student")
  )
    return (
      <main className="signin setup">
        <section className="panel">
          <h2>Different account type</h2>
          <p>
            Use the tab for your existing account. Changing tabs does not change
            your role.
          </p>
          <button onClick={exit}>Return to sign in</button>
        </section>
      </main>
    );
  if (profile && !student.emailVerified)
    return <Verify user={student} exit={exit} />;
  if (profile)
    return (
      <Workspace student={student} profile={profile} onProfile={setProfile} />
    );
  return (
    <main className="signin setup">
      <section className="panel">
        <GraduationCap size={35} color="#4758d3" />
        {failed ? (
          <>
            <h2>Profile unavailable</h2>
            <p>
              Your sign-in succeeded. Retry to load or finish saving your
              profile.
            </p>
            <button
              onClick={() => {
                setFailed(false);
                setRetry(retry + 1);
              }}
            >
              Retry
            </button>
            <button onClick={exit}>Sign out</button>
          </>
        ) : profile === undefined ? (
          <p>Opening your profile…</p>
        ) : (
          <>
            <h2>Set up your profile</h2>
            <ProfileForm
              initial={{ role: registration.role || "Student" }}
              user={student}
              onSaved={setProfile}
              onExit={exit}
            />
          </>
        )}
      </section>
    </main>
  );
}
function Verify({ user, exit }) {
  const [msg, set] = useState("");
  async function verify(send) {
    try {
      if (send) {
        await sendEmailVerification(user);
        set("Verification sent. Check your inbox and spam folder.");
      } else {
        await reload(user);
        if (user.emailVerified) {
          await user.getIdToken(true);
          location.reload();
        } else set("Open the link in your email first.");
      }
    } catch {
      set("Could not verify right now. Please try again later.");
    }
  }
  return (
    <main className="signin setup">
      <section className="panel">
        <h2>Verify your email</h2>
        <p>{user.email}</p>
        <button className="primary" onClick={() => verify(true)}>
          Send verification link
        </button>
        <button onClick={() => verify(false)}>I verified my email</button>
        <button onClick={exit}>Sign out</button>
        <p role="status">{msg}</p>
      </section>
    </main>
  );
}
