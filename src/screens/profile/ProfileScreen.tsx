import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  useNavigation,
} from "@react-navigation/native";
import {
  NativeStackNavigationProp,
} from "@react-navigation/native-stack";

import { RootStackParamList } from "../../../App";

import { useAuth } from "../../context/AuthContext";

import useUserVideos from "../../hooks/useUserVideos";
import useLikedVideos from "../../hooks/useLikedVideos";
import useSavedVideos from "../../hooks/useSavedVideos";
import useFollow from "../../hooks/useFollow";

import ProfileVideoGrid from "../../components/profile/ProfileVideoGrid";

import { logout } from "../../services/firebase/auth";
import formatNumber from "../../utils/formatNumber";

import {
  Colors,
  Radius,
  Spacing,
} from "../../theme";

const avatarImages = {
  avatar1: require(
    "../../../assets/images/avatar1.png"
  ),
  avatar2: require(
    "../../../assets/images/avatar2.png"
  ),
  avatar3: require(
    "../../../assets/images/avatar3.png"
  ),
  avatar4: require(
    "../../../assets/images/avatar4.png"
  ),
  avatar5: require(
    "../../../assets/images/avatar5.png"
  ),
};

type ProfileNavigationProp =
  NativeStackNavigationProp<
    RootStackParamList,
    "MainTabs"
  >;

type ProfileTab =
  | "videos"
  | "liked"
  | "saved";

export default function ProfileScreen() {
  const navigation =
    useNavigation<ProfileNavigationProp>();

  const [selectedTab, setSelectedTab] =
    useState<ProfileTab>("videos");

  const {
    firebaseUser,
    profile,
    loading: profileLoading,
  } = useAuth();

  const {
    videos,
    loading: videosLoading,
    error: videosError,
  } = useUserVideos(firebaseUser?.uid);

  const {
    videos: likedVideos,
    loading: likedVideosLoading,
    error: likedVideosError,
  } = useLikedVideos(firebaseUser?.uid);

  const {
    videos: savedVideos,
    loading: savedVideosLoading,
    error: savedVideosError,
  } = useSavedVideos(firebaseUser?.uid);

  const {
    followersCount,
    followingCount,
  } = useFollow(
    firebaseUser?.uid ?? ""
  );

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      console.error(
        "Error cerrando sesión:",
        error
      );
    }
  }

  if (profileLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator
          size="large"
          color={Colors.primary}
        />

        <Text style={styles.loadingText}>
          Cargando perfil...
        </Text>
      </View>
    );
  }

  if (!firebaseUser || !profile) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>
          No se encontró el perfil.
        </Text>
      </View>
    );
  }

  const currentUserId =
    firebaseUser.uid;

  const avatarSource =
    avatarImages[
      profile.avatar as keyof typeof avatarImages
    ] ?? avatarImages.avatar1;

  const receivedLikes = videos.reduce(
    (total, video) =>
      total + video.likesCount,
    0
  );

  function openVideo(
    videoId: string,
    ownerId: string
  ) {
    navigation.navigate(
      "ProfileVideos",
      {
        userId: ownerId,
        initialVideoId: videoId,
      }
    );
  }

  function renderLoading(
    message: string
  ) {
    return (
      <View style={styles.videosStatus}>
        <ActivityIndicator
          color={Colors.primary}
        />

        <Text style={styles.loadingText}>
          {message}
        </Text>
      </View>
    );
  }

  function renderError(
    message: string
  ) {
    return (
      <View style={styles.videosStatus}>
        <Ionicons
          name="alert-circle-outline"
          size={48}
          color={Colors.error}
        />

        <Text style={styles.errorText}>
          {message}
        </Text>
      </View>
    );
  }

  function renderEmptyState({
    icon,
    title,
    description,
  }: {
    icon:
      | "grid-outline"
      | "heart-outline"
      | "bookmark-outline";
    title: string;
    description: string;
  }) {
    return (
      <View style={styles.emptySection}>
        <Ionicons
          name={icon}
          size={54}
          color={Colors.textSecondary}
        />

        <Text style={styles.emptyTitle}>
          {title}
        </Text>

        <Text
          style={styles.emptyDescription}
        >
          {description}
        </Text>
      </View>
    );
  }

  function renderOwnVideos() {
    if (videosLoading) {
      return renderLoading(
        "Cargando tus videos..."
      );
    }

    if (videosError) {
      return renderError(
        "No se pudieron cargar tus videos."
      );
    }

    if (videos.length === 0) {
      return renderEmptyState({
        icon: "grid-outline",
        title: "Todavía no tienes videos",
        description:
          "Los videos que publiques aparecerán aquí.",
      });
    }

    return (
      <ProfileVideoGrid
        videos={videos}
        onVideoPress={(video) => {
          openVideo(
            video.id,
            currentUserId
          );
        }}
      />
    );
  }

  function renderLikedVideos() {
    if (likedVideosLoading) {
      return renderLoading(
        "Cargando videos que te gustan..."
      );
    }

    if (likedVideosError) {
      return renderError(
        "No se pudieron cargar tus Me gusta."
      );
    }

    if (likedVideos.length === 0) {
      return renderEmptyState({
        icon: "heart-outline",
        title:
          "Todavía no tienes Me gusta",
        description:
          "Los videos a los que des like aparecerán aquí.",
      });
    }

    return (
      <ProfileVideoGrid
        videos={likedVideos}
        onVideoPress={(video) => {
          openVideo(
            video.id,
            video.ownerId
          );
        }}
      />
    );
  }

  function renderSavedVideos() {
    if (savedVideosLoading) {
      return renderLoading(
        "Cargando videos guardados..."
      );
    }

    if (savedVideosError) {
      return renderError(
        "No se pudieron cargar tus videos guardados."
      );
    }

    if (savedVideos.length === 0) {
      return renderEmptyState({
        icon: "bookmark-outline",
        title:
          "No tienes videos guardados",
        description:
          "Los videos que guardes aparecerán aquí.",
      });
    }

    return (
      <ProfileVideoGrid
        videos={savedVideos}
        onVideoPress={(video) => {
          openVideo(
            video.id,
            video.ownerId
          );
        }}
      />
    );
  }

  function renderSelectedSection() {
    if (selectedTab === "videos") {
      return renderOwnVideos();
    }

    if (selectedTab === "liked") {
      return renderLikedVideos();
    }

    return renderSavedVideos();
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={
        styles.content
      }
      showsVerticalScrollIndicator={
        false
      }
    >
      <Text style={styles.usernameHeader}>
        @{profile.username}
      </Text>

      <Image
        source={avatarSource}
        style={styles.avatar}
      />

      <Text style={styles.name}>
        {profile.username}
      </Text>

      <Text style={styles.bio}>
        {profile.bio ||
          "Sin biografía todavía."}
      </Text>

      <View style={styles.statsContainer}>
        <View style={styles.stat}>
          <Text style={styles.statNumber}>
            {formatNumber(
              followingCount
            )}
          </Text>

          <Text style={styles.statLabel}>
            Siguiendo
          </Text>
        </View>

        <View style={styles.stat}>
          <Text style={styles.statNumber}>
            {formatNumber(
              followersCount
            )}
          </Text>

          <Text style={styles.statLabel}>
            Seguidores
          </Text>
        </View>

        <View style={styles.stat}>
          <Text style={styles.statNumber}>
            {formatNumber(
              receivedLikes
            )}
          </Text>

          <Text style={styles.statLabel}>
            Likes
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.editButton}
        activeOpacity={0.75}
        onPress={() => {
          navigation.navigate(
            "EditProfile"
          );
        }}
      >
        <Text
          style={styles.editButtonText}
        >
          Editar perfil
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.logoutButton}
        activeOpacity={0.75}
        onPress={handleLogout}
      >
        <Text
          style={styles.logoutButtonText}
        >
          Cerrar sesión
        </Text>
      </TouchableOpacity>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[
            styles.tab,
            selectedTab === "videos" &&
              styles.activeTab,
          ]}
          activeOpacity={0.75}
          onPress={() =>
            setSelectedTab("videos")
          }
        >
          <Ionicons
            name="grid-outline"
            size={22}
            color={
              selectedTab === "videos"
                ? Colors.text
                : Colors.textSecondary
            }
          />

          <Text
            style={[
              styles.tabText,
              selectedTab === "videos" &&
                styles.activeTabText,
            ]}
          >
            Videos
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tab,
            selectedTab === "liked" &&
              styles.activeTab,
          ]}
          activeOpacity={0.75}
          onPress={() =>
            setSelectedTab("liked")
          }
        >
          <Ionicons
            name={
              selectedTab === "liked"
                ? "heart"
                : "heart-outline"
            }
            size={22}
            color={
              selectedTab === "liked"
                ? Colors.text
                : Colors.textSecondary
            }
          />

          <Text
            style={[
              styles.tabText,
              selectedTab === "liked" &&
                styles.activeTabText,
            ]}
          >
            Me gusta
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tab,
            selectedTab === "saved" &&
              styles.activeTab,
          ]}
          activeOpacity={0.75}
          onPress={() =>
            setSelectedTab("saved")
          }
        >
          <Ionicons
            name={
              selectedTab === "saved"
                ? "bookmark"
                : "bookmark-outline"
            }
            size={22}
            color={
              selectedTab === "saved"
                ? Colors.text
                : Colors.textSecondary
            }
          />

          <Text
            style={[
              styles.tabText,
              selectedTab === "saved" &&
                styles.activeTabText,
            ]}
          >
            Guardados
          </Text>
        </TouchableOpacity>
      </View>

      {renderSelectedSection()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:
      Colors.background,
  },

  content: {
    paddingTop: 55,
    paddingBottom: 30,
  },

  centerContainer: {
    flex: 1,
    backgroundColor:
      Colors.background,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.lg,
  },

  usernameHeader: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    paddingHorizontal: Spacing.lg,
  },

  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    borderColor: Colors.text,
    alignSelf: "center",
    marginTop: Spacing.lg,
  },

  name: {
    color: Colors.text,
    fontSize: 21,
    fontWeight: "700",
    textAlign: "center",
    marginTop: Spacing.md,
  },

  bio: {
    color: Colors.text,
    fontSize: 15,
    textAlign: "center",
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.xl,
  },

  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    marginTop: Spacing.lg,
  },

  stat: {
    alignItems: "center",
    minWidth: 85,
  },

  statNumber: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: "700",
  },

  statLabel: {
    color:
      Colors.textSecondary,
    fontSize: 13,
    marginTop: 3,
  },

  editButton: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    paddingVertical: 12,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor:
      Colors.surface,
  },

  editButtonText: {
    color: Colors.text,
    textAlign: "center",
    fontWeight: "700",
  },

  logoutButton: {
    paddingVertical: 12,
    marginHorizontal: Spacing.lg,
  },

  logoutButtonText: {
    backgroundColor: Colors.primary,
    padding:13,
    borderRadius: Radius.sm,
    color: Colors.text,
    textAlign: "center",
    fontWeight: "700",
  },

  tabs: {
    height: 56,
    flexDirection: "row",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    marginTop: Spacing.md,
  },

  tab: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },

  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor:
      Colors.text,
  },

  tabText: {
    color:
      Colors.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },

  activeTabText: {
    color: Colors.text,
    fontWeight: "700",
  },

  videosStatus: {
    minHeight: 230,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.lg,
  },

  emptySection: {
    minHeight: 230,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.lg,
  },

  emptyTitle: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    marginTop: Spacing.md,
  },

  emptyDescription: {
    color:
      Colors.textSecondary,
    textAlign: "center",
    marginTop: Spacing.sm,
  },

  loadingText: {
    color:
      Colors.textSecondary,
    marginTop: Spacing.sm,
    textAlign: "center",
  },

  errorText: {
    color: Colors.error,
    textAlign: "center",
    marginTop: Spacing.sm,
  },
});