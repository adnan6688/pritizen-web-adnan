import { NextRequest, NextResponse } from "next/server";
import {
  authSessionCookieName,
  authSessionDurationMs,
  createAuthSessionCookie,
} from "@/app/server/services/authService/session";

function isSameOriginRequest(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    return new URL(origin).origin === request.nextUrl.origin;
  } catch {
    return false;
  }
}

function sessionCookieOptions() {
  return {
    httpOnly: true,
    maxAge: Math.floor(authSessionDurationMs / 1000),
    path: "/",
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
  };
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const idToken =
    typeof body === "object" && body !== null && "idToken" in body
      ? body.idToken
      : null;
  if (typeof idToken !== "string" || !idToken.trim()) {
    return NextResponse.json({ error: "An ID token is required." }, { status: 400 });
  }

  try {
    const sessionCookie = await createAuthSessionCookie(idToken);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(authSessionCookieName, sessionCookie, sessionCookieOptions());
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch (error) {
    console.error("Firebase session creation failed:", error);
    const missingAdminCredentials =
      error instanceof Error
      && error.message.startsWith("Firebase Admin credentials are missing.");
    return NextResponse.json(
      {
        error: missingAdminCredentials
          ? "Firebase Admin credentials are not configured on the server."
          : "Unable to establish a secure session.",
      },
      { status: missingAdminCredentials ? 503 : 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(authSessionCookieName, "", {
    ...sessionCookieOptions(),
    maxAge: 0,
  });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
