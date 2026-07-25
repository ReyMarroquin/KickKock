import {
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  Unsubscribe,
} from "firebase/firestore";

import { db } from "./config";
import { createNotification } from "./notifications";

interface SetCommentLikeParams {
  videoId: string;
  commentId: string;

  userId: string;
  username: string;
  avatar: string;

  shouldLike: boolean;
}

interface SetCommentLikeResult {
  liked: boolean;
  likesCount: number;
  ownerId: string;
}

export async function setCommentLike({
  videoId,
  commentId,

  userId,
  username,
  avatar,

  shouldLike,
}: SetCommentLikeParams): Promise<SetCommentLikeResult> {
  const commentReference = doc(
    db,
    "videos",
    videoId,
    "comments",
    commentId
  );

  const likeReference = doc(
    db,
    "videos",
    videoId,
    "comments",
    commentId,
    "likes",
    userId
  );

  const result = await runTransaction(
    db,
    async (
      transaction
    ): Promise<SetCommentLikeResult> => {
      const commentSnapshot =
        await transaction.get(commentReference);

      const likeSnapshot =
        await transaction.get(likeReference);

      if (!commentSnapshot.exists()) {
        throw new Error(
          "El comentario ya no existe."
        );
      }

      const ownerId =
        commentSnapshot.data().userId;

      const currentLikesCount =
        commentSnapshot.data().likesCount ?? 0;

      const currentlyLiked =
        likeSnapshot.exists();

      if (currentlyLiked === shouldLike) {
        return {
          liked: currentlyLiked,
          likesCount: currentLikesCount,
          ownerId,
        };
      }

      if (shouldLike) {
        transaction.set(likeReference, {
          userId,
          createdAt: serverTimestamp(),
        });

        transaction.update(commentReference, {
          likesCount: currentLikesCount + 1,
        });

        return {
          liked: true,
          likesCount: currentLikesCount + 1,
          ownerId,
        };
      }

      transaction.delete(likeReference);

      const nextLikesCount = Math.max(
        0,
        currentLikesCount - 1
      );

      transaction.update(commentReference, {
        likesCount: nextLikesCount,
      });

      return {
        liked: false,
        likesCount: nextLikesCount,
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
        type: "commentLike",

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

export function subscribeToCommentLike(
  videoId: string,
  commentId: string,
  userId: string,
  callback: (liked: boolean) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const likeReference = doc(
    db,
    "videos",
    videoId,
    "comments",
    commentId,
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
        "Error escuchando like del comentario:",
        error
      );

      onError?.(error);
    }
  );
}