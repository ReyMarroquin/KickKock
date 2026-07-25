
import { ImageSourcePropType } from "react-native";

export interface Video {
  id: string;
  ownerId: string;

  username: string;
  avatar: ImageSourcePropType | string;

  description: string;
  music: string;

  likes: number;
  comments: number;
  shares: number;

  isLiked: boolean;

  video: number | string;
}