import { NextRequest, NextResponse } from "next/server";
import {
  authSessionCookieName,
  getUserRole,
  isAdminRole,
  verifyAuthSessionCookie,
} from "@/app/server/services/authService/session";

function isAuthPage(pathname: string): boolean {
  return pathname === "/login" || pathname === "/register";
}

function isAdminPage(pathname: string): boolean {
  return pathname === "/admin"
    || pathname.startsWith("/admin/")
    || pathname === "/manage-orders"
    || pathname.startsWith("/manage-orders/");
}

function isPrivatePage(pathname: string): boolean {
  return pathname === "/orders"
    || pathname.startsWith("/orders/")
    || pathname === "/profile"
    || pathname.startsWith("/profile/");
}

function redirectToLogin(request: NextRequest, clearSession: boolean) {
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  const response = NextResponse.redirect(loginUrl);

  if (clearSession) {
    response.cookies.set(authSessionCookieName, "", {
      httpOnly: true,
      maxAge: 0,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
  }

  return response;
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const sessionCookie = request.cookies.get(authSessionCookieName)?.value;

  if (!sessionCookie) {
    if (isPrivatePage(pathname) || isAdminPage(pathname)) {
      return redirectToLogin(request, false);
    }
    return NextResponse.next();
  }

  let session;
  try {
    session = await verifyAuthSessionCookie(sessionCookie);
  } catch (error) {
    console.error("Firebase session verification failed:", error);
    return redirectToLogin(request, true);
  }

  if (isAuthPage(pathname)) {
    return NextResponse.redirect(new URL("/profile", request.url));
  }

  if (isAdminPage(pathname)) {
    try {
      const role = await getUserRole(session.uid);
      if (!isAdminRole(role)) {
        return NextResponse.redirect(new URL("/profile", request.url));
      }
    } catch (error) {
      console.error("Firebase user role lookup failed:", error);
      return NextResponse.redirect(new URL("/profile", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/register",
    "/orders/:path*",
    "/profile/:path*",
    "/admin/:path*",
    "/manage-orders/:path*",
  ],
};
