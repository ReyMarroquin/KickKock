import {
  collection,
  onSnapshot,
  query,
  Unsubscribe,
  where,
} from "firebase/firestore";

import { db } from "./config";
import { FirebaseVideo } from "../../types/firebaseVideo";

export function subscribeToUserVideos(
  userId: string,
  callback: (videos: FirebaseVideo[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const userVideosQuery = query(
    collection(db, "videos"),
    where("ownerId", "==", userId)
  );

  return onSnapshot(
    userVideosQuery,
    (snapshot) => {
      const videos: FirebaseVideo[] =
        snapshot.docs.map((videoDocument) => {
          const data = videoDocument.data();

          return {
            id: videoDocument.id,

            ownerId:
              data.ownerId ?? "",

            username:
              data.username ?? "Usuario",

            avatar:
              data.avatar ?? "avatar1",

            description:
              data.description ?? "",

            videoUrl:
              data.videoUrl ?? "",

            storagePath:
              data.storagePath ?? "",

            thumbnailUrl:
              data.thumbnailUrl ?? "",

            thumbnailStoragePath:
              data.thumbnailStoragePath ?? "",

            likesCount:
              data.likesCount ?? 0,

            commentsCount:
              data.commentsCount ?? 0,

            sharesCount:
              data.sharesCount ?? 0,

            createdAt:
              data.createdAt?.toDate?.() ??
              null,
          };
        });

      videos.sort((a, b) => {
        const firstDate =
          a.createdAt?.getTime() ?? 0;

        const secondDate =
          b.createdAt?.getTime() ?? 0;

        return secondDate - firstDate;
      });

      callback(videos);
    },
    (error) => {
      console.error(
        "Error cargando videos del usuario:",
        error
      );

      onError?.(error);
    }
  );
}