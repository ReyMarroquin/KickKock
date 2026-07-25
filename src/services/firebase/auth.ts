import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  UserCredential,
} from "firebase/auth";

import { auth } from "./config";
import { createUserProfile } from "./users";

export async function login(
  email: string,
  password: string
): Promise<UserCredential> {
  return signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );
}

export async function register(
  username: string,
  email: string,
  password: string
): Promise<UserCredential> {
  const credential = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  await createUserProfile({
    uid: credential.user.uid,
    username: username.trim(),
    email: credential.user.email ?? email.trim(),
    avatar: "avatar1",
  });

  return credential;
}

export async function logout(): Promise<void> {
  await signOut(auth);
}