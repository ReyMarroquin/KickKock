import { useRef, useState } from "react";

export interface AnimatedHeart {
  id: number;
  x: number;
  y: number;
  rotation: number;
}

const MAX_VISIBLE_HEARTS = 6;
const HEART_CREATION_DELAY = 90;

interface UseHeartBurstResult {
  hearts: AnimatedHeart[];
  createHeart: (x: number, y: number) => void;
  removeHeart: (id: number) => void;
}

export default function useHeartBurst(): UseHeartBurstResult {
  const [hearts, setHearts] = useState<
    AnimatedHeart[]
  >([]);

  const heartIdRef = useRef(0);
  const lastHeartTimeRef = useRef(0);

  function createHeart(x: number, y: number) {
    const now = Date.now();

    if (
      now - lastHeartTimeRef.current <
      HEART_CREATION_DELAY
    ) {
      return;
    }

    lastHeartTimeRef.current = now;
    heartIdRef.current += 1;

    const newHeart: AnimatedHeart = {
      id: heartIdRef.current,
      x,
      y,
      rotation:
        Math.floor(Math.random() * 31) - 15,
    };

    setHearts((currentHearts) => {
      const nextHearts = [
        ...currentHearts,
        newHeart,
      ];

      return nextHearts.slice(
        -MAX_VISIBLE_HEARTS
      );
    });
  }

  function removeHeart(id: number) {
    setHearts((currentHearts) =>
      currentHearts.filter(
        (heart) => heart.id !== id
      )
    );
  }

  return {
    hearts,
    createHeart,
    removeHeart,
  };
}