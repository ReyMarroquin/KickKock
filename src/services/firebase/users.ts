import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import {
  collection,
  getDocs,
  query,
  where,
  writeBatch,
} from "firebase/firestore";

import { db } from "./config";
import { AppUser } from "../../types/user";

interface CreateUserProfileParams {
  uid: string;
  username: string;
  email: string;
  avatar: string;
}

export async function createUserProfile({
  uid,
  username,
  email,
  avatar,
}: CreateUserProfileParams): Promise<void> {
  const cleanUsername = username.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanUsername) {
    throw new Error(
      "El nombre de usuario no puede estar vacío."
    );
  }

  const userReference = doc(
    db,
    "users",
    uid
  );

  await setDoc(userReference, {
    uid,

    username: cleanUsername,
    usernameLower:
      cleanUsername.toLowerCase(),

    email: cleanEmail,
    bio: "",
    avatar,

    followersCount: 0,
    followingCount: 0,
    totalLikes: 0,

    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}





interface UpdateUserProfileParams {
  uid: string;
  username: string;
  bio: string;
  avatar: string;
}



export async function updateUserProfile({
  uid,
  username,
  bio,
  avatar,
}: UpdateUserProfileParams): Promise<void> {
  const cleanUsername = username.trim();
  const cleanBio = bio.trim();

  if (!cleanUsername) {
    throw new Error(
      "El nombre de usuario no puede estar vacío."
    );
  }

  if (cleanUsername.length < 3) {
    throw new Error(
      "El nombre debe tener al menos 3 caracteres."
    );
  }

  if (cleanUsername.length > 30) {
    throw new Error(
      "El nombre no puede superar 30 caracteres."
    );
  }

  if (cleanBio.length > 150) {
    throw new Error(
      "La biografía no puede superar 150 caracteres."
    );
  }

  // 1. Actualiza el documento principal del usuario.
  const userReference = doc(
    db,
    "users",
    uid
  );

  await setDoc(
    userReference,
    {
      username: cleanUsername,
      usernameLower:
        cleanUsername.toLowerCase(),
      bio: cleanBio,
      avatar,
    },
    {
      merge: true,
    }
  );

  /*
   * 2. Busca todos los videos.
   *
   * También necesitamos revisar videos de otros
   * usuarios porque esta persona pudo comentar ahí.
   */
  const videosSnapshot = await getDocs(
    collection(db, "videos")
  );

  /*
   * Usamos lotes pequeños para actualizar documentos.
   * Firestore admite escrituras agrupadas mediante
   * writeBatch().
   */
  const pendingUpdates: Array<{
    reference: ReturnType<typeof doc>;
    data: {
      username: string;
      avatar: string;
    };
  }> = [];

  for (const videoDocument of videosSnapshot.docs) {
    const videoData = videoDocument.data();

    // Actualiza videos publicados por este usuario.
    if (videoData.ownerId === uid) {
      pendingUpdates.push({
        reference: videoDocument.ref,
        data: {
          username: cleanUsername,
          avatar,
        },
      });
    }

    // Busca comentarios del usuario dentro de este video.
    const userCommentsQuery = query(
      collection(
        db,
        "videos",
        videoDocument.id,
        "comments"
      ),
      where("userId", "==", uid)
    );

    const commentsSnapshot =
      await getDocs(userCommentsQuery);

    commentsSnapshot.docs.forEach(
      (commentDocument) => {
        pendingUpdates.push({
          reference: commentDocument.ref,
          data: {
            username: cleanUsername,
            avatar,
          },
        });
      }
    );
  }

  // 3. Ejecuta las actualizaciones en bloques.
  const BATCH_SIZE = 400;

  for (
    let index = 0;
    index < pendingUpdates.length;
    index += BATCH_SIZE
  ) {
    const batch = writeBatch(db);

    const currentUpdates =
      pendingUpdates.slice(
        index,
        index + BATCH_SIZE
      );

    currentUpdates.forEach(
      ({ reference, data }) => {
        batch.update(reference, data);
      }
    );

    await batch.commit();
  }
}

export async function getUserProfile(
  uid: string
): Promise<AppUser | null> {
  const userReference = doc(
    db,
    "users",
    uid
  );

  const snapshot =
    await getDoc(userReference);

  if (!snapshot.exists()) {
    return null;
  }

  const data = snapshot.data();

  return {
    uid: data.uid ?? uid,
    username:
      data.username ?? "Usuario",

    usernameLower:
      data.usernameLower ??
      String(
        data.username ?? "Usuario"
      ).toLowerCase(),

    email: data.email ?? "",
    bio: data.bio ?? "",
    avatar: data.avatar ?? "avatar1",

    followersCount:
      data.followersCount ?? 0,

    followingCount:
      data.followingCount ?? 0,

    totalLikes:
      data.totalLikes ?? 0,

    createdAt:
      data.createdAt?.toDate?.() ??
      null,
  };
}