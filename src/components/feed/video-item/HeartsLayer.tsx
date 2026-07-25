import React from "react";

import HeartAnimation from "../HeartAnimation";
import { AnimatedHeart } from "./useHeartBurst";

interface Props {
  hearts: AnimatedHeart[];
  onHeartFinish: (id: number) => void;
}

export default function HeartsLayer({
  hearts,
  onHeartFinish,
}: Props) {
  return (
    <>
      {hearts.map((heart) => (
        <HeartAnimation
          key={heart.id}
          id={heart.id}
          x={heart.x}
          y={heart.y}
          rotation={heart.rotation}
          onFinish={onHeartFinish}
        />
      ))}
    </>
  );
}