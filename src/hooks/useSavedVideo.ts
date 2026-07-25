import {
  useEffect,
  useRef,
  useState,
} from "react";

import { useAuth } from "../context/AuthContext";
import {
  saveVideo,
  subscribeToSavedStatus,
  unsaveVideo,
} from "../services/firebase/savedVideos";

interface UseSavedVideoResult {
  saved: boolean;
  loading: boolean;
  toggleSaved: () => Promise<void>;
}

export default function useSavedVideo(
  videoId: string
): UseSavedVideoResult {
  const { firebaseUser } = useAuth();

  const [saved, setSaved] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const requestRef = useRef(false);

  const userId =
    firebaseUser?.uid ?? "";

  useEffect(() => {
    if (!userId) {
      setSaved(false);
      return;
    }

    const unsubscribe =
      subscribeToSavedStatus(
        userId,
        videoId,
        setSaved,
        (error) => {
          console.error(
            "Error escuchando guardado:",
            error
          );
        }
      );

    return unsubscribe;
  }, [userId, videoId]);

  async function toggleSaved(): Promise<void> {
    if (
      !userId ||
      requestRef.current
    ) {
      return;
    }

    const previousValue = saved;
    const nextValue = !previousValue;

    requestRef.current = true;
    setLoading(true);
    setSaved(nextValue);

    try {
      if (nextValue) {
        await saveVideo({
          userId,
          videoId,
        });
      } else {
        await unsaveVideo({
          userId,
          videoId,
        });
      }
    } catch (error) {
      console.error(
        "Error actualizando guardado:",
        error
      );

      setSaved(previousValue);
    } finally {
      requestRef.current = false;
      setLoading(false);
    }
  }

  return {
    saved,
    loading,
    toggleSaved,
  };
}