import { useEffect, useRef, useState } from "react";

import { useAuth } from "../../../context/AuthContext";
import {
  setVideoLike,
  subscribeToVideoLike,
} from "../../../services/firebase/likes";

interface UseVideoLikeParams {
  videoId: string;
  initialLiked: boolean;
  initialLikesCount: number;
}

interface UseVideoLikeResult {
  liked: boolean;
  likesCount: number;
  likeLoading: boolean;
  toggleLike: () => void;
  ensureLike: () => void;
}

export default function useVideoLike({
  videoId,
  initialLiked,
  initialLikesCount,
}: UseVideoLikeParams): UseVideoLikeResult {
  const {
    firebaseUser,
    profile,
  } = useAuth();

  const [liked, setLiked] = useState(initialLiked);
  const [likesCount, setLikesCount] = useState(
    initialLikesCount
  );
  const [likeLoading, setLikeLoading] =
    useState(false);

  const mountedRef = useRef(true);
  const likedRef = useRef(initialLiked);
  const likesCountRef = useRef(initialLikesCount);
  const requestInProgressRef =
    useRef(false);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    likesCountRef.current =
      initialLikesCount;

    setLikesCount(initialLikesCount);
  }, [initialLikesCount]);

  useEffect(() => {
    if (!firebaseUser) {
      likedRef.current = false;
      setLiked(false);
      return;
    }

    const unsubscribe =
      subscribeToVideoLike(
        videoId,
        firebaseUser.uid,
        (isLiked) => {
          likedRef.current = isLiked;
          setLiked(isLiked);
        },
        (error) => {
          console.error(
            "Error consultando el like:",
            error
          );
        }
      );

    return unsubscribe;
  }, [firebaseUser, videoId]);

  async function applyLike(
    shouldLike: boolean
  ): Promise<void> {
    if (
      !firebaseUser ||
      !profile ||
      requestInProgressRef.current
    ) {
      return;
    }

    const previousLiked =
      likedRef.current;

    const previousCount =
      likesCountRef.current;

    if (
      previousLiked === shouldLike
    ) {
      return;
    }

    const optimisticCount =
      shouldLike
        ? previousCount + 1
        : Math.max(
            0,
            previousCount - 1
          );

    likedRef.current = shouldLike;
    likesCountRef.current =
      optimisticCount;

    setLiked(shouldLike);
    setLikesCount(optimisticCount);

    requestInProgressRef.current =
      true;

    setLikeLoading(true);

    try {
      const result =
        await setVideoLike({
          videoId,

          userId: firebaseUser.uid,

          username:
            profile.username,

          avatar:
            profile.avatar,

          shouldLike,
        });

      if (!mountedRef.current) {
        return;
      }

      likedRef.current =
        result.liked;

      likesCountRef.current =
        result.likesCount;

      setLiked(result.liked);
      setLikesCount(
        result.likesCount
      );
    } catch (error) {
      console.error(
        "Error actualizando el like:",
        error
      );

      if (!mountedRef.current) {
        return;
      }

      likedRef.current =
        previousLiked;

      likesCountRef.current =
        previousCount;

      setLiked(previousLiked);
      setLikesCount(previousCount);
    } finally {
      requestInProgressRef.current =
        false;

      if (mountedRef.current) {
        setLikeLoading(false);
      }
    }
  }

  function toggleLike() {
    void applyLike(
      !likedRef.current
    );
  }

  function ensureLike() {
    if (!likedRef.current) {
      void applyLike(true);
    }
  }

  return {
    liked,
    likesCount,
    likeLoading,
    toggleLike,
    ensureLike,
  };
}