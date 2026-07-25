import {
  useEffect,
  useState,
} from "react";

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

const SCREEN_WIDTH =
  Dimensions.get("window").width;

const CARD_WIDTH =
  SCREEN_WIDTH / 3;

const CARD_HEIGHT =
  CARD_WIDTH * 1.45;

export default function ProfileVideoCard({
  video,
  onPress,
}: Props) {

  const [
    generatedThumbnail,
    setGeneratedThumbnail,
  ] = useState<VideoThumbnail | null>(
    null
  );

  const [loading, setLoading] =
    useState(
      !video.thumbnailUrl
    );

  const [hasError, setHasError] =
    useState(false);

  /*
   * Solo genera una miniatura desde el video
   * cuando se trata de una publicación antigua
   * que todavía no tiene thumbnailUrl.
   */
  useEffect(() => {
    if (video.thumbnailUrl) {
      setGeneratedThumbnail(null);
      setLoading(false);
      setHasError(false);
      return;
    }

    let mounted = true;

    async function generateFallbackThumbnail() {
      setLoading(true);
      setHasError(false);

      const temporaryPlayer =
        createVideoPlayer({
          uri: video.videoUrl,
        });

      try {
        const thumbnails =
          await temporaryPlayer
            .generateThumbnailsAsync(
              1,
              {
                maxWidth: 360,
                maxHeight: 640,
              }
            );

        if (!mounted) {
          return;
        }

        const firstThumbnail =
          thumbnails[0] ?? null;

        setGeneratedThumbnail(
          firstThumbnail
        );

        setHasError(
          !firstThumbnail
        );
      } catch (error) {
        console.error(
          "Error generando miniatura de respaldo:",
          video.id,
          error
        );

        if (mounted) {
          setHasError(true);
        }
      } finally {
        temporaryPlayer.release();

        if (mounted) {
          setLoading(false);
        }
      }
    }

    void generateFallbackThumbnail();

    return () => {
      mounted = false;
    };
  }, [
    video.id,
    video.videoUrl,
    video.thumbnailUrl,
  ]);

  const thumbnailSource =
    video.thumbnailUrl
      ? {
          uri: video.thumbnailUrl,
        }
      : generatedThumbnail;

  return (
    <TouchableOpacity
      style={styles.container}
      activeOpacity={0.85}
      disabled={loading}
      onPress={onPress}
    >
      {thumbnailSource ? (
        <Image
          source={thumbnailSource}
          style={styles.image}
          contentFit="cover"
          transition={150}
          cachePolicy="memory-disk"
          onLoadStart={() => {
            if (video.thumbnailUrl) {
              setLoading(true);
            }
          }}
          onLoad={() => {
            setLoading(false);
            setHasError(false);
          }}
          onError={(error) => {
            console.error(
              "Error cargando miniatura:",
              video.id,
              error
            );

            setLoading(false);
            setHasError(true);
          }}
        />
      ) : (
        <View style={styles.placeholder}>
          {loading ? (
            <ActivityIndicator
              size="small"
              color={Colors.secondary}
            />
          ) : (
            <Ionicons
              name={
                hasError
                  ? "alert-circle-outline"
                  : "videocam-outline"
              }
              size={30}
              color={
                Colors.textSecondary
              }
            />
          )}
        </View>
      )}

      {loading && thumbnailSource && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator
            size="small"
            color={Colors.secondary}
          />
        </View>
      )}

      <View style={styles.overlay}>
        <Ionicons
          name="heart"
          size={14}
          color={Colors.like}
        />

        <Text style={styles.counter}>
          {formatNumber(
            video.likesCount
          )}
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

  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor:
      "rgba(0,0,0,0.22)",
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
    backgroundColor:
      "rgba(0,0,0,0.45)",
  },

  counter: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
    marginLeft: 3,
  },
});