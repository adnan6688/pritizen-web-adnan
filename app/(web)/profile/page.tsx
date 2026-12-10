"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/hooks/useAuth";
import { signOutCurrentUser } from "@/app/utils/signOut";

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, error: authError } = useAuth();
  const [notice, setNotice] = useState("");
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login?next=%2Fprofile");
    }
  }, [loading, router, user]);

  async function handleSignOut() {
    setSigningOut(true);
    setNotice("");

    try {
      await signOutCurrentUser();
      router.replace("/login");
    } catch (error) {
      console.error("Sign out failed:", error);
      setNotice("Unable to sign out. Please try again.");
      setSigningOut(false);
    }
  }

  if (loading || !user) {
    return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 text-center text-sm text-muted">
        {authError ? "Unable to load your profile." : "Loading your profile…"}
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
      <section className="rounded-3xl border border-border bg-white p-6 shadow-sm sm:p-9">
        <p className="text-xs font-extrabold uppercase tracking-normalst text-[#6e7c56]">Your account</p>
        <h1 className="mt-2 text-3xl font-extrabold text-[#1b211a]">Profile</h1>
        <dl className="mt-8 space-y-5">
          <div>
            <dt className="text-xs font-bold uppercase tracking-normal text-muted">Name</dt>
            <dd className="mt-1 text-base font-semibold">{user.displayName || "Not set"}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-normal text-muted">Email</dt>
            <dd className="mt-1 text-base font-semibold">{user.email || "Not set"}</dd>
          </div>
        </dl>
        {notice && <p role="alert" className="mt-6 text-sm font-semibold text-red-700">{notice}</p>}
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="mt-8 rounded-full bg-primary px-5 py-3 text-sm font-bold text-[#303929] transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </section>
    </main>
  );
}
