import {
  StudentWorkspace,
  ProfileFields,
  ProfileForm,
  readProfile,
} from "./profile.jsx";
import { FractionExhibit } from "./FractionExhibit.jsx";
import React, { useEffect, useState, useRef } from "react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  OAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
} from "firebase/auth";
import { GraduationCap, X } from "lucide-react";
import "./login.css";
const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
});
const auth = getAuth(app);
export function Session({ workspace: Workspace }) {
  const registration = useRef(null);
  const [user, setUser] = useState(undefined);
  useEffect(() => onAuthStateChanged(auth, setUser), []);
  if (user === undefined) return <p className="loading">Opening SmartPlay…</p>;
  return user ? (
    <StudentWorkspace
      key={user.uid}
      student={user}
      workspace={Workspace}
      registration={registration}
      exit={() => {
        registration.current = null;
        signOut(auth);
      }}
    />
  ) : (
    <main className="gate">
      <section className="welcome">
        <div className="wordmark">
          <GraduationCap size={32} /> SmartPlay
        </div>
        
        <h1>
          Stay curious.
          <br />
          <em>Go further.</em>
        </h1>
        <p>
          Explore lessons, practise questions and get ready for your next exam.
        </p>
        <FractionExhibit />
      </section>
      <Login registration={registration} />
    </main>
  );
}
const errors = {
  "auth/invalid-credential": "Check your email and password and try again.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/email-already-in-use":
    "This email already has an account. Try signing in.",
  "auth/weak-password":
    "Choose a stronger password with at least six characters.",
  "auth/popup-blocked": "Allow pop-ups for SmartPlay and try again.",
  "auth/popup-closed-by-user": "Google sign-in closed. You can try again.",
  "auth/unauthorized-domain":
    "This domain needs approval in Firebase Authentication.",
  "auth/network-request-failed": "Check your connection and try again.",
  "auth/too-many-requests": "Please wait a few minutes before trying again.",
};
export function Login({ student, profile, onProfile, registration }) {
  const dialog = useRef(null);
  const [selected, pick] = useState("Student");
  const [mode, setMode] = useState("login");
  const [message, say] = useState("");
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  function switchMode(next) {
    setMode(next);
    say("");
  }
  async function run(action) {
    setBusy(true);
    say("");
    try {
      await action();
    } catch (error) {
      say(
        errors[error.code] ||
          "Please try again. " + (error.code || "Sign-in unavailable."),
      );
    } finally {
      setBusy(false);
    }
  }
  function submit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = form.get("password");
    run(async () => {
      if (mode === "reset") {
        await sendPasswordResetEmail(auth, email.trim());
        say("If an account exists, check your inbox for a reset link.");
      } else {
        const method =
          mode === "create"
            ? createUserWithEmailAndPassword
            : signInWithEmailAndPassword;
        registration.current =
          mode === "create"
            ? { email: email.trim().toLowerCase(), values: readProfile(form) }
            : null;
        try {
          registration.role = selected;
          await method(auth, email.trim(), password);
        } catch (error) {
          registration.current = null;
          throw error;
        }
      }
    });
  }
  return (
    <div className="signin">
      {student && (
        <>
          <button
            className="primary"
            onClick={() => {
              switchMode("login");
              dialog.current.showModal();
            }}
          >
            {student ? "My profile" : "Sign in"}
          </button>
        </>
      )}
      <dialog
        open={!student}
        ref={dialog}
        aria-labelledby="login-title"
        onClose={(e) => {
          e.currentTarget.querySelector("form")?.reset();
          switchMode("login");
        }}
      >
        {student && (
          <button
            className="close-auth"
            aria-label="Close"
            onClick={() => dialog.current.close()}
          >
            <X size={20} />
          </button>
        )}
        <GraduationCap size={36} color="#4659c9" />
        <h2 id="login-title">
          {student
            ? "My profile"
            : mode === "create"
              ? "Create an account"
              : mode === "reset"
                ? "Reset password"
                : "Welcome back"}
        </h2>
        {student ? (
          <>
            {mode === "edit" ? (
              <ProfileForm
                key={profile.nickname}
                initial={{ ...profile, saved: true }}
                user={student}
                onSaved={(values) => {
                  onProfile(values);
                  switchMode("login");
                  say("Profile saved.");
                }}
                onExit={() => switchMode("login")}
              />
            ) : (
              <>
                <p>
                  <strong>{profile.nickname}</strong>
                  <br />
                  {profile.role && profile.role !== "Student"
                    ? profile.role
                    : "Class " + profile.grade + " · " + profile.board}
                  <br />
                  {profile.subject}
                </p>
                <p>{student.email}</p>
                <button
                  type="button"
                  className="quiet"
                  onClick={() => switchMode("edit")}
                >
                  Edit profile
                </button>
              </>
            )}
            <button
              className="primary"
              onClick={() => run(() => signOut(auth))}
            >
              Sign out of SmartPlay
            </button>
          </>
        ) : (
          <form onSubmit={submit}>
            <fieldset disabled={busy}>
              {mode !== "reset" && (
                <div className="rolebar" aria-label="Account type">
                  {["Student", "Parent", "Teacher"].map((r) => (
                    <button
                      type="button"
                      key={r}
                      aria-pressed={r === selected}
                      aria-label={r + " login"}
                      onClick={() => {
                        pick(r);
                        say("");
                      }}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              )}
              {mode !== "reset" && (
                <>
                  <button
                    type="button"
                    className="google"
                    onClick={() =>
                      run(() => {
                        registration.current = null;
                        registration.role = selected;
                        return signInWithPopup(auth, new GoogleAuthProvider());
                      })
                    }
                  >
                    Continue with Google
                  </button>
                  <button
                    type="button"
                    className="apple"
                    onClick={() =>
                      run(() => {
                        registration.current = null;
                        registration.role = selected;
                        const provider = new OAuthProvider("apple.com");
                        provider.addScope("email");
                        provider.addScope("name");
                        return signInWithPopup(auth, provider);
                      })
                    }
                  >
                    Continue with Apple
                  </button>
                  <div className="separator">or use email</div>
                </>
              )}
              {mode === "create" && (
                <>
                  <p>For a child, use a parent or guardian’s email.</p>
                  <ProfileFields key={selected} initial={{ role: selected }} />
                  <small>
                    These details are saved with your account to personalise
                    practice.
                  </small>
                </>
              )}
              <label>
                {mode === "create" ? "Account email" : "Email address"}
                <input
                  autoComplete="email"
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              {mode !== "reset" && (
                <label>
                  Password
                  <input
                    key={mode}
                    name="password"
                    required
                    minLength={mode === "create" ? 6 : 1}
                    type="password"
                    autoComplete={
                      mode === "create" ? "new-password" : "current-password"
                    }
                  />
                </label>
              )}
              {mode === "login" && (
                <button
                  className="quiet"
                  type="button"
                  onClick={() => switchMode("reset")}
                >
                  Forgot password?
                </button>
              )}
              <button className="primary">
                {mode === "reset"
                  ? "Send reset link"
                  : mode === "create"
                    ? "Create account"
                    : "Sign in with email"}
              </button>
              <button
                className="quiet"
                type="button"
                onClick={() =>
                  switchMode(mode === "login" ? "create" : "login")
                }
              >
                {mode === "login" ? "Create an account" : "Back to sign in"}
              </button>
            </fieldset>
          </form>
        )}
        <p role="status">{busy ? "Please wait…" : message}</p>
      </dialog>
    </div>
  );
}
