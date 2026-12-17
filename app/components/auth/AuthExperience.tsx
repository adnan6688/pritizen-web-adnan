"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Field } from "../Field";
import { PasswordField } from "../PasswordField";
import { updateProfile } from "firebase/auth";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { loginUser, registerUser } from "@/app/server/services/authService/auth";
import { useAuth } from "@/app/hooks/useAuth";
import { createAuthSession } from "@/app/utils/authSession";
import { getSafeReturnPath } from "@/app/utils/authRedirect";
import { useToast } from "@/app/components/ui/ToastProvider";

type AuthMode = "login" | "register" | "forgot" | "reset";

const pageCopy: Record<AuthMode, { eyebrow: string; title: string; description: string }> = {
  login: {
    eyebrow: "Welcome back",
    title: "Good to see you again.",
    description: "Sign in to pick up where you left off.",
  },
  register: {
    eyebrow: "A little something for you",
    title: "Make it yours.",
    description: "Create an account and keep all your favourite finds close.",
  },
  forgot: {
    eyebrow: "No worries",
    title: "Let’s get you back in.",
    description: "Enter the email you used for your account to continue.",
  },
  reset: {
    eyebrow: "Almost there",
    title: "Choose a new password.",
    description: "Make it something memorable to you, and hard to guess.",
  },
};

function FormNotice({ children }: { children: ReactNode }) {
  return (
    <p
      role="status"
      className="rounded-xl border border-[#e5d7b6] bg-[#fff9e9] px-4 py-3 text-sm leading-6 text-[#66532d]"
    >
      {children}
    </p>
  );
}

function getErrorCode(error: unknown): string | null {
  if (
    typeof error === "object"
    && error !== null
    && "code" in error
    && typeof error.code === "string"
  ) {
    return error.code;
  }

  return null;
}

function getErrorMessage(error: unknown): string | null {
  return error instanceof Error ? error.message : null;
}

export default function AuthExperience({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const { showToast } = useToast();
  const { user: authenticatedUser, loading: authLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");
  const [authSubmitInProgress, setAuthSubmitInProgress] = useState(false);
  const copy = pageCopy[mode];

  useEffect(() => {
    if (
      authLoading
      || !authenticatedUser
      || authSubmitInProgress
      || (mode !== "login" && mode !== "register")
    ) {
      return;
    }

    let active = true;
    void authenticatedUser.getIdToken()
      .then(createAuthSession)
      .then(() => {
        if (active) {
          const nextPath = new URLSearchParams(window.location.search).get("next");
          router.replace(getSafeReturnPath(nextPath));
        }
      })
      .catch((error: unknown) => {
        console.error("Existing Firebase session could not be restored:", error);
        if (active) setNotice("Unable to restore your secure session. Please try again.");
      });

    return () => {
      active = false;
    };
  }, [authLoading, authSubmitInProgress, authenticatedUser, mode, router]);

  useEffect(() => {
    if (mode === "reset") {
      const savedEmail = sessionStorage.getItem("kitcraft-reset-email");
      if (savedEmail) queueMicrotask(() => setEmail(savedEmail));
    }
  }, [mode]);

  // login fuction
  async function handleLoginSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");

    const formData = new FormData(event.currentTarget);

    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    if (!email || !password) {
      setNotice("Please enter your email and password.");
      return;
    }

    setAuthSubmitInProgress(true);
    try {
      const userCredential = await loginUser({
        email,
        password,
      });

      await createAuthSession(await userCredential.user.getIdToken());

      const nextPath = new URLSearchParams(window.location.search).get("next");
      showToast("Welcome back! You’re signed in.");
      router.replace(getSafeReturnPath(nextPath));

    } catch (error: unknown) {
      setAuthSubmitInProgress(false);
      console.error("Login error:", error);

      switch (getErrorCode(error)) {
        case "auth/invalid-credential":
        case "auth/wrong-password":
        case "auth/user-not-found":
          setNotice("Invalid email or password.");
          break;

        case "auth/invalid-email":
          setNotice("Please enter a valid email address.");
          break;

        case "auth/too-many-requests":
          setNotice("Too many attempts. Please try again later.");
          break;

        case "auth/network-request-failed":
          setNotice("Network error. Please check your connection.");
          break;

        default:
          setNotice(getErrorMessage(error) || "Login failed. Please try again.");
      }
    }
  }

  // registration user
  async function handleRegisterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");

    const formData = new FormData(event.currentTarget);

    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (!name || !email || !password || !confirmPassword) {
      setNotice("Please fill in all required fields.");
      return;
    }

    if (password !== confirmPassword) {
      setNotice("Your passwords don’t match. Please check and try again.");
      return;
    }

    setAuthSubmitInProgress(true);
    try {

      // Create Firestore user document
      const user = await registerUser({ name, email, password });

      await updateProfile(user.user, {
        displayName: name,
      });

      await createAuthSession(await user.user.getIdToken());
      showToast("Your account is ready.");
      router.replace("/profile");

    } catch (error: unknown) {
      setAuthSubmitInProgress(false);
      console.error("Registration error:", error);

      switch (getErrorCode(error)) {
        case "auth/email-already-in-use":
          setNotice("This email is already registered.");
          break;

        case "auth/invalid-email":
          setNotice("Please enter a valid email address.");
          break;

        case "auth/weak-password":
          setNotice("Password must be at least 6 characters.");
          break;

        case "permission-denied":
        case "firestore/permission-denied":
          setNotice("Unable to save user profile. Check Firestore security rules.");
          break;

        default:
          setNotice(getErrorMessage(error) || "Registration failed. Please try again.");
      }
    }
  }

  function handleRecoverySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");

    const formData = new FormData(event.currentTarget);
    const submittedEmail = String(formData.get("email") ?? "").trim();

    if (mode === "forgot") {
      sessionStorage.setItem("kitcraft-reset-email", submittedEmail);
      router.push("/reset-password");
      return;
    }

    if (mode === "reset") {
      const password = String(formData.get("password") ?? "");
      const confirmPassword = String(formData.get("confirmPassword") ?? "");

      if (password !== confirmPassword) {
        setNotice("Your passwords don’t match. Please check and try again.");
        return;
      }
    }

    if (mode === "reset") {
      setNotice(
        "Password updates aren’t connected to an authentication service yet, so your password hasn’t been changed.",
      );
      return;
    }

    setNotice("Password updates aren’t connected to an authentication service yet.");
  }

  return (
    <section className="relative isolate overflow-hidden px-4 py-10 sm:px-6 sm:py-16">
      {/* Soft dot-grid backdrop, kept quiet so the card stays the focal point */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[#fbf7ed]"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(65,74,55,0.09) 1px, transparent 1.5px)",
          backgroundSize: "22px 22px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/3 rounded-full bg-primary/15 blur-3xl"
      />

      <div className="mx-auto w-full max-w-[480px]">
        {/* Hanging brand tag, echoes the hero banner's swing-tag motif */}
        <div className="flex justify-center">
          <div className="flex flex-col items-center">
            <span aria-hidden="true" className="h-6 w-px bg-[#364438]/30" />
            <Link
              href="/"
              className="flex items-center gap-2 rounded-full bg-[#364438] py-2 pl-4 pr-5 text-white shadow-[0_8px_20px_rgba(65,74,55,0.25)] transition-transform duration-300 hover:-translate-y-0.5"
            >
              <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
              <span className="font-serif text-sm font-bold tracking-normal">PRITIZEN</span>
            </Link>
          </div>
        </div>

        {/* Main card */}
        <div className="relative mt-6 rounded-[1.75rem] border border-[#e9e9e1] bg-white p-6 shadow-[0_24px_60px_rgba(31,39,25,0.1)] sm:p-9">
          <span
            aria-hidden="true"
            className="absolute inset-3 rounded-[1.4rem] border border-dashed border-[#e2ddc8] sm:inset-4"
          />

          <div className="relative text-center">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#364438]">
              {copy.eyebrow}
            </p>
            <h1 className="mt-3 text-2xl font-extrabold leading-normal tracking-tight text-[#1b211a] sm:text-[1.9rem]">
              {copy.title}
            </h1>
            <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-[#777d73]">
              {copy.description}
            </p>
          </div>

          <form
            className="relative mt-8 space-y-5"
            onSubmit={
              mode === "login"
                ? handleLoginSubmit
                : mode === "register"
                  ? handleRegisterSubmit
                  : handleRecoverySubmit
            }
          >
            {mode === "register" && (
              <Field
                label="Full name"
                name="name"
                placeholder="Your name"
                autoComplete="name"
              />
            )}

            {mode !== "reset" && (
              <Field
                label="Email address"
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={mode === "forgot" ? email : undefined}
                onChange={mode === "forgot" ? setEmail : undefined}
              />
            )}

            {mode === "reset" && (
              <>
                <Field
                  label="Email address"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={setEmail}
                  readOnly={Boolean(email)}
                />
                <PasswordField
                  label="New password"
                  name="password"
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                />
                <PasswordField
                  label="Confirm new password"
                  name="confirmPassword"
                  placeholder="Enter your new password again"
                  autoComplete="new-password"
                />
              </>
            )}

            {(mode === "login" || mode === "register") && (
              <PasswordField
                label="Password"
                name="password"
                placeholder={mode === "register" ? "At least 8 characters" : "Enter your password"}
                autoComplete={mode === "register" ? "new-password" : "current-password"}
              />
            )}

            {mode === "register" && (
              <PasswordField
                label="Confirm password"
                name="confirmPassword"
                placeholder="Enter your password again"
                autoComplete="new-password"
              />
            )}

            {mode === "login" && (
              <div className="-mt-1 flex justify-end">
                <Link
                  href="/forgot-password"
                  className="text-xs font-bold text-[#364438] transition-colors duration-200 hover:text-[#364438]"
                >
                  Forgot password?
                </Link>
              </div>
            )}

            {mode === "reset" && !email && (
              <p className="-mt-2 text-xs leading-5 text-[#777d73]">
                This page works best after starting from the password recovery form.
              </p>
            )}

            {notice && <FormNotice>{notice}</FormNotice>}

            <button
              type="submit"
              disabled={authSubmitInProgress}
              className="group flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#364438] px-5 text-sm font-extrabold text-[#fffaf0] shadow-[0_8px_20px_rgba(54,68,56,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#465743] hover:shadow-[0_12px_24px_rgba(54,68,56,0.28)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#84916a] disabled:cursor-wait disabled:opacity-70"
            >
              {authSubmitInProgress ? (
                <>
                  <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                  {mode === "login" ? "Signing in…" : "Creating account…"}
                </>
              ) : (
                <>
                  {mode === "login" && "Sign in"}
                  {mode === "register" && "Create account"}
                  {mode === "forgot" && "Continue"}
                  {mode === "reset" && "Reset password"}
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </form>

          <div className="relative my-7 flex items-center gap-4">
            <span className="h-px flex-1 bg-[#e9eae5]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#a0a49d]">
              {mode === "forgot" || mode === "reset" ? "Need help?" : "Your next favourite find"}
            </span>
            <span className="h-px flex-1 bg-[#e9eae5]" />
          </div>

          <p className="relative text-center text-sm text-[#777d73]">
            {mode === "login" && (
              <>
                New to Pritizen?{" "}
                <Link href="/register" className="font-extrabold text-[#596646] transition-colors duration-200 hover:underline">
                  Create an account
                </Link>
              </>
            )}
            {mode === "register" && (
              <>
                Already have an account?{" "}
                <Link href="/login" className="font-extrabold text-[#596646] transition-colors duration-200 hover:underline">
                  Sign in
                </Link>
              </>
            )}
            {(mode === "forgot" || mode === "reset") && (
              <Link href="/login" className="font-extrabold text-[#596646] transition-colors duration-200 hover:underline">
                ← Back to sign in
              </Link>
            )}
          </p>
        </div>

        {/* Trust strip, echoes the icon chips on the product detail page */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="flex items-center gap-3 rounded-2xl border border-[#e9e9e1] bg-white/70 p-4">
            <svg viewBox="0 0 24 24" fill="none" className="size-5 shrink-0 text-[#7e9d38]">
              <path d="M3 7h11v8H3zM14 10h4l3 3v2h-7z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
              <circle cx="7.5" cy="17.5" r="1.5" stroke="currentColor" strokeWidth="1.6" />
              <circle cx="17.5" cy="17.5" r="1.5" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            <p className="text-xs font-bold text-[#364438]">Fast delivery, across Bangladesh</p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-[#e9e9e1] bg-white/70 p-4">
            <svg viewBox="0 0 24 24" fill="none" className="size-5 shrink-0 text-[#7e9d38]">
              <rect x="5" y="11" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="1.6" />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            <p className="text-xs font-bold text-[#364438]">Secure, encrypted sign-in</p>
          </div>
        </div>
      </div>
    </section>
  );
}