import { useEffect, useRef } from "react";
import { GestureResponderEvent } from "react-native";

const DOUBLE_TAP_DELAY = 280;

interface UseVideoTapParams {
  onSingleTap: () => void;
  onDoubleTap: (x: number, y: number) => void;
}

export default function useVideoTap({
  onSingleTap,
  onDoubleTap,
}: UseVideoTapParams) {
  const lastTapRef = useRef(0);

  const singleTapTimerRef =
    useRef<ReturnType<typeof setTimeout> | null>(
      null
    );

  useEffect(() => {
    return () => {
      if (singleTapTimerRef.current) {
        clearTimeout(singleTapTimerRef.current);
      }
    };
  }, []);

  function handleTap(
    event: GestureResponderEvent
  ) {
    const now = Date.now();

    const timeSinceLastTap =
      now - lastTapRef.current;

    const {
      locationX,
      locationY,
    } = event.nativeEvent;

    if (timeSinceLastTap < DOUBLE_TAP_DELAY) {
      if (singleTapTimerRef.current) {
        clearTimeout(
          singleTapTimerRef.current
        );

        singleTapTimerRef.current = null;
      }

      onDoubleTap(locationX, locationY);

      lastTapRef.current = 0;
      return;
    }

    lastTapRef.current = now;

    singleTapTimerRef.current = setTimeout(() => {
      onSingleTap();

      singleTapTimerRef.current = null;
      lastTapRef.current = 0;
    }, DOUBLE_TAP_DELAY);
  }

  return {
    handleTap,
  };
}