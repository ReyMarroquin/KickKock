import {
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  Unsubscribe,
} from "firebase/firestore";

import { createNotification } from "./notifications";
import { db } from "./config";

interface SetVideoLikeParams {
  videoId: string;

  userId: string;
  username: string;
  avatar: string;

  shouldLike: boolean;
}

interface SetVideoLikeResult {
  liked: boolean;
  likesCount: number;
  ownerId: string;
}

export async function setVideoLike({
  videoId,
  userId,
  username,
  avatar,
  shouldLike,
}: SetVideoLikeParams): Promise<SetVideoLikeResult> {
  const videoReference = doc(
    db,
    "videos",
    videoId
  );

  const likeReference = doc(
    db,
    "videos",
    videoId,
    "likes",
    userId
  );

  const result = await runTransaction(
    db,
    async (
      transaction
    ): Promise<SetVideoLikeResult> => {
      const [videoSnapshot, likeSnapshot] =
        await Promise.all([
          transaction.get(videoReference),
          transaction.get(likeReference),
        ]);

      if (!videoSnapshot.exists()) {
        throw new Error(
          "El video ya no existe."
        );
      }

      const ownerId =
        videoSnapshot.data().ownerId;

      const currentCount =
        videoSnapshot.data().likesCount ?? 0;

      const currentlyLiked =
        likeSnapshot.exists();

      if (
        currentlyLiked === shouldLike
      ) {
        return {
          liked: currentlyLiked,
          likesCount: currentCount,
          ownerId,
        };
      }

      if (shouldLike) {
        transaction.set(
          likeReference,
          {
            userId,
            createdAt:
              serverTimestamp(),
          }
        );

        transaction.update(
          videoReference,
          {
            likesCount:
              currentCount + 1,
          }
        );

        return {
          liked: true,
          likesCount:
            currentCount + 1,
          ownerId,
        };
      }

      transaction.delete(
        likeReference
      );

      const nextCount = Math.max(
        0,
        currentCount - 1
      );

      transaction.update(
        videoReference,
        {
          likesCount: nextCount,
        }
      );

      return {
        liked: false,
        likesCount: nextCount,
        ownerId,
      };
    }
  );

  if (
    shouldLike &&
    result.ownerId !== userId
  ) {
    try {
      await createNotification({
        type: "like",

        recipientUserId:
          result.ownerId,

        fromUserId: userId,
        fromUsername: username,
        fromAvatar: avatar,

        videoId,
      });
    } catch (error) {
      console.error(
        "Error creando notificación:",
        error
      );
    }
  }

  return result;
}

export function subscribeToVideoLike(
  videoId: string,
  userId: string,
  callback: (liked: boolean) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const likeReference = doc(
    db,
    "videos",
    videoId,
    "likes",
    userId
  );

  return onSnapshot(
    likeReference,
    (snapshot) => {
      callback(snapshot.exists());
    },
    (error) => {
      console.error(
        "Error escuchando el like:",
        error
      );

      onError?.(error);
    }
  );
}