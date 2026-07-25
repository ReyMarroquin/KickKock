import { Video } from "../types/video";


const avatar = require("../../assets/images/avatar.png");

export const videos: Video[] = [
  {
    id: "1",
    username: "KickKock",
    description: "Primer video 🚀",
    music: "Sonido original",
    likes: 128,
    comments: 32,
    shares: 10,
    avatar: avatar,
    isLiked: false,
    video: require("../../assets/videos/video1.mp4"),
  },

  {
    id: "2",
    username: "Rey",
    description: "Segundo video 😎",
    music: "Sonido original",
    likes: 12285,
    comments: 1296,
    shares: 1348,
    avatar: avatar,
    isLiked: false,
    video: require("../../assets/videos/video2.mp4"),
  },

  {
    id: "3",
    username: "Usuario3",
    description: "Tercer video 🔥",
    music: "Sonido original",
    likes: 9814345,
    comments: 13442,
    shares: 11,
    avatar: avatar,
    isLiked: false,
    video: require("../../assets/videos/video3.mp4"),
  },
];