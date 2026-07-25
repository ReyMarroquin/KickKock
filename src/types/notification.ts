export type NotificationType =
  | "like"
  | "comment"
  | "commentLike"
  | "follow";

export interface AppNotification {
  id: string;

  type: NotificationType;

  recipientUserId: string;
  fromUserId: string;

  fromUsername: string;
  fromAvatar: string;

  videoId: string | null;
  commentText: string | null;

  read: boolean;
  createdAt: Date | null;
}