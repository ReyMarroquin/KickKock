import { useEffect, useState } from "react";

import { subscribeToSavedVideos } from "../services/firebase/savedVideos";
import { FirebaseVideo } from "../types/firebaseVideo";

export default function useSavedVideos(
  userId?: string
) {
  const [videos, setVideos] = useState<
    FirebaseVideo[]
  >([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setVideos([]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe =
      subscribeToSavedVideos(
        userId,
        (savedVideos) => {
          setVideos(savedVideos);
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
  }, [userId]);

  return {
    videos,
    loading,
    error,
  };
}