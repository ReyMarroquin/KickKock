import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Image } from "expo-image";
import {
  createVideoPlayer,
  VideoThumbnail,
} from "expo-video";
import { Ionicons } from "@expo/vector-icons";

import { FirebaseVideo } from "../../types/firebaseVideo";
import formatNumber from "../../utils/formatNumber";
import { Colors } from "../../theme";

interface Props {
  video: FirebaseVideo;
  onPress?: () => void;
}

const SCREEN_WIDTH = Dimensions.get("window").width;
const CARD_WIDTH = SCREEN_WIDTH / 3;
const CARD_HEIGHT = CARD_WIDTH * 1.45;

export default function ProfileVideoCard({
  video,
  onPress,
}: Props) {
  const [thumbnail, setThumbnail] =
    useState<VideoThumbnail | null>(null);

  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function generateThumbnail() {
      /*
       * Este reproductor solo existe mientras se genera
       * la miniatura. No queda montado en la tarjeta.
       */
      const temporaryPlayer = createVideoPlayer({
        uri: video.videoUrl,
      });

      try {
        const thumbnails =
          await temporaryPlayer.generateThumbnailsAsync(
            1,
            {
              maxWidth: 360,
              maxHeight: 640,
            }
          );

        if (!mounted) {
          return;
        }

        setThumbnail(thumbnails[0] ?? null);
        setHasError(!thumbnails[0]);
      } catch (error) {
        console.error(
          "Error generando miniatura:",
          video.id,
          error
        );

        if (mounted) {
          setHasError(true);
        }
      } finally {
        /*
         * Obligatorio porque createVideoPlayer no se
         * libera automáticamente.
         */
        temporaryPlayer.release();

        if (mounted) {
          setLoading(false);
        }
      }
    }

    void generateThumbnail();

    return () => {
      mounted = false;
    };
  }, [video.id, video.videoUrl]);

  return (
    <TouchableOpacity
      style={styles.container}
      activeOpacity={0.85}
      disabled={loading}
      onPress={onPress}
    >
      {thumbnail ? (
        <Image
          source={thumbnail}
          style={styles.image}
          contentFit="cover"
          transition={150}
        />
      ) : (
        <View style={styles.placeholder}>
          {loading ? (
            <ActivityIndicator
              size="small"
              color={Colors.primary}
            />
          ) : (
            <Ionicons
              name={
                hasError
                  ? "alert-circle-outline"
                  : "videocam-outline"
              }
              size={30}
              color={Colors.textSecondary}
            />
          )}
        </View>
      )}

      <View style={styles.overlay}>
        <Ionicons
          name="heart"
          size={14}
          color="#fff"
        />

        <Text style={styles.counter}>
          {formatNumber(video.likesCount)}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    backgroundColor: "#111",
    borderWidth: 1,
    borderColor: "#000",
    overflow: "hidden",
  },

  image: {
    width: "100%",
    height: "100%",
  },

  placeholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#181818",
  },

  overlay: {
    position: "absolute",
    left: 7,
    bottom: 7,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 5,
    paddingVertical: 3,
    borderRadius: 5,
    backgroundColor: "rgba(0,0,0,0.35)",
  },

  counter: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
    marginLeft: 3,
  },
});