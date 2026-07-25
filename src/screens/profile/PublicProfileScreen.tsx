import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  RouteProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import {
  NativeStackNavigationProp,
} from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import useFollow from "../../hooks/useFollow";
import { RootStackParamList } from "../../../App";
import { AppUser } from "../../types/user";
import { getUserProfile } from "../../services/firebase/users";
import useUserVideos from "../../hooks/useUserVideos";
import ProfileVideoGrid from "../../components/profile/ProfileVideoGrid";
import formatNumber from "../../utils/formatNumber";
import { useAuth } from "../../context/AuthContext";


import {
  Colors,
  Radius,
  Spacing,
} from "../../theme";

type PublicProfileRouteProp = RouteProp<
  RootStackParamList,
  "PublicProfile"
>;

type PublicProfileNavigationProp =
  NativeStackNavigationProp<
    RootStackParamList,
    "PublicProfile"
  >;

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

export default function PublicProfileScreen() {
  
  const { firebaseUser } = useAuth();

  const route = useRoute<PublicProfileRouteProp>();

  const navigation =
    useNavigation<PublicProfileNavigationProp>();

  const { userId } = route.params;

  const [profile, setProfile] =
    useState<AppUser | null>(null);

  const [profileLoading, setProfileLoading] =
    useState(true);

  const [profileError, setProfileError] =
    useState<string | null>(null);

  const {
    videos,
    loading: videosLoading,
    error: videosError,
  } = useUserVideos(userId);

  useEffect(() => {
    let mounted = true;

    async function loadPublicProfile() {
      try {
        setProfileLoading(true);
        setProfileError(null);

        const userProfile =
          await getUserProfile(userId);

        if (!mounted) {
          return;
        }

        if (!userProfile) {
          setProfileError(
            "No se encontró este usuario."
          );

          setProfile(null);
          return;
        }

        setProfile(userProfile);
      } catch (error: any) {
        console.error(
          "Error cargando perfil público:",
          error
        );

        if (mounted) {
          setProfileError(
            error.message ??
              "No se pudo cargar el perfil."
          );
        }
      } finally {
        if (mounted) {
          setProfileLoading(false);
        }
      }
    }

    void loadPublicProfile();

    return () => {
      mounted = false;
    };
  }, [userId]);

  const {
  isOwnProfile,
  isFollowing,
  loading: followLoading,
  followersCount,
  followingCount,
  toggleFollow,
} = useFollow(userId);

  const receivedLikes = useMemo(() => {
    return videos.reduce(
      (total, video) =>
        total + video.likesCount,
      0
    );
  }, [videos]);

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

  if (profileError || !profile) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorTitle}>
          No se pudo abrir el perfil
        </Text>

        <Text style={styles.errorText}>
          {profileError}
        </Text>

        <TouchableOpacity
          style={styles.returnButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.returnButtonText}>
            Regresar
          </Text>
        </TouchableOpacity>
      </View>
    );
  }



  const avatarSource =
    avatarImages[
      profile.avatar as keyof typeof avatarImages
    ] ?? avatarImages.avatar1;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons
            name="arrow-back"
            size={27}
            color={Colors.text}
          />
        </TouchableOpacity>

        <Text
          style={styles.headerUsername}
          numberOfLines={1}
        >
          @{profile.username}
        </Text>

        <View style={styles.headerSpace} />
      </View>

      <Image
        source={avatarSource}
        style={styles.avatar}
      />

      <Text style={styles.name}>
        {profile.username}
      </Text>

      <Text style={styles.bio}>
        {profile.bio ||
          "Este usuario todavía no tiene biografía."}
      </Text>

      <View style={styles.statsContainer}>
        <View style={styles.stat}>
          <Text style={styles.statNumber}>
            {formatNumber(followingCount)}
          </Text>

          <Text style={styles.statLabel}>
            Siguiendo
          </Text>
        </View>

        <View style={styles.stat}>
          <Text style={styles.statNumber}>
            {formatNumber(followersCount)}
          </Text>

          <Text style={styles.statLabel}>
            Seguidores
          </Text>
        </View>

        <View style={styles.stat}>
          <Text style={styles.statNumber}>
            {formatNumber(receivedLikes)}
          </Text>

          <Text style={styles.statLabel}>
            Likes
          </Text>
        </View>
      </View>

      {!isOwnProfile && (
  <View style={styles.actions}>
    <TouchableOpacity
      style={[
        styles.followButton,
        isFollowing &&
          styles.followingButton,
      ]}
      disabled={followLoading}
      onPress={() => {
        void toggleFollow();
      }}
    >
      {followLoading ? (
        <ActivityIndicator
          size="small"
          color={
            isFollowing
              ? Colors.text
              : "#fff"
          }
        />
      ) : (
        <Text
          style={[
            styles.followButtonText,
            isFollowing &&
              styles.followingButtonText,
          ]}
        >
          {isFollowing
            ? "Siguiendo"
            : "Seguir"}
        </Text>
      )}
    </TouchableOpacity>

    <TouchableOpacity
      style={styles.messageButton}
    >
      <Ionicons
        name="chatbubble-ellipses-outline"
        size={21}
        color={Colors.text}
      />

      <Text style={styles.messageButtonText}>
        Mensaje
      </Text>
    </TouchableOpacity>
  </View>
)}

      <View style={styles.tabs}>
        <View style={styles.activeTab}>
          <Ionicons
            name="grid-outline"
            size={21}
            color={Colors.text}
          />
        </View>
      </View>

      {videosLoading ? (
        <View style={styles.videosStatus}>
          <ActivityIndicator
            color={Colors.primary}
          />

          <Text style={styles.loadingText}>
            Cargando videos...
          </Text>
        </View>
      ) : videosError ? (
        <View style={styles.videosStatus}>
          <Text style={styles.errorText}>
            No se pudieron cargar los videos.
          </Text>
        </View>
      ) : (
        <ProfileVideoGrid
          videos={videos}
          onVideoPress={(video) => {
            navigation.navigate(
              "ProfileVideos",
              {
                userId: profile.uid,
                initialVideoId: video.id,
              }
            );
          }}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  content: {
    paddingTop: 42,
    paddingBottom: 30,
  },

  centerContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.lg,
  },

  header: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.md,
  },

  backButton: {
    width: 42,
    height: 42,
    justifyContent: "center",
    alignItems: "flex-start",
  },

  headerSpace: {
    width: 42,
  },

  headerUsername: {
    flex: 1,
    color: Colors.text,
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },

  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: Colors.text,
    alignSelf: "center",
    marginTop: Spacing.md,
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
    lineHeight: 20,
    textAlign: "center",
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing.sm,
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
    color: Colors.textSecondary,
    fontSize: 13,
    marginTop: 3,
  },

  actions: {
    flexDirection: "row",
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
  },

  followButton: {
    flex: 1,
    height: 44,
    borderRadius: Radius.sm,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.sm,
  },

  followingButton: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  followButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },

  followingButtonText: {
    color: Colors.text,
  },

  messageButton: {
    flex: 1,
    height: 44,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  messageButtonText: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: "700",
    marginLeft: Spacing.sm,
  },

  tabs: {
    height: 50,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    marginTop: Spacing.lg,
  },

  activeTab: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: Colors.text,
  },

  videosStatus: {
    minHeight: 220,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.lg,
  },

  loadingText: {
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: Spacing.sm,
  },

  errorTitle: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
  },

  errorText: {
    color: Colors.error,
    textAlign: "center",
    marginTop: Spacing.sm,
  },

  returnButton: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.sm,
    paddingHorizontal: 25,
    paddingVertical: 12,
    marginTop: Spacing.lg,
  },

  returnButtonText: {
    color: "#fff",
    fontWeight: "700",
  },
});