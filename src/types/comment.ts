export interface VideoComment {
  id: string;
  videoId: string;

  userId: string;
  username: string;
  avatar: string;

  text: string;

  likesCount: number;
  repliesCount: number;

  createdAt: Date | null;
}