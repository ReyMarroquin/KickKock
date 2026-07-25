import {
  useEffect,
  useRef,
  useState,
} from "react";

import { useAuth } from "../context/AuthContext";

import {
  setCommentLike,
  subscribeToCommentLike,
} from "../services/firebase/commentLikes";

interface UseCommentLikeParams {
  videoId: string;
  commentId: string;
  initialLikesCount: number;
}

interface UseCommentLikeResult {
  liked: boolean;
  likesCount: number;
  loading: boolean;
  toggleLike: () => Promise<void>;
}

export default function useCommentLike({
  videoId,
  commentId,
  initialLikesCount,
}: UseCommentLikeParams): UseCommentLikeResult {
  const {
    firebaseUser,
    profile,
  } = useAuth();

  const [liked, setLiked] =
    useState(false);

  const [likesCount, setLikesCount] =
    useState(initialLikesCount);

  const [loading, setLoading] =
    useState(false);

  const likedRef = useRef(false);

  const likesCountRef =
    useRef(initialLikesCount);

  const requestRef = useRef(false);

  const mountedRef = useRef(true);

  const userId =
    firebaseUser?.uid ?? "";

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
    if (!userId) {
      likedRef.current = false;
      setLiked(false);
      return;
    }

    const unsubscribe =
      subscribeToCommentLike(
        videoId,
        commentId,
        userId,
        (isLiked) => {
          likedRef.current = isLiked;
          setLiked(isLiked);
        },
        (error) => {
          console.error(
            "Error consultando like del comentario:",
            error
          );
        }
      );

    return () => {
      unsubscribe();
    };
  }, [
    userId,
    videoId,
    commentId,
  ]);

  async function toggleLike(): Promise<void> {
    if (
      !userId ||
      !profile ||
      requestRef.current
    ) {
      return;
    }

    const previousLiked =
      likedRef.current;

    const previousCount =
      likesCountRef.current;

    const nextLiked =
      !previousLiked;

    const optimisticCount =
      nextLiked
        ? previousCount + 1
        : Math.max(
            0,
            previousCount - 1
          );

    likedRef.current = nextLiked;

    likesCountRef.current =
      optimisticCount;

    setLiked(nextLiked);

    setLikesCount(
      optimisticCount
    );

    requestRef.current = true;

    setLoading(true);

    try {
      const result =
        await setCommentLike({
          videoId,
          commentId,

          userId,

          username:
            profile.username,

          avatar:
            profile.avatar,

          shouldLike:
            nextLiked,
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
        "Error actualizando like del comentario:",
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

      setLikesCount(
        previousCount
      );
    } finally {
      requestRef.current =
        false;

      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }

  return {
    liked,
    likesCount,
    loading,
    toggleLike,
  };
}