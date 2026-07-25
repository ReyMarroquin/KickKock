import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  Unsubscribe,
} from "firebase/firestore";
import { createNotification } from "./notifications";
import { db } from "./config";
import { VideoComment } from "../../types/comment";

interface AddCommentParams {
  videoId: string;
  userId: string;
  username: string;
  avatar: string;
  text: string;
}

interface DeleteCommentParams {
  videoId: string;
  commentId: string;
  userId: string;
}

export async function addVideoComment({
  videoId,
  userId,
  username,
  avatar,
  text,
}: AddCommentParams): Promise<void> {
  const cleanText = text.trim();

  if (!cleanText) {
    throw new Error(
      "El comentario está vacío."
    );
  }

  const videoReference = doc(
    db,
    "videos",
    videoId
  );

  const commentsReference = collection(
    db,
    "videos",
    videoId,
    "comments"
  );

  let ownerId = "";

  await runTransaction(
    db,
    async (transaction) => {
      const videoSnapshot =
        await transaction.get(
          videoReference
        );

      if (!videoSnapshot.exists()) {
        throw new Error(
          "El video ya no existe."
        );
      }

      ownerId =
        videoSnapshot.data().ownerId;

      const currentCommentsCount =
        videoSnapshot.data()
          .commentsCount ?? 0;

      const newCommentReference =
        doc(commentsReference);

      transaction.set(
        newCommentReference,
        {
          videoId,
          userId,
          username,
          avatar,
          text: cleanText,

          likesCount: 0,
          repliesCount: 0,

          createdAt:
            serverTimestamp(),
        }
      );

      transaction.update(
        videoReference,
        {
          commentsCount:
            currentCommentsCount + 1,
        }
      );
    }
  );

  if (ownerId !== userId) {
    try {
      await createNotification({
        type: "comment",

        recipientUserId:
          ownerId,

        fromUserId: userId,
        fromUsername: username,
        fromAvatar: avatar,

        videoId,
        commentText: cleanText,
      });
    } catch (error) {
      console.error(
        "Error creando notificación:",
        error
      );
    }
  }
}

export function subscribeToVideoComments(
  videoId: string,
  callback: (
    comments: VideoComment[]
  ) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const commentsQuery = query(
    collection(
      db,
      "videos",
      videoId,
      "comments"
    ),
    orderBy("createdAt", "desc")
  );

  return onSnapshot(
    commentsQuery,
    (snapshot) => {
      const comments: VideoComment[] =
        snapshot.docs.map(
          (commentDocument) => {
            const data =
              commentDocument.data();

            return {
              id: commentDocument.id,
              videoId,
              userId:
                data.userId ?? "",
              username:
                data.username ??
                "Usuario",
              avatar:
                data.avatar ??
                "avatar1",
              text:
                data.text ?? "",
              likesCount:
                data.likesCount ?? 0,
              repliesCount:
                data.repliesCount ?? 0,
              createdAt:
                data.createdAt
                  ?.toDate?.() ??
                null,
            };
          }
        );

      callback(comments);
    },
    (error) => {
      console.error(
        "Error escuchando comentarios:",
        error
      );

      onError?.(error);
    }
  );
}

export async function deleteVideoComment({
  videoId,
  commentId,
  userId,
}: DeleteCommentParams): Promise<void> {
  const videoReference = doc(
    db,
    "videos",
    videoId
  );

  const commentReference = doc(
    db,
    "videos",
    videoId,
    "comments",
    commentId
  );

  await runTransaction(
    db,
    async (transaction) => {
      const videoSnapshot =
        await transaction.get(
          videoReference
        );

      const commentSnapshot =
        await transaction.get(
          commentReference
        );

      if (!videoSnapshot.exists()) {
        throw new Error(
          "El video ya no existe."
        );
      }

      if (!commentSnapshot.exists()) {
        throw new Error(
          "El comentario ya fue eliminado."
        );
      }

      const commentData =
        commentSnapshot.data();

      if (
        commentData.userId !== userId
      ) {
        throw new Error(
          "No puedes eliminar este comentario."
        );
      }

      const currentCommentsCount =
        Number(
          videoSnapshot.data()
            .commentsCount ?? 0
        );

      // Siempre elimina el comentario.
      transaction.delete(
        commentReference
      );

      // Solo actualiza el contador cuando realmente
      // puede disminuir de número.
      if (currentCommentsCount > 0) {
        transaction.update(
          videoReference,
          {
            commentsCount:
              currentCommentsCount - 1,
          }
        );
      }
    }
  );
}
