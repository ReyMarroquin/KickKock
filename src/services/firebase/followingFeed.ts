import {
  collection,
  onSnapshot,
  query,
  Unsubscribe,
  where,
} from "firebase/firestore";

import { db } from "./config";
import { FirebaseVideo } from "../../types/firebaseVideo";

const FIRESTORE_IN_LIMIT = 30;

function splitIntoChunks<T>(
  values: T[],
  chunkSize: number
): T[][] {
  const chunks: T[][] = [];

  for (
    let index = 0;
    index < values.length;
    index += chunkSize
  ) {
    chunks.push(
      values.slice(index, index + chunkSize)
    );
  }

  return chunks;
}

function mapVideoDocument(
  documentId: string,
  data: Record<string, any>
): FirebaseVideo {
  return {
  id: documentId,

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
    data.createdAt?.toDate?.() ?? null,
};
}

export function subscribeToFollowingVideos(
  currentUserId: string,
  callback: (videos: FirebaseVideo[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const followingReference = collection(
    db,
    "users",
    currentUserId,
    "following"
  );

  let videoUnsubscribers: Unsubscribe[] = [];

  function clearVideoListeners() {
    videoUnsubscribers.forEach(
      (unsubscribe) => unsubscribe()
    );

    videoUnsubscribers = [];
  }

  const unsubscribeFollowing = onSnapshot(
    followingReference,
    (followingSnapshot) => {
      clearVideoListeners();

      const followedUserIds =
        followingSnapshot.docs.map(
          (followingDocument) =>
            followingDocument.id
        );

      if (followedUserIds.length === 0) {
        callback([]);
        return;
      }

      const userIdChunks = splitIntoChunks(
        followedUserIds,
        FIRESTORE_IN_LIMIT
      );

      const videosByChunk = new Map<
        number,
        FirebaseVideo[]
      >();

      function emitCombinedVideos() {
        const uniqueVideos =
          new Map<string, FirebaseVideo>();

        videosByChunk.forEach((videos) => {
          videos.forEach((video) => {
            uniqueVideos.set(
              video.id,
              video
            );
          });
        });

        const combinedVideos = Array.from(
          uniqueVideos.values()
        );

        combinedVideos.sort((first, second) => {
          const firstTime =
            first.createdAt?.getTime() ?? 0;

          const secondTime =
            second.createdAt?.getTime() ?? 0;

          return secondTime - firstTime;
        });

        callback(combinedVideos);
      }

      userIdChunks.forEach(
        (userIds, chunkIndex) => {
          const videosQuery = query(
            collection(db, "videos"),
            where(
              "ownerId",
              "in",
              userIds
            )
          );

          const unsubscribeVideos =
            onSnapshot(
              videosQuery,
              (videosSnapshot) => {
                const chunkVideos =
                  videosSnapshot.docs.map(
                    (videoDocument) =>
                      mapVideoDocument(
                        videoDocument.id,
                        videoDocument.data()
                      )
                  );

                videosByChunk.set(
                  chunkIndex,
                  chunkVideos
                );

                emitCombinedVideos();
              },
              (error) => {
                console.error(
                  "Error cargando videos seguidos:",
                  error
                );

                onError?.(error);
              }
            );

          videoUnsubscribers.push(
            unsubscribeVideos
          );
        }
      );
    },
    (error) => {
      console.error(
        "Error cargando usuarios seguidos:",
        error
      );

      onError?.(error);
    }
  );

  return () => {
    unsubscribeFollowing();
    clearVideoListeners();
  };
}