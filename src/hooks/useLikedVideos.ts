import {
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  collectionGroup,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";

import { db } from "../services/firebase/config";
import useVideos from "./useVideos";

export default function useLikedVideos(
  userId?: string
) {
  const {
    videos: allVideos,
    loading: videosLoading,
    error: videosError,
  } = useVideos();

  const [likedVideoIds, setLikedVideoIds] =
    useState<string[]>([]);

  const [likesLoading, setLikesLoading] =
    useState(true);

  const [likesError, setLikesError] =
    useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLikedVideoIds([]);
      setLikesLoading(false);
      setLikesError(null);
      return;
    }

    setLikesLoading(true);
    setLikesError(null);

    const likesQuery = query(
      collectionGroup(db, "likes"),
      where("userId", "==", userId)
    );

    const unsubscribe = onSnapshot(
      likesQuery,
      (snapshot) => {
        const videoIds = snapshot.docs
          .filter((likeDocument) => {
            /*
             * Like de video:
             * videos/{videoId}/likes/{userId}
             *
             * Like de comentario:
             * videos/{videoId}/comments/{commentId}/likes/{userId}
             *
             * collectionGroup("likes") encuentra ambos,
             * así que aquí conservamos únicamente los likes
             * cuya ruta corresponde directamente a un video.
             */
            const segments =
              likeDocument.ref.path.split("/");

            return (
              segments.length === 4 &&
              segments[0] === "videos" &&
              segments[2] === "likes"
            );
          })
          .map((likeDocument) => {
            const videoReference =
              likeDocument.ref.parent.parent;

            return videoReference?.id;
          })
          .filter(
            (
              videoId
            ): videoId is string =>
              Boolean(videoId)
          );

        setLikedVideoIds(
          Array.from(new Set(videoIds))
        );

        setLikesError(null);
        setLikesLoading(false);
      },
      (error) => {
        console.error(
          "Error cargando videos con Me gusta:",
          error
        );

        setLikedVideoIds([]);
        setLikesError(error.message);
        setLikesLoading(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [userId]);

  const likedVideos = useMemo(() => {
    const likedIds =
      new Set(likedVideoIds);

    return allVideos.filter((video) =>
      likedIds.has(video.id)
    );
  }, [allVideos, likedVideoIds]);

  return {
    videos: likedVideos,

    loading:
      videosLoading ||
      likesLoading,

    error:
      videosError ||
      likesError,
  };
}