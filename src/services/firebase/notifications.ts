import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  Unsubscribe,
} from "firebase/firestore";

import { db } from "./config";
import {
  AppNotification,
  NotificationType,
} from "../../types/notification";

interface CreateNotificationParams {
  type: NotificationType;

  recipientUserId: string;
  fromUserId: string;

  fromUsername: string;
  fromAvatar: string;

  videoId?: string | null;
  commentText?: string | null;
}

export async function createNotification({
  type,
  recipientUserId,
  fromUserId,
  fromUsername,
  fromAvatar,
  videoId = null,
  commentText = null,
}: CreateNotificationParams): Promise<void> {
  if (
    !recipientUserId ||
    recipientUserId === fromUserId
  ) {
    return;
  }

  const notificationsReference =
    collection(
      db,
      "users",
      recipientUserId,
      "notifications"
    );

  await addDoc(notificationsReference, {
    type,

    recipientUserId,
    fromUserId,

    fromUsername,
    fromAvatar,

    videoId,
    commentText,

    read: false,
    createdAt: serverTimestamp(),
  });
}

export function subscribeToNotifications(
  userId: string,
  callback: (
    notifications: AppNotification[]
  ) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const notificationsQuery = query(
    collection(
      db,
      "users",
      userId,
      "notifications"
    ),
    orderBy("createdAt", "desc")
  );

  return onSnapshot(
    notificationsQuery,
    (snapshot) => {
      const notifications =
        snapshot.docs.map(
          (notificationDocument) => {
            const data =
              notificationDocument.data();

            return {
              id:
                notificationDocument.id,

              type:
                data.type ?? "follow",

              recipientUserId:
                data.recipientUserId ??
                userId,

              fromUserId:
                data.fromUserId ?? "",

              fromUsername:
                data.fromUsername ??
                "Usuario",

              fromAvatar:
                data.fromAvatar ??
                "avatar1",

              videoId:
                data.videoId ?? null,

              commentText:
                data.commentText ?? null,

              read:
                data.read ?? false,

              createdAt:
                data.createdAt
                  ?.toDate?.() ??
                null,
            } as AppNotification;
          }
        );

      callback(notifications);
    },
    (error) => {
      console.error(
        "Error cargando notificaciones:",
        error
      );

      onError?.(error);
    }
  );
}

export async function markNotificationAsRead(
  userId: string,
  notificationId: string
): Promise<void> {
  const notificationReference = doc(
    db,
    "users",
    userId,
    "notifications",
    notificationId
  );

  await updateDoc(
    notificationReference,
    {
      read: true,
    }
  );
}