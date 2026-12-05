import { FieldValue } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";
import {
  authSessionCookieName,
  getUserRole,
  verifyAuthSessionCookie,
} from "@/app/server/services/authService/session";
import { getFirebaseAdminAuth, getFirebaseAdminFirestore } from "@/app/server/firebase/admin";

const pageSize = 10;
const userRoles = ["user", "subadmin", "admin"] as const;
type UserRole = (typeof userRoles)[number];

function isSameOriginRequest(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    return new URL(origin).origin === request.nextUrl.origin;
  } catch {
    return false;
  }
}

async function requireAdmin(request: NextRequest) {
  const sessionCookie = request.cookies.get(authSessionCookieName)?.value;
  if (!sessionCookie) {
    return { response: NextResponse.json({ error: "Sign in to manage users." }, { status: 401 }) };
  }

  try {
    const session = await verifyAuthSessionCookie(sessionCookie);
    const role = await getUserRole(session.uid);
    if (role !== "admin") {
      return { response: NextResponse.json({ error: "Only an admin can manage user access." }, { status: 403 }) };
    }
    return { uid: session.uid };
  } catch (error) {
    console.error("Admin user authorization failed:", error);
    return { response: NextResponse.json({ error: "Unable to verify admin access." }, { status: 401 }) };
  }
}

export async function GET(request: NextRequest) {
  const actor = await requireAdmin(request);
  if ("response" in actor) return actor.response;

  const pageToken = request.nextUrl.searchParams.get("pageToken") || undefined;
  try {
    const result = await getFirebaseAdminAuth().listUsers(pageSize, pageToken);
    const firestore = getFirebaseAdminFirestore();
    const profiles = await Promise.all(
      result.users.map((user) => firestore.collection("users").doc(user.uid).get()),
    );

    return NextResponse.json({
      users: result.users.map((user, index) => {
        const profile = profiles[index]?.data();
        return {
          uid: user.uid,
          name: user.displayName || profile?.name || "",
          email: user.email || "",
          phoneNumber: user.phoneNumber || null,
          emailVerified: user.emailVerified,
          photoURL: user.photoURL || null,
          role: typeof profile?.role === "string" ? profile.role : "user",
          status: user.disabled ? "suspended" : "active",
          createdAt: user.metadata.creationTime || null,
          lastSignInAt: user.metadata.lastSignInTime || null,
        };
      }),
      currentUid: actor.uid,
      nextPageToken: result.pageToken || null,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load Firebase users:", error);
    return NextResponse.json({ error: "Unable to load users right now." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const actor = await requireAdmin(request);
  if ("response" in actor) return actor.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || !("uid" in body) || typeof body.uid !== "string" || !body.uid.trim()) {
    return NextResponse.json({ error: "A valid user ID is required." }, { status: 400 });
  }

  const uid = body.uid.trim();
  if (uid === actor.uid) {
    return NextResponse.json({ error: "You cannot change your own account access." }, { status: 400 });
  }

  try {
    const auth = getFirebaseAdminAuth();
    const target = await auth.getUser(uid);
    const firestore = getFirebaseAdminFirestore();

    if ("role" in body) {
      if (typeof body.role !== "string" || !userRoles.includes(body.role as UserRole)) {
        return NextResponse.json({ error: "Choose a valid user role." }, { status: 400 });
      }

      await firestore.collection("users").doc(uid).set({
        uid,
        name: target.displayName || "",
        email: target.email || "",
        role: body.role,
        updatedAt: FieldValue.serverTimestamp(),
      }, { merge: true });
      return NextResponse.json({ ok: true, role: body.role });
    }

    if ("status" in body) {
      if (body.status !== "active" && body.status !== "suspended") {
        return NextResponse.json({ error: "Choose a valid account status." }, { status: 400 });
      }

      const disabled = body.status === "suspended";
      await auth.updateUser(uid, { disabled });
      await firestore.collection("users").doc(uid).set({
        status: body.status,
        updatedAt: FieldValue.serverTimestamp(),
      }, { merge: true });
      return NextResponse.json({ ok: true, status: body.status });
    }

    return NextResponse.json({ error: "A role or account status change is required." }, { status: 400 });
  } catch (error) {
    console.error("Could not update Firebase user:", error);
    return NextResponse.json({ error: "Unable to update this user right now." }, { status: 500 });
  }
}
