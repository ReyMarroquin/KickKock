import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Unsubscribe,
} from "firebase/firestore";

import { db } from "./config";
import { FirebaseVideo } from "../../types/firebaseVideo";

interface SavedVideoParams {
  userId: string;
  videoId: string;
}

export async function saveVideo({
  userId,
  videoId,
}: SavedVideoParams): Promise<void> {
  const savedReference = doc(
    db,
    "users",
    userId,
    "savedVideos",
    videoId
  );

  await setDoc(savedReference, {
    videoId,
    createdAt: serverTimestamp(),
  });
}

export async function unsaveVideo({
  userId,
  videoId,
}: SavedVideoParams): Promise<void> {
  const savedReference = doc(
    db,
    "users",
    userId,
    "savedVideos",
    videoId
  );

  await deleteDoc(savedReference);
}

export function subscribeToSavedStatus(
  userId: string,
  videoId: string,
  callback: (saved: boolean) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const savedReference = doc(
    db,
    "users",
    userId,
    "savedVideos",
    videoId
  );

  return onSnapshot(
    savedReference,
    (snapshot) => {
      callback(snapshot.exists());
    },
    (error) => {
      console.error(
        "Error consultando video guardado:",
        error
      );

      onError?.(error);
    }
  );
}

function mapVideo(
  videoId: string,
  data: Record<string, any>
): FirebaseVideo {
  return {
    id: videoId,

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

export function subscribeToSavedVideos(
  userId: string,
  callback: (videos: FirebaseVideo[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const savedVideosReference = collection(
    db,
    "users",
    userId,
    "savedVideos"
  );

  let videoUnsubscribers: Unsubscribe[] = [];
  const videosById = new Map<string, FirebaseVideo>();

  function clearVideoListeners() {
    videoUnsubscribers.forEach(
      (unsubscribe) => unsubscribe()
    );

    videoUnsubscribers = [];
    videosById.clear();
  }

  function emitVideos() {
    const videos = Array.from(
      videosById.values()
    );

    videos.sort((first, second) => {
      const firstTime =
        first.createdAt?.getTime() ?? 0;

      const secondTime =
        second.createdAt?.getTime() ?? 0;

      return secondTime - firstTime;
    });

    callback(videos);
  }

  const unsubscribeSaved = onSnapshot(
    savedVideosReference,
    (savedSnapshot) => {
      clearVideoListeners();

      if (savedSnapshot.empty) {
        callback([]);
        return;
      }

      savedSnapshot.docs.forEach(
        (savedDocument) => {
          const videoId = savedDocument.id;

          const videoReference = doc(
            db,
            "videos",
            videoId
          );

          const unsubscribeVideo = onSnapshot(
            videoReference,
            (videoSnapshot) => {
              if (videoSnapshot.exists()) {
                videosById.set(
                  videoId,
                  mapVideo(
                    videoSnapshot.id,
                    videoSnapshot.data()
                  )
                );
              } else {
                videosById.delete(videoId);
              }

              emitVideos();
            },
            (error) => {
              console.error(
                "Error cargando video guardado:",
                error
              );

              onError?.(error);
            }
          );

          videoUnsubscribers.push(
            unsubscribeVideo
          );
        }
      );
    },
    (error) => {
      console.error(
        "Error cargando videos guardados:",
        error
      );

      onError?.(error);
    }
  );

  return () => {
    unsubscribeSaved();
    clearVideoListeners();
  };
}