"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { onIdTokenChanged } from "firebase/auth";
import { auth } from "@/app/server/firebase/config";
import { clearAuthSession, createAuthSession } from "@/app/utils/authSession";

export default function AuthSessionSync() {
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    let queuedUpdates = Promise.resolve();

    const unsubscribe = onIdTokenChanged(auth, (user) => {
      if (pathnameRef.current === "/login" || pathnameRef.current === "/register") {
        return;
      }

      queuedUpdates = queuedUpdates
        .then(async () => {
          if (user) {
            await createAuthSession(await user.getIdToken());
          } else {
            await clearAuthSession();
          }
        })
        .catch((error: unknown) => {
          console.error("Firebase session synchronization failed:", error);
        });
    });

    return unsubscribe;
  }, []);

  return null;
}
