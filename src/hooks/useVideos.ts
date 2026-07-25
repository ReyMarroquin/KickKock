import { useEffect, useState } from "react";

import { subscribeToVideos } from "../services/firebase/videos";
import { FirebaseVideo } from "../types/firebaseVideo";

export default function useVideos() {
  const [videos, setVideos] = useState<FirebaseVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const unsubscribe = subscribeToVideos(
      (newVideos) => {
        setVideos(newVideos);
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
  }, []);

  return {
    videos,
    loading,
    error,
  };
}