import {
  collection,
  doc,
  onSnapshot,
  serverTimestamp,
  Unsubscribe,
  writeBatch,
} from "firebase/firestore";

import { db } from "./config";
import { createNotification } from "./notifications";

interface FollowUserParams {
  currentUserId: string;
  targetUserId: string;
  username: string;
  avatar: string;
}

interface UnfollowUserParams {
  currentUserId: string;
  targetUserId: string;
}

interface FollowStats {
  followersCount: number;
  followingCount: number;
}

export async function followUser({
  currentUserId,
  targetUserId,
  username,
  avatar,
}: FollowUserParams): Promise<void> {
  if (currentUserId === targetUserId) {
    throw new Error(
      "No puedes seguir tu propia cuenta."
    );
  }

  const followingReference = doc(
    db,
    "users",
    currentUserId,
    "following",
    targetUserId
  );

  const followerReference = doc(
    db,
    "users",
    targetUserId,
    "followers",
    currentUserId
  );

  const batch = writeBatch(db);

  batch.set(followingReference, {
    userId: targetUserId,
    createdAt: serverTimestamp(),
  });

  batch.set(followerReference, {
    userId: currentUserId,
    targetUserId,
    createdAt: serverTimestamp(),
  });

  await batch.commit();


await createNotification({
  type: "follow",
  recipientUserId: targetUserId,
  fromUserId: currentUserId,
  fromUsername: username,
  fromAvatar: avatar,
});

console.log(
  "Notificación follow creada correctamente"
);
}

export async function unfollowUser({
  currentUserId,
  targetUserId,
}: UnfollowUserParams): Promise<void> {
  if (currentUserId === targetUserId) {
    return;
  }

  const followingReference = doc(
    db,
    "users",
    currentUserId,
    "following",
    targetUserId
  );

  const followerReference = doc(
    db,
    "users",
    targetUserId,
    "followers",
    currentUserId
  );

  const batch = writeBatch(db);

  batch.delete(followingReference);
  batch.delete(followerReference);

  await batch.commit();
}

export function subscribeToFollowStatus(
  currentUserId: string,
  targetUserId: string,
  callback: (following: boolean) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const followingReference = doc(
    db,
    "users",
    currentUserId,
    "following",
    targetUserId
  );

  return onSnapshot(
    followingReference,
    (snapshot) => {
      callback(snapshot.exists());
    },
    (error) => {
      console.error(
        "Error consultando seguimiento:",
        error
      );

      onError?.(error);
    }
  );
}

export function subscribeToFollowStats(
  userId: string,
  callback: (stats: FollowStats) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  let followersCount = 0;
  let followingCount = 0;

  function emitStats() {
    callback({
      followersCount,
      followingCount,
    });
  }

  const followersReference = collection(
    db,
    "users",
    userId,
    "followers"
  );

  const followingReference = collection(
    db,
    "users",
    userId,
    "following"
  );

  const unsubscribeFollowers = onSnapshot(
    followersReference,
    (snapshot) => {
      followersCount = snapshot.size;
      emitStats();
    },
    (error) => {
      console.error(
        "Error cargando seguidores:",
        error
      );

      onError?.(error);
    }
  );

  const unsubscribeFollowing = onSnapshot(
    followingReference,
    (snapshot) => {
      followingCount = snapshot.size;
      emitStats();
    },
    (error) => {
      console.error(
        "Error cargando seguidos:",
        error
      );

      onError?.(error);
    }
  );

  return () => {
    unsubscribeFollowers();
    unsubscribeFollowing();
  };
}