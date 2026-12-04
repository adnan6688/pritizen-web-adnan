import { signOut } from "firebase/auth";
import { auth } from "@/app/server/firebase/config";
import { clearAuthSession } from "@/app/utils/authSession";

export async function signOutCurrentUser(): Promise<void> {
  await clearAuthSession();
  await signOut(auth);
}
