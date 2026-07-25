export interface FirebaseVideo {
  id: string;
  ownerId: string;
  username: string;
  avatar: string;
  description: string;

  videoUrl: string;
  storagePath: string;

  thumbnailUrl: string;
  thumbnailStoragePath: string;

  likesCount: number;
  commentsCount: number;
  sharesCount: number;

  createdAt: Date | null;
}