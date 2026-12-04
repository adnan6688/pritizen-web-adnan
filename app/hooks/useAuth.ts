"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth } from "@/app/server/firebase/config";
import { db } from "@/app/server/firebase/config";
import { normalizeUserRole } from "@/app/utils/authRole";

interface AuthState {
  user: User | null;
  loading: boolean;
  error: Error | null;
  role: string | null;
  roleLoading: boolean;
}

export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    error: null,
    role: null,
    roleLoading: false,
  });

  useEffect(() => {
    let authChangeId = 0;
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        const currentAuthChangeId = ++authChangeId;
        setState({
          user,
          loading: false,
          error: null,
          role: null,
          roleLoading: Boolean(user),
        });

        if (!user) return;

        void getDoc(doc(db, "users", user.uid))
          .then((userDocument) => {
            if (authChangeId !== currentAuthChangeId) return;
            setState({
              user,
              loading: false,
              error: null,
              role: normalizeUserRole(userDocument.data()?.role),
              roleLoading: false,
            });
          })
          .catch((error: unknown) => {
            if (authChangeId !== currentAuthChangeId) return;
            console.error("Unable to load the user's role:", error);
            setState({
              user,
              loading: false,
              error: error instanceof Error ? error : new Error("Unable to load user role."),
              role: null,
              roleLoading: false,
            });
          });
      },
      (error) => setState({
        user: null,
        loading: false,
        error,
        role: null,
        roleLoading: false,
      }),
    );

    return () => {
      authChangeId += 1;
      unsubscribe();
    };
  }, []);

  return state;
}