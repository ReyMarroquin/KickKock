import { useEffect } from "react";
import { StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

interface Props {
  id: number;
  x: number;
  y: number;
  rotation: number;
  onFinish: (id: number) => void;
}

export default function HeartAnimation({
  id,
  x,
  y,
  rotation,
  onFinish,
}: Props) {
  const scale = useSharedValue(0.25);
  const opacity = useSharedValue(1);
  const translateY = useSharedValue(0);

  useEffect(() => {
    scale.value = withSequence(
      withSpring(1.3, {
        damping: 7,
        stiffness: 180,
      }),
      withSpring(1, {
        damping: 8,
        stiffness: 160,
      })
    );

    translateY.value = withTiming(-80, {
      duration: 700,
    });

    opacity.value = withDelay(
      350,
      withTiming(
        0,
        {
          duration: 350,
        },
        (finished) => {
          if (finished) {
            runOnJS(onFinish)(id);
          }
        }
      )
    );
  }, [id, onFinish, opacity, scale, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      {
        translateY: translateY.value,
      },
      {
        scale: scale.value,
      },
      {
        rotate: `${rotation}deg`,
      },
    ],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.heart,
        {
          left: x - 55,
          top: y - 55,
        },
        animatedStyle,
      ]}
    >
      <Ionicons
        name="heart"
        size={110}
        color="#FE2C55"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  heart: {
    position: "absolute",
    width: 110,
    height: 110,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 20,
    elevation: 20,
  },
});