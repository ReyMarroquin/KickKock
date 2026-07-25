import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import PagerView from "react-native-pager-view";
import { Ionicons } from "@expo/vector-icons";

import {
  NativeStackNavigationProp,
} from "@react-navigation/native-stack";
import {
  RouteProp,
  useIsFocused,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { RootStackParamList } from "../../../App";
import VideoItem from "../../components/feed/video-item";
import useUserVideos from "../../hooks/useUserVideos";
import { Video } from "../../types/video";
import {
  Colors,
  Spacing,
} from "../../theme";

type ProfileVideosRouteProp = RouteProp<
  RootStackParamList,
  "ProfileVideos"
>;

type ProfileVideosNavigationProp =
  NativeStackNavigationProp<
    RootStackParamList,
    "ProfileVideos"
  >;

export default function ProfileVideosScreen() {

  const isScreenFocused = useIsFocused();

  const route = useRoute<ProfileVideosRouteProp>();

  const navigation =
    useNavigation<ProfileVideosNavigationProp>();

  const pagerRef = useRef<PagerView>(null);

  const {
    userId,
    initialVideoId,
  } = route.params;

  const {
    videos: firebaseVideos,
    loading,
    error,
  } = useUserVideos(userId);

  const [currentPage, setCurrentPage] =
    useState(0);

  const [pagerReady, setPagerReady] =
    useState(false);

  const videos: Video[] = useMemo(() => {
    return firebaseVideos.map((video) => ({
      id: video.id,
      ownerId: video.ownerId,

      username: video.username,
      avatar: video.avatar,

      description: video.description,
      music: "Sonido original",

      likes: video.likesCount,
      comments: video.commentsCount,
      shares: video.sharesCount,

      isLiked: false,
      video: video.videoUrl,
    }));
  }, [firebaseVideos]);

  const initialIndex = useMemo(() => {
    const foundIndex = videos.findIndex(
      (video) =>
        video.id === initialVideoId
    );

    return foundIndex >= 0
      ? foundIndex
      : 0;
  }, [videos, initialVideoId]);

  useEffect(() => {
    if (
      !pagerReady ||
      videos.length === 0
    ) {
      return;
    }

    setCurrentPage(initialIndex);

    requestAnimationFrame(() => {
      pagerRef.current?.setPageWithoutAnimation(
        initialIndex
      );
    });
  }, [
    initialIndex,
    pagerReady,
    videos.length,
  ]);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator
          size="large"
          color={Colors.primary}
        />

        <Text style={styles.message}>
          Cargando videos...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorTitle}>
          No se pudieron cargar los videos
        </Text>

        <Text style={styles.errorDetail}>
          {error}
        </Text>

        <TouchableOpacity
          style={styles.backErrorButton}
          onPress={() =>
            navigation.goBack()
          }
        >
          <Text style={styles.backErrorText}>
            Regresar
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (videos.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.message}>
          Este usuario no tiene videos.
        </Text>

        <TouchableOpacity
          style={styles.backErrorButton}
          onPress={() =>
            navigation.goBack()
          }
        >
          <Text style={styles.backErrorText}>
            Regresar
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <PagerView
        ref={pagerRef}
        style={styles.pager}
        orientation="vertical"
        initialPage={initialIndex}
        offscreenPageLimit={1}
        onLayout={() =>
          setPagerReady(true)
        }
        onPageSelected={(event) => {
          setCurrentPage(
            event.nativeEvent.position
          );
        }}
      >
        {videos.map((video, index) => {
          const distanceFromCurrent =
            Math.abs(
              currentPage - index
            );

          const shouldMountVideo =
            distanceFromCurrent === 0;

          return (
            <View
              key={video.id}
              style={styles.page}
              collapsable={false}
            >
              {shouldMountVideo ? (
                <VideoItem
                    video={video}
                    isActive={
                        isScreenFocused &&
                        currentPage === index
                    }
                    />
              ) : (
                <View
                  style={
                    styles.unmountedPage
                  }
                />
              )}
            </View>
          );
        })}
      </PagerView>

      <TouchableOpacity
        style={styles.backButton}
        activeOpacity={0.75}
        onPress={() =>
          navigation.goBack()
        }
      >
        <Ionicons
          name="arrow-back"
          size={27}
          color="#fff"
        />
      </TouchableOpacity>

      <View style={styles.headerTitle}>
        <Text style={styles.headerText}>
          Videos de{" "}
          {videos[currentPage]?.username ??
            "usuario"}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },

  pager: {
    flex: 1,
    backgroundColor: "#000",
  },

  page: {
    flex: 1,
    backgroundColor: "#000",
  },

  unmountedPage: {
    flex: 1,
    backgroundColor: "#000",
  },

  backButton: {
    position: "absolute",
    top: 48,
    left: 14,
    zIndex: 50,
    elevation: 50,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor:
      "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
  },

  headerTitle: {
    position: "absolute",
    top: 56,
    left: 70,
    right: 70,
    zIndex: 40,
    elevation: 40,
    alignItems: "center",
  },

  headerText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    textShadowColor:
      "rgba(0,0,0,0.8)",
    textShadowRadius: 5,
  },

  centerContainer: {
    flex: 1,
    backgroundColor:
      Colors.background,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.lg,
  },

  message: {
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: Spacing.md,
  },

  errorTitle: {
    color: Colors.error,
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },

  errorDetail: {
    color: Colors.textSecondary,
    fontSize: 12,
    textAlign: "center",
    marginTop: Spacing.sm,
  },

  backErrorButton: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },

  backErrorText: {
    color: "#fff",
    fontWeight: "700",
  },
});