"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";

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

function Field({
  label,
  name,
  type = "text",
  placeholder,
  autoComplete,
  value,
  onChange,
  readOnly = false,
  minLength,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder: string;
  autoComplete?: string;
  value?: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  minLength?: number;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-[#292d27]">{label}</span>
      <input
        className="h-[50px] w-full rounded-xl border border-[#e4e6df] bg-white px-4 text-sm text-[#20231f] outline-none transition placeholder:text-[#9b9f98] hover:border-[#cbd0c2] focus:border-[#9bbd42] focus:ring-4 focus:ring-[#a8cf45]/15 read-only:bg-[#f3f4f0]"
        type={type}
        name={name}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required
        minLength={minLength}
        value={value}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        readOnly={readOnly}
      />
    </label>
  );
}

function PasswordField({
  label,
  name,
  placeholder,
  autoComplete,
  minLength = 8,
}: {
  label: string;
  name: string;
  placeholder: string;
  autoComplete: string;
  minLength?: number;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-[#292d27]">{label}</span>
      <span className="relative block">
        <input
          className="h-[50px] w-full rounded-xl border border-[#e4e6df] bg-white px-4 pr-16 text-sm text-[#20231f] outline-none transition placeholder:text-[#9b9f98] hover:border-[#cbd0c2] focus:border-[#9bbd42] focus:ring-4 focus:ring-[#a8cf45]/15"
          type={visible ? "text" : "password"}
          name={name}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
          minLength={minLength}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          className="absolute inset-y-0 right-3 my-auto h-9 rounded-lg px-2 text-xs font-bold text-[#747a70] transition hover:bg-[#f1f3eb] hover:text-[#252922] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#91b838]"
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
        >
          {visible ? "Hide" : "Show"}
        </button>
      </span>
    </label>
  );
}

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

export default function AuthExperience({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");
  const copy = pageCopy[mode];

  useEffect(() => {
    if (mode === "reset") {
      const savedEmail = sessionStorage.getItem("kitcraft-reset-email");
      if (savedEmail) queueMicrotask(() => setEmail(savedEmail));
    }
  }, [mode]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");

    const formData = new FormData(event.currentTarget);
    const submittedEmail = String(formData.get("email") ?? "").trim();

    if (mode === "forgot") {
      sessionStorage.setItem("kitcraft-reset-email", submittedEmail);
      router.push("/reset-password");
      return;
    }

    if (mode === "register" || mode === "reset") {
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

    setNotice(
      mode === "login"
        ? "Sign in isn’t connected to an authentication service yet."
        : "Account creation isn’t connected to an authentication service yet.",
    );
  }

  return (
    <section className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <div className="grid min-h-[620px] overflow-hidden rounded-[2rem] border border-[#e9e9e1] bg-white shadow-[0_24px_80px_rgba(31,39,25,0.09)] lg:grid-cols-[0.94fr_1.06fr]">
        <aside className="relative isolate flex min-h-[300px] flex-col overflow-hidden bg-[#1b211a] p-7 text-white sm:p-10 lg:min-h-[680px] lg:p-12">
          <div className="absolute -left-32 -top-32 -z-10 size-[26rem] rounded-full border border-white/[0.07]" />
          <div className="absolute -left-20 -top-20 -z-10 size-[20rem] rounded-full border border-white/[0.07]" />
          <div className="absolute -bottom-40 -right-36 -z-10 size-[30rem] rounded-full bg-[#a8cf45]/[0.09] blur-3xl" />

          <Link href="/" className="inline-flex w-fit items-center gap-2.5 text-lg font-extrabold tracking-tight">
            <span className="grid size-10 place-items-center rounded-[0.9rem] bg-[#a8cf45] text-[#1b211a]">K</span>
            <span>
              Kit<span className="text-[#d6a85f]">&amp;</span>Craft
            </span>
          </Link>

          <div className="relative z-10 mt-10 max-w-md sm:mt-14 lg:mt-auto lg:mb-8">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-[#b8d978]">
              {copy.eyebrow}
            </p>
            <h1 className="mt-4 max-w-sm text-3xl font-extrabold leading-[1.12] tracking-tight sm:text-4xl lg:text-[3.25rem]">
              {copy.title}
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-7 text-white/65 sm:text-base">
              {copy.description}
            </p>
          </div>

          <div className="relative mt-8 flex min-h-40 items-center justify-between overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] p-5 sm:mt-10 sm:min-h-48 sm:p-6 lg:mt-4">
            <div className="relative z-10 max-w-[55%]">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.13em] text-white/80">
                <span className="size-1.5 rounded-full bg-[#b8d978]" />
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
                alt="Handmade jewellery from Kit&Craft"
                fill
                sizes="240px"
                className="object-cover object-center opacity-75"
              />
            </div>
            <span className="absolute bottom-4 right-4 z-10 rounded-full border border-white/20 bg-[#1b211a]/75 px-3 py-1.5 text-[9px] font-bold tracking-wide text-white/80 backdrop-blur">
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
              <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#809d3e]">
                {mode === "login" && "Your account"}
                {mode === "register" && "Join the community"}
                {mode === "forgot" && "Account recovery"}
                {mode === "reset" && "Set a new password"}
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#1b211a] sm:text-[1.8rem]">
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

            <form className="space-y-5" onSubmit={handleSubmit}>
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
                    className="text-xs font-bold text-[#748f37] transition hover:text-[#526c1e]"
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
                className="group flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#a8cf45] px-5 text-sm font-extrabold text-[#1b211a] shadow-[0_8px_20px_rgba(168,207,69,0.2)] transition hover:-translate-y-0.5 hover:bg-[#b7d95b] hover:shadow-[0_12px_24px_rgba(168,207,69,0.28)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#718e2f]"
              >
                {mode === "login" && "Sign in"}
                {mode === "register" && "Create account"}
                {mode === "forgot" && "Continue"}
                {mode === "reset" && "Reset password"}
                <span aria-hidden="true" className="transition group-hover:translate-x-1">→</span>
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
                  New to Kit&amp;Craft?{" "}
                  <Link href="/register" className="font-extrabold text-[#536e20] hover:underline">
                    Create an account
                  </Link>
                </>
              )}
              {mode === "register" && (
                <>
                  Already have an account?{" "}
                  <Link href="/login" className="font-extrabold text-[#536e20] hover:underline">
                    Sign in
                  </Link>
                </>
              )}
              {(mode === "forgot" || mode === "reset") && (
                <Link href="/login" className="font-extrabold text-[#536e20] hover:underline">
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
