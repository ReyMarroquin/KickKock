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
  console.log("1. Creando usuario en Authentication");

  const credential =
    await createUserWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );

  console.log(
    "2. Usuario creado:",
    credential.user.uid
  );

  console.log("3. Creando perfil en Firestore");

  await createUserProfile({
    uid: credential.user.uid,
    username: username.trim(),
    email:
      credential.user.email ??
      email.trim(),
    avatar: "avatar1",
  });

  console.log("4. Perfil creado correctamente");

  return credential;
}

export async function logout(): Promise<void> {
  await signOut(auth);
}