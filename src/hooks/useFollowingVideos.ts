import {
  useEffect,
  useState,
} from "react";

import { subscribeToFollowingVideos } from "../services/firebase/followingFeed";
import { FirebaseVideo } from "../types/firebaseVideo";

export default function useFollowingVideos(
  userId?: string,
  enabled = true
) {
  const [videos, setVideos] =
    useState<FirebaseVideo[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    if (!userId || !enabled) {
      setVideos([]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe =
      subscribeToFollowingVideos(
        userId,
        (followingVideos) => {
          setVideos(followingVideos);
          setError(null);
          setLoading(false);
        },
        (firebaseError) => {
          setVideos([]);
          setError(firebaseError.message);
          setLoading(false);
        }
      );

    return () => {
      unsubscribe();
    };
  }, [userId, enabled]);

  return {
    videos,
    loading,
    error,
  };
}