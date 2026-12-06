
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  type UserCredential,
} from "firebase/auth";

import {
  doc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "../../firebase/config";

interface RegisterData {
  name: string;
  email: string;
  password: string;
}

enum UserStatus {
  Active = 'active',
  Inactive = 'inactive',
}

enum UserRole {
  Admin = 'admin',
  User = 'user',
  SubAdmin = 'subadmin'
}


export async function registerUser({ name, email, password}: RegisterData): Promise<UserCredential> {

  // 1. Create Firebase Authentication user
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  const user = userCredential.user;

  try {
    // 2. Create Firestore user document
    await setDoc(doc(db, "users", user.uid), {
      uid: user.uid,
      name: name.trim(),
      email: user.email,
      photoURL: null,
      role: UserRole.User,
      userStatus : UserStatus.Active,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return userCredential;

  } catch (error) {
    console.error("Firestore profile creation failed:", error);

    // Auth account already exists.
    // Keep the account so profile creation can be retried.

    throw error;
  }
}


// Login
interface LoginData {
  email: string;
  password: string;
}

export async function loginUser({
  email,
  password,
}: LoginData): Promise<UserCredential> {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );

    return userCredential;

  } catch (error) {
    console.error("Login error:", error);
    throw error;
  }
}
