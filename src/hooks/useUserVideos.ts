import { useEffect, useState } from "react";

import { subscribeToUserVideos } from "../services/firebase/userVideos";
import { FirebaseVideo } from "../types/firebaseVideo";

export default function useUserVideos(
  userId?: string
) {
  const [videos, setVideos] = useState<FirebaseVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setVideos([]);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe = subscribeToUserVideos(
      userId,
      (userVideos) => {
        setVideos(userVideos);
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