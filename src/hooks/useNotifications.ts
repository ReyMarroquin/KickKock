import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  markNotificationAsRead,
  subscribeToNotifications,
} from "../services/firebase/notifications";

import { AppNotification } from "../types/notification";

export default function useNotifications(
  userId?: string
) {
  const [notifications, setNotifications] =
    useState<AppNotification[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setNotifications([]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);

    const unsubscribe =
      subscribeToNotifications(
        userId,
        (newNotifications) => {
          setNotifications(
            newNotifications
          );

          setError(null);
          setLoading(false);
        },
        (firebaseError) => {
          setNotifications([]);
          setError(
            firebaseError.message
          );
          setLoading(false);
        }
      );

    return () => {
      unsubscribe();
    };
  }, [userId]);

  const unreadCount = useMemo(
    () =>
      notifications.filter(
        (notification) =>
          !notification.read
      ).length,
    [notifications]
  );

  async function markAsRead(
    notificationId: string
  ) {
    if (!userId) {
      return;
    }

    await markNotificationAsRead(
      userId,
      notificationId
    );
  }

  return {
    notifications,
    unreadCount,
    loading,
    error,
    markAsRead,
  };
}