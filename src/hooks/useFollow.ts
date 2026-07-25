import {
  useEffect,
  useRef,
  useState,
} from "react";

import { useAuth } from "../context/AuthContext";

import {
  followUser,
  subscribeToFollowStats,
  subscribeToFollowStatus,
  unfollowUser,
} from "../services/firebase/follows";

interface UseFollowResult {
  isOwnProfile: boolean;
  isFollowing: boolean;
  loading: boolean;
  followersCount: number;
  followingCount: number;
  toggleFollow: () => Promise<void>;
}

export default function useFollow(
  targetUserId: string
): UseFollowResult {
  const {
    firebaseUser,
    profile,
  } = useAuth();

  const [isFollowing, setIsFollowing] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [followersCount, setFollowersCount] =
    useState(0);

  const [followingCount, setFollowingCount] =
    useState(0);

  const requestRef = useRef(false);

  const currentUserId =
    firebaseUser?.uid ?? "";

  const isOwnProfile =
    currentUserId === targetUserId;

  useEffect(() => {
    if (!currentUserId || isOwnProfile) {
      setIsFollowing(false);
      return;
    }

    const unsubscribe =
      subscribeToFollowStatus(
        currentUserId,
        targetUserId,
        setIsFollowing,
        (error) => {
          console.error(
            "Error escuchando seguimiento:",
            error
          );
        }
      );

    return unsubscribe;
  }, [
    currentUserId,
    targetUserId,
    isOwnProfile,
  ]);

  useEffect(() => {
    if (!targetUserId) {
      return;
    }

    const unsubscribe =
      subscribeToFollowStats(
        targetUserId,
        (stats) => {
          setFollowersCount(
            stats.followersCount
          );

          setFollowingCount(
            stats.followingCount
          );
        },
        (error) => {
          console.error(
            "Error escuchando estadísticas:",
            error
          );
        }
      );

    return unsubscribe;
  }, [targetUserId]);

  async function toggleFollow(): Promise<void> {
    if (
      !currentUserId ||
      !profile ||
      isOwnProfile ||
      requestRef.current
    ) {
      return;
    }

    const previousValue =
      isFollowing;

    const nextValue =
      !previousValue;

    requestRef.current = true;
    setLoading(true);

    // Actualización optimista
    setIsFollowing(nextValue);

    setFollowersCount(
      (currentCount) =>
        nextValue
          ? currentCount + 1
          : Math.max(
              0,
              currentCount - 1
            )
    );

    try {
      if (nextValue) {
        await followUser({
          currentUserId,
          targetUserId,

          username:
            profile.username,

          avatar:
            profile.avatar,
        });
      } else {
        await unfollowUser({
          currentUserId,
          targetUserId,
        });
      }
    } catch (error) {
      console.error(
        "Error actualizando seguimiento:",
        error
      );

      // Revertir cambios
      setIsFollowing(previousValue);

      setFollowersCount(
        (currentCount) =>
          nextValue
            ? Math.max(
                0,
                currentCount - 1
              )
            : currentCount + 1
      );
    } finally {
      requestRef.current = false;
      setLoading(false);
    }
  }

  return {
    isOwnProfile,
    isFollowing,
    loading,
    followersCount,
    followingCount,
    toggleFollow,
  };
}