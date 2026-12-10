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
    <section className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <div className="grid min-h-[620px] overflow-hidden rounded-[2rem] border border-[#e9e9e1] bg-white shadow-[0_24px_80px_rgba(31,39,25,0.09)] lg:grid-cols-[0.94fr_1.06fr]">
        <aside className="relative isolate flex min-h-[300px] flex-col overflow-hidden bg-[#414a37] p-7 text-white sm:p-10 lg:min-h-[680px] lg:p-12">
          <div className="absolute -left-32 -top-32 -z-10 size-[26rem] rounded-full border border-white/[0.07]" />
          <div className="absolute -left-20 -top-20 -z-10 size-[20rem] rounded-full border border-white/[0.07]" />
          <div className="absolute -bottom-40 -right-36 -z-10 size-[30rem] rounded-full bg-[#84916a]/[0.14] blur-3xl" />

          <Link href="/" className="inline-flex w-fit flex-col leading-none">
            <span className="font-serif text-xl font-bold tracking-[0.14em]">PRITIZEN</span>
            <span className="mt-1 font-serif text-[10px] italic tracking-normal text-white/70">
              by Prity &amp; Diya
            </span>
          </Link>

          <div className="relative z-10 mt-10 max-w-md sm:mt-14 lg:mt-auto lg:mb-8">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-[#d0d5bd]">
              {copy.eyebrow}
            </p>
            <h1 className="mt-4 max-w-sm text-3xl font-extrabold leading-[1.12] tracking-normal sm:text-4xl lg:text-[3.25rem]">
              {copy.title}
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-7 text-white/65 sm:text-base">
              {copy.description}
            </p>
          </div>

          <div className="relative mt-8 flex min-h-40 items-center justify-between overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] p-5 sm:mt-10 sm:min-h-48 sm:p-6 lg:mt-4">
            <div className="relative z-10 max-w-[55%]">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.13em] text-white/80">
                <span className="size-1.5 rounded-full bg-[#b7a16e]" />
                Made with care
              </span>
              <p className="mt-4 text-base font-bold leading-6 sm:text-lg">
                Little things that make your day.
              </p>
              <p className="mt-1 text-xs leading-5 text-white/50">
                Jerseys, handmade gifts &amp; more.
              </p>
            </div>
            <div className="absolute bottom-0 right-0 top-0 w-[46%] overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-[#242c21] via-[#242c21]/30 to-transparent" />
              <Image
                src="/images/kanerdul.png"
                alt="Handmade jewellery from Pritizen"
                fill
                sizes="240px"
                loading="eager"
                className="object-cover object-center opacity-75"
              />
            </div>
            <span className="absolute bottom-4 right-4 z-10 rounded-full border border-white/20 bg-[#1b211a]/75 px-3 py-1.5 text-[9px] font-bold tracking-normal text-white/80 backdrop-blur">
              YOUR KIND OF JOY
            </span>
          </div>

          <p className="relative mt-7 text-xs text-white/40 lg:mt-auto lg:pt-8">
            Thoughtfully picked. Made to feel like you.
          </p>
        </aside>

        <div className="flex items-center justify-center px-6 py-10 sm:px-12 sm:py-12 lg:px-14">
          <div className="w-full max-w-[420px]">
            <div className="mb-8">
              <p className="text-[10px] font-extrabold uppercase tracking-normal text-[#6e7c56]">
                {mode === "login" && "Your account"}
                {mode === "register" && "Join the community"}
                {mode === "forgot" && "Account recovery"}
                {mode === "reset" && "Set a new password"}
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-normal text-[#1b211a] sm:text-[1.8rem]">
                {mode === "login" && "Sign in"}
                {mode === "register" && "Create your account"}
                {mode === "forgot" && "Forgot your password?"}
                {mode === "reset" && "Reset password"}
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#777d73]">
                {mode === "login" && "Your email and password are all you need."}
                {mode === "register" && "A few details and you’re all set."}
                {mode === "forgot" && "We’ll take you to a form to choose a new password."}
                {mode === "reset" && "Choose a new password for your account."}
              </p>
            </div>

            <form
              className="space-y-5"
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
                    className="text-xs font-bold text-[#6e7c56] transition hover:text-[#414a37]"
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
                className="group flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-extrabold text-[#303929] shadow-[0_8px_20px_rgba(65,74,55,0.12)] transition hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-[0_12px_24px_rgba(65,74,55,0.18)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#596646] disabled:cursor-wait disabled:opacity-70"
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
                    <ArrowRight aria-hidden="true" className="size-4 transition group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </form>

            <div className="my-7 flex items-center gap-4">
              <span className="h-px flex-1 bg-[#e9eae5]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#a0a49d]">
                {mode === "forgot" || mode === "reset" ? "Need help?" : "Your next favourite find"}
              </span>
              <span className="h-px flex-1 bg-[#e9eae5]" />
            </div>

            <p className="text-center text-sm text-[#777d73]">
              {mode === "login" && (
                <>
                  New to Pritizen?{" "}
                  <Link href="/register" className="font-extrabold text-[#596646] hover:underline">
                    Create an account
                  </Link>
                </>
              )}
              {mode === "register" && (
                <>
                  Already have an account?{" "}
                  <Link href="/login" className="font-extrabold text-[#596646] hover:underline">
                    Sign in
                  </Link>
                </>
              )}
              {(mode === "forgot" || mode === "reset") && (
                <Link href="/login" className="font-extrabold text-[#596646] hover:underline">
                  ← Back to sign in
                </Link>
              )}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
