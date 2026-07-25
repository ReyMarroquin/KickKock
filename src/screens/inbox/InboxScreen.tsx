import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  useNavigation,
} from "@react-navigation/native";
import {
  NativeStackNavigationProp,
} from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";

import { RootStackParamList } from "../../../App";
import { useAuth } from "../../context/AuthContext";
import useNotifications from "../../hooks/useNotifications";

import { AppNotification } from "../../types/notification";

import {
  Colors,
  Spacing,
} from "../../theme";

type MessagesNavigationProp =
  NativeStackNavigationProp<
    RootStackParamList,
    "MainTabs"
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

export default function InboxScreen() {
  const navigation =
    useNavigation<MessagesNavigationProp>();

  const { firebaseUser } = useAuth();

  const {
    notifications,
    unreadCount,
    loading,
    error,
    markAsRead,
  } = useNotifications(
    firebaseUser?.uid
  );

  function getAvatarSource(
    avatar: string
  ) {
    return (
      avatarImages[
        avatar as keyof typeof avatarImages
      ] ?? avatarImages.avatar1
    );
  }

  function getNotificationMessage(
  notification: AppNotification
) {
  switch (notification.type) {
    case "like":
      return "indicó que le gusta tu video.";

    case "comment":
      return "comentó tu video.";

    case "commentLike":
      return "indicó que le gusta tu comentario.";

    case "follow":
      return "comenzó a seguirte.";

    default:
      return "";
  }
}

  function formatDate(
    date: Date | null
  ) {
    if (!date) {
      return "Ahora";
    }

    const difference =
      Date.now() - date.getTime();

    const minutes = Math.floor(
      difference / 60000
    );

    if (minutes < 1) {
      return "Ahora";
    }

    if (minutes < 60) {
      return `Hace ${minutes} min`;
    }

    const hours = Math.floor(
      minutes / 60
    );

    if (hours < 24) {
      return `Hace ${hours} h`;
    }

    const days = Math.floor(
      hours / 24
    );

    return `Hace ${days} d`;
  }

  async function openNotification(
    notification: AppNotification
  ) {
    try {
      if (!notification.read) {
        await markAsRead(
          notification.id
        );
      }

      if (
        notification.type === "follow"
      ) {
        navigation.navigate(
          "PublicProfile",
          {
            userId:
              notification.fromUserId,
          }
        );

        return;
      }

      if (notification.videoId) {
        navigation.navigate(
          "ProfileVideos",
          {
            userId:
              notification.fromUserId,
            initialVideoId:
              notification.videoId,
          }
        );
      }
    } catch (error) {
      console.error(
        "Error abriendo notificación:",
        error
      );
    }
  }

  function renderNotification({
    item,
  }: {
    item: AppNotification;
  }) {
    return (
      <TouchableOpacity
        style={[
          styles.notificationCard,
          !item.read &&
            styles.unreadCard,
        ]}
        activeOpacity={0.75}
        onPress={() => {
          void openNotification(item);
        }}
      >
        <Image
          source={getAvatarSource(
            item.fromAvatar
          )}
          style={styles.avatar}
        />

        <View style={styles.content}>
          <Text style={styles.message}>
            <Text
              style={styles.username}
            >
              @{item.fromUsername}{" "}
            </Text>

            {getNotificationMessage(
              item
            )}
          </Text>

          {item.commentText && (
            <Text
              style={styles.commentText}
              numberOfLines={2}
            >
              “{item.commentText}”
            </Text>
          )}

          <Text style={styles.date}>
            {formatDate(
              item.createdAt
            )}
          </Text>
        </View>

        <View style={styles.iconContainer}>
          <Ionicons
            name={
              item.type === "like" ||
              item.type === "commentLike"
                ? "heart"
                : item.type === "comment"
                ? "chatbubble"
                : "person-add"
            }
            size={22}
            color={
              item.type === "like"
                ? "#ff0050"
                : Colors.primary
            }
          />

          {!item.read && (
            <View
              style={styles.unreadDot}
            />
          )}
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          Actividad
        </Text>

        {unreadCount > 0 && (
          <View style={styles.badge}>
            <Text
              style={styles.badgeText}
            >
              {unreadCount}
            </Text>
          </View>
        )}
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator
            size="large"
            color={Colors.primary}
          />

          <Text style={styles.statusText}>
            Cargando actividad...
          </Text>
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={55}
            color={Colors.error}
          />

          <Text style={styles.errorText}>
            No se pudo cargar la actividad.
          </Text>

          <Text
            style={styles.statusText}
          >
            {error}
          </Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) =>
            item.id
          }
          renderItem={
            renderNotification
          }
          contentContainerStyle={[
            styles.list,
            notifications.length ===
              0 &&
              styles.emptyList,
          ]}
          showsVerticalScrollIndicator={
            false
          }
          ListEmptyComponent={
            <View
              style={
                styles.centerContainer
              }
            >
              <Ionicons
                name="notifications-outline"
                size={64}
                color={
                  Colors.textSecondary
                }
              />

              <Text
                style={styles.emptyTitle}
              >
                Sin actividad todavía
              </Text>

              <Text
                style={styles.statusText}
              >
                Aquí aparecerán tus likes,
                comentarios y nuevos
                seguidores.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:
      Colors.background,
    paddingTop: 50,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },

  title: {
    color: Colors.text,
    fontSize: 28,
    fontWeight: "800",
  },

  badge: {
    minWidth: 25,
    height: 25,
    borderRadius: 13,
    backgroundColor:
      Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: Spacing.sm,
    paddingHorizontal: 7,
  },

  badgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "800",
  },

  list: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 100,
  },

  emptyList: {
    flexGrow: 1,
  },

  notificationCard: {
    minHeight: 88,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor:
      Colors.border,
  },

  unreadCard: {
    backgroundColor:
      Colors.surface,
  },

  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },

  content: {
    flex: 1,
    marginLeft: Spacing.md,
    paddingRight: Spacing.sm,
  },

  message: {
    color: Colors.text,
    fontSize: 14,
    lineHeight: 19,
  },

  username: {
    fontWeight: "800",
  },

  commentText: {
    color:
      Colors.textSecondary,
    fontSize: 13,
    marginTop: 4,
  },

  date: {
    color:
      Colors.textSecondary,
    fontSize: 11,
    marginTop: 6,
  },

  iconContainer: {
    width: 40,
    alignItems: "center",
  },

  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor:
      Colors.primary,
    marginTop: 7,
  },

  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
  },

  emptyTitle: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: "700",
    marginTop: Spacing.md,
  },

  statusText: {
    color:
      Colors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
    marginTop: Spacing.sm,
  },

  errorText: {
    color: Colors.error,
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    marginTop: Spacing.md,
  },
});