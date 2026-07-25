import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import PagerView from "react-native-pager-view";
import {
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  useIsFocused,
  useNavigation,
} from "@react-navigation/native";

import VideoItem from "../../components/feed/video-item";

import { useAuth } from "../../context/AuthContext";
import useVideos from "../../hooks/useVideos";
import useFollowingVideos from "../../hooks/useFollowingVideos";

import { FirebaseVideo } from "../../types/firebaseVideo";
import { Video } from "../../types/video";

import {
  Colors,
  Spacing,
} from "../../theme";

type FeedTab = "forYou" | "following";

function convertFirebaseVideos(
  firebaseVideos: FirebaseVideo[]
): Video[] {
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
}

export default function HomeScreen() {
  const isScreenFocused = useIsFocused();
  const navigation = useNavigation();

  const [commentsOpen, setCommentsOpen] =
  useState(false);
  const { firebaseUser } = useAuth();

  const [selectedTab, setSelectedTab] =
    useState<FeedTab>("forYou");

  const [currentPage, setCurrentPage] =
    useState(0);

  const isFollowingTab =
    selectedTab === "following";

  const {
    videos: allFirebaseVideos,
    loading: allVideosLoading,
    error: allVideosError,
  } = useVideos();

  const {
    videos: followingFirebaseVideos,
    loading: followingLoading,
    error: followingError,
  } = useFollowingVideos(
    firebaseUser?.uid,
    isFollowingTab
  );

  const selectedFirebaseVideos =
    isFollowingTab
      ? followingFirebaseVideos
      : allFirebaseVideos;

  const loading = isFollowingTab
    ? followingLoading
    : allVideosLoading;

  const error = isFollowingTab
    ? followingError
    : allVideosError;

  const feedVideos = useMemo(
    () =>
      convertFirebaseVideos(
        selectedFirebaseVideos
      ),
    [selectedFirebaseVideos]
  );

  useEffect(() => {
    setCurrentPage(0);
  }, [selectedTab]);

  useEffect(() => {
  /*
   * HomeScreen pertenece al navegador de tabs.
   * Su padre es el Stack principal, donde están
   * MainTabs y Comments.
   */
  const rootNavigation =
    navigation.getParent();

  function updateCurrentRoute() {
    const rootState =
      rootNavigation?.getState();

    if (!rootState) {
      setCommentsOpen(false);
      return;
    }

    const currentRoute =
      rootState.routes[
        rootState.index
      ];

    setCommentsOpen(
      currentRoute?.name === "Comments"
    );
  }

  updateCurrentRoute();

  const unsubscribe =
    rootNavigation?.addListener(
      "state",
      updateCurrentRoute
    );

  return () => {
    unsubscribe?.();
  };
}, [navigation]);

  function selectTab(tab: FeedTab) {
    if (tab === selectedTab) {
      return;
    }

    setSelectedTab(tab);
  }

  function renderFeedContent() {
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
          <Text style={styles.error}>
            No se pudieron cargar los videos.
          </Text>

          <Text style={styles.errorDetail}>
            {error}
          </Text>
        </View>
      );
    }

    if (feedVideos.length === 0) {
      return (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyTitle}>
            {isFollowingTab
              ? "No hay videos de cuentas que sigues"
              : "Todavía no hay videos publicados"}
          </Text>

          <Text style={styles.message}>
            {isFollowingTab
              ? "Busca usuarios, síguelos y sus videos aparecerán aquí."
              : "Publica el primer video de KickKock."}
          </Text>
        </View>
      );
    }

    return (
      <PagerView
        key={`${selectedTab}-${feedVideos.length}`}
        style={styles.pager}
        orientation="vertical"
        initialPage={0}
        offscreenPageLimit={1}
        onPageSelected={(event) => {
          setCurrentPage(
            event.nativeEvent.position
          );
        }}
      >
        {feedVideos.map((video, index) => {
          const distanceFromCurrent =
            Math.abs(
              currentPage - index
            );

          /*
           * Dejamos solamente el actual montado
           * para controlar el consumo de RAM.
           */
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
                (
                  isScreenFocused ||
                  commentsOpen
                ) &&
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
    );
  }

  return (
    <View style={styles.container}>
      {renderFeedContent()}
      

      <View style={styles.feedTabs}>
        
        
        <TouchableOpacity
          style={styles.tabButton}
          activeOpacity={0.75}
          onPress={() =>
            selectTab("following")
          }
        >
          <Text
            style={[
              styles.tabText,
              isFollowingTab &&
                styles.activeTabText,
            ]}
          >
            Siguiendo
          </Text>

          {isFollowingTab && (
            <View
              style={styles.activeIndicator}
            />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabButton}
          activeOpacity={0.75}
          onPress={() =>
            selectTab("forYou")
          }
        >
          <Text
            style={[
              styles.tabText,
              !isFollowingTab &&
                styles.activeTabText,
            ]}
          >
            Para ti
          </Text>

          {!isFollowingTab && (
            <View
              style={styles.activeIndicator}
            />
          )}
        </TouchableOpacity>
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

  feedTabs: {
    position: "absolute",
    top: 48,
    left: 0,
    right: 0,
    zIndex: 50,
    elevation: 50,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    pointerEvents: "box-none",
  },

  tabButton: {
    minWidth: 92,
    height: 42,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 3,
  },

  tabText: {
    color: "rgba(255,255,255,0.65)",
    fontSize: 16,
    fontWeight: "600",
    textShadowColor:
      "rgba(0,0,0,0.85)",
    textShadowRadius: 4,
  },

  activeTabText: {
    color: "#fff",
    fontWeight: "800",
  },

  activeIndicator: {
    position: "absolute",
    bottom: 2,
    width: 28,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#fff",
  },

  centerContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xl,
  },

  emptyTitle: {
    color: Colors.text,
    fontSize: 19,
    fontWeight: "700",
    textAlign: "center",
  },

  message: {
    color: Colors.textSecondary,
    marginTop: Spacing.md,
    textAlign: "center",
  },

  error: {
    color: Colors.error,
    fontSize: 17,
    fontWeight: "700",
    textAlign: "center",
  },

  errorDetail: {
    color: Colors.textSecondary,
    fontSize: 12,
    textAlign: "center",
    marginTop: Spacing.sm,
  },
});