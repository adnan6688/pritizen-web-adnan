"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, LoaderCircle, UserRoundCheck, UserRoundX } from "lucide-react";

type ManagedUser = {
  uid: string;
  name: string;
  email: string;
  phoneNumber: string | null;
  emailVerified: boolean;
  photoURL: string | null;
  role: string;
  status: "active" | "suspended";
  createdAt: string | null;
  lastSignInAt: string | null;
};

type UserPage = {
  users: ManagedUser[];
  currentUid: string;
  nextPageToken: string | null;
};

type UserChange = { role?: string; status?: ManagedUser["status"] };

function formatDate(value: string | null) {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleDateString("en-BD", { dateStyle: "medium" });
}

export default function AdminUsersPanel() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [currentUid, setCurrentUid] = useState("");
  const [pageTokens, setPageTokens] = useState<(string | null)[]>([null]);
  const [nextPageToken, setNextPageToken] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [expandedUid, setExpandedUid] = useState<string | null>(null);
  const [savingUid, setSavingUid] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const pageToken = pageTokens[pageTokens.length - 1];
  const pageNumber = pageTokens.length;

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (pageToken) params.set("pageToken", pageToken);

    void fetch(`/api/admin/users?${params}`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (response) => {
        const result = await response.json() as UserPage | { error?: string };
        if (!response.ok) {
          throw new Error("error" in result && result.error ? result.error : "Unable to load users.");
        }
        if (!("users" in result) || !Array.isArray(result.users)) {
          throw new Error("The user list response was invalid.");
        }
        setUsers(result.users);
        setCurrentUid(result.currentUid);
        setNextPageToken(result.nextPageToken);
      })
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        console.error("Could not load admin users:", cause);
        setError(cause instanceof Error ? cause.message : "Unable to load users.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [pageToken]);

  const visibleUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return users;
    return users.filter((user) => `${user.name} ${user.email} ${user.phoneNumber ?? ""}`
      .toLowerCase()
      .includes(normalizedQuery));
  }, [query, users]);

  async function updateUser(uid: string, change: UserChange) {
    setSavingUid(uid);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid, ...change }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Unable to update this user.");

      setUsers((current) => current.map((user) =>
        user.uid === uid ? { ...user, ...change } : user,
      ));
      setNotice("User access updated.");
    } catch (cause) {
      console.error("Could not update user access:", cause);
      setError(cause instanceof Error ? cause.message : "Unable to update this user.");
    } finally {
      setSavingUid(null);
    }
  }

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold">Users &amp; access</h2>
          <p className="mt-1 text-sm text-muted">Firebase accounts, account status and administrator roles.</p>
        </div>
        <label className="w-full sm:w-80">
          <span className="sr-only">Filter users on this page</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary"
            placeholder="Filter this page by name or email"
          />
        </label>
      </div>

      <p className="mb-4 rounded-xl border border-[#e7e9e1] bg-[#f7f8f4] px-4 py-3 text-xs leading-5 text-muted">
        Only admins can manage access. Suspended accounts cannot sign in; role changes take effect immediately.
      </p>
      {notice && <p role="status" className="mb-4 text-sm font-bold text-[#607a2b]">{notice}</p>}
      {error && <p role="alert" className="mb-4 rounded-xl border border-[#efd2cc] bg-[#fff4f1] px-4 py-3 text-sm text-[#8f3d32]">{error}</p>}

      {loading ? (
        <div role="status" className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-white p-12 text-sm text-muted">
          <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          Loading users…
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-white">
          <table className="w-full min-w-[900px] border-collapse text-left">
            <thead className="bg-[#f5f6f1] text-xs uppercase tracking-normalr text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-extrabold">User</th>
                <th scope="col" className="px-4 py-3 font-extrabold">Role</th>
                <th scope="col" className="px-4 py-3 font-extrabold">Status</th>
                <th scope="col" className="px-4 py-3 font-extrabold">Joined</th>
                <th scope="col" className="px-4 py-3 text-right font-extrabold">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eff0eb]">
              {visibleUsers.map((user) => {
                const isSaving = savingUid === user.uid;
                const isCurrentUser = user.uid === currentUid;
                return (
                  <tr key={user.uid} className="align-top hover:bg-[#fbfcf9]">
                    <td className="px-4 py-4">
                      <p className="text-sm font-extrabold">{user.name || "Unnamed user"}</p>
                      <p className="mt-1 text-sm text-muted">{user.email || "No email address"}</p>
                      {user.emailVerified && <span className="mt-2 inline-flex rounded-full bg-[#edf4df] px-2.5 py-1 text-[10px] font-bold text-[#506b20]">Email verified</span>}
                      {expandedUid === user.uid && (
                        <div className="mt-3 space-y-1 border-t border-[#eff0eb] pt-3 text-xs leading-5 text-muted">
                          <p><span className="font-bold text-[#414a37]">UID:</span> {user.uid}</p>
                          <p><span className="font-bold text-[#414a37]">Phone:</span> {user.phoneNumber || "Not provided"}</p>
                          <p><span className="font-bold text-[#414a37]">Last sign in:</span> {formatDate(user.lastSignInAt)}</p>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <label>
                        <span className="sr-only">Role for {user.email || user.uid}</span>
                        <select
                          value={user.role}
                          disabled={isSaving || isCurrentUser}
                          onChange={(event) => void updateUser(user.uid, { role: event.target.value })}
                          className="h-9 rounded-lg border border-border bg-white px-2 text-sm font-bold outline-none focus:border-primary disabled:opacity-60"
                        >
                          <option value="user">User</option>
                          <option value="subadmin">Subadmin</option>
                          <option value="admin">Admin</option>
                        </select>
                      </label>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-extrabold ${
                        user.status === "active" ? "bg-[#edf4df] text-[#506b20]" : "bg-[#fde8e7] text-[#a94336]"
                      }`}>
                        {user.status === "active" ? "Active" : "Suspended"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-sm text-muted">{formatDate(user.createdAt)}</td>
                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setExpandedUid((current) => current === user.uid ? null : user.uid)}
                          className="rounded-full border border-border px-3 py-2 text-xs font-bold transition hover:border-primary"
                        >
                          {expandedUid === user.uid ? "Hide details" : "Details"}
                        </button>
                        <button
                          type="button"
                          disabled={isSaving || isCurrentUser}
                          onClick={() => void updateUser(user.uid, {
                            status: user.status === "active" ? "suspended" : "active",
                          })}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            user.status === "active"
                              ? "border border-[#efd2cc] text-[#a94336] hover:bg-[#fff4f1]"
                              : "bg-[#1b211a] text-white hover:bg-primary hover:text-[#1b211a]"
                          }`}
                          aria-label={`${user.status === "active" ? "Suspend" : "Activate"} ${user.email || user.uid}`}
                        >
                          {isSaving ? <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" /> : user.status === "active" ? <UserRoundX aria-hidden="true" className="size-3.5" /> : <UserRoundCheck aria-hidden="true" className="size-3.5" />}
                          {user.status === "active" ? "Suspend" : "Activate"}
                        </button>
                      </div>
                      {isCurrentUser && <p className="mt-2 text-right text-[10px] text-muted">Your account is protected</p>}
                    </td>
                  </tr>
                );
              })}
              {visibleUsers.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-sm text-muted">
                    {query ? "No users on this page match your search." : "No users found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-5 flex items-center justify-between gap-3 text-sm">
        <span className="text-muted">Page {pageNumber} · {users.length} accounts shown</span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={pageNumber <= 1 || loading}
            onClick={() => {
              setLoading(true);
              setError("");
              setPageTokens((current) => current.slice(0, -1));
            }}
            className="inline-flex items-center gap-1 rounded-full border border-border bg-white px-4 py-2 font-bold disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
            Previous
          </button>
          <button
            type="button"
            disabled={!nextPageToken || loading}
            onClick={() => {
              if (!nextPageToken) return;
              setLoading(true);
              setError("");
              setPageTokens((current) => [...current, nextPageToken]);
            }}
            className="inline-flex items-center gap-1 rounded-full border border-border bg-white px-4 py-2 font-bold disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
