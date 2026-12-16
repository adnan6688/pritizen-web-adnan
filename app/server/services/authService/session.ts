import type { DecodedIdToken } from "firebase-admin/auth";
import { getFirebaseAdminAuth, getFirebaseAdminFirestore } from "@/app/server/firebase/admin";
import { isAdminRole, normalizeUserRole } from "@/app/utils/authRole";

export { isAdminRole };

export const authSessionCookieName = "pritizen_session";
export const authSessionDurationMs = 1 * 60 * 60 * 1000; // 1 hour

export async function createAuthSessionCookie(idToken: string) {
  const adminAuth = getFirebaseAdminAuth();
  await adminAuth.verifyIdToken(idToken, true);

  return adminAuth.createSessionCookie(idToken, {
    expiresIn: authSessionDurationMs,
  });
}

export function verifyAuthSessionCookie(cookie: string): Promise<DecodedIdToken> {
  return getFirebaseAdminAuth().verifySessionCookie(cookie, true);
}

export async function getUserRole(uid: string): Promise<string | null> {
  const userDocument = await getFirebaseAdminFirestore()
    .collection("users")
    .doc(uid)
    .get();
  const role = userDocument.data()?.role;

  return normalizeUserRole(role);
}
