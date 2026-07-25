export interface AppUser {
  uid: string;
  username: string;
  usernameLower: string;
  email: string;
  bio: string;
  avatar: string;
  followersCount: number;
  followingCount: number;
  totalLikes: number;
  createdAt: Date | null;
}