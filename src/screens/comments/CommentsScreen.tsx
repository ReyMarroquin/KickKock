import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  Pressable,
  View,
} from "react-native";
import {
  RouteProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import { RootStackParamList } from "../../../App";
import { useAuth } from "../../context/AuthContext";

import {
  addVideoComment,
  deleteVideoComment,
  subscribeToVideoComments,
} from "../../services/firebase/comments";

import CommentLikeButton from "../../components/comments/CommentLikeButton";
import { VideoComment } from "../../types/comment";

import {
  Colors,
  Radius,
  Spacing,
} from "../../theme";

type CommentsRouteProp = RouteProp<
  RootStackParamList,
  "Comments"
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

export default function CommentsScreen() {
  const navigation = useNavigation();
  const route = useRoute<CommentsRouteProp>();

  const { firebaseUser, profile } = useAuth();
  const { videoId } = route.params;

  const [comments, setComments] = useState<
    VideoComment[]
  >([]);

  const [commentText, setCommentText] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [publishing, setPublishing] =
    useState(false);

  const [
    deletingCommentId,
    setDeletingCommentId,
  ] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe =
      subscribeToVideoComments(
        videoId,
        (newComments) => {
          setComments(newComments);
          setLoading(false);
        },
        (error) => {
          console.error(
            "Error cargando comentarios:",
            error
          );

          setLoading(false);

          Alert.alert(
            "Error",
            "No se pudieron cargar los comentarios."
          );
        }
      );

    return () => {
      unsubscribe();
    };
  }, [videoId]);

  async function publishComment() {
    const cleanText = commentText.trim();

    if (!firebaseUser || !profile) {
      Alert.alert(
        "Error",
        "No se pudo obtener tu perfil."
      );
      return;
    }

    if (!cleanText || publishing) {
      return;
    }

    try {
      setPublishing(true);

      await addVideoComment({
        videoId,
        userId: firebaseUser.uid,
        username: profile.username,
        avatar: profile.avatar,
        text: cleanText,
      });

      setCommentText("");
    } catch (error: any) {
      console.error(
        "Error publicando comentario:",
        error
      );

      Alert.alert(
        "No se pudo comentar",
        error.message ??
          "Ocurrió un error inesperado."
      );
    } finally {
      setPublishing(false);
    }
  }

  function requestDeleteComment(
    comment: VideoComment
  ) {
    if (!firebaseUser) {
      return;
    }

    // Solo el autor puede eliminarlo.
    if (
      comment.userId !== firebaseUser.uid
    ) {
      return;
    }

    Alert.alert(
      "Eliminar comentario",
      "¿Seguro que deseas eliminar este comentario?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => {
            void confirmDeleteComment(
              comment
            );
          },
        },
      ]
    );
  }

  async function confirmDeleteComment(
    comment: VideoComment
  ) {
    if (
      !firebaseUser ||
      deletingCommentId !== null
    ) {
      return;
    }

    try {
      setDeletingCommentId(comment.id);

      await deleteVideoComment({
        videoId,
        commentId: comment.id,
        userId: firebaseUser.uid,
      });
    } catch (error: any) {
      console.error(
        "Error eliminando comentario:",
        error
      );

      Alert.alert(
        "No se pudo eliminar",
        error.message ??
          "Ocurrió un error inesperado."
      );
    } finally {
      setDeletingCommentId(null);
    }
  }

  function getAvatarSource(
    avatar: string
  ) {
    return (
      avatarImages[
        avatar as keyof typeof avatarImages
      ] ?? avatarImages.avatar1
    );
  }

  function formatRelativeTime(
  date: Date | null
): string {
  if (!date) {
    return "Ahora";
  }

  const now = new Date();
  const difference =
    now.getTime() - date.getTime();

  const seconds = Math.floor(
    difference / 1000
  );

  if (seconds < 10) {
    return "Ahora";
  }

  if (seconds < 60) {
    return `Hace ${seconds} s`;
  }

  const minutes = Math.floor(
    seconds / 60
  );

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

  if (days < 7) {
    return `Hace ${days} d`;
  }

  const weeks = Math.floor(
    days / 7
  );

  if (days < 30) {
    return `Hace ${weeks} sem`;
  }

  return date.toLocaleDateString(
    "es-MX",
    {
      day: "numeric",
      month: "short",
    }
  );
}

  function renderComment({
    item,
  }: {
    item: VideoComment;
  }) {
    const isOwnComment =
      item.userId === firebaseUser?.uid;

    const isDeleting =
      deletingCommentId === item.id;

    return (
      <TouchableOpacity
        style={[
          styles.commentContainer,
          isDeleting &&
            styles.deletingComment,
        ]}
        activeOpacity={
          isOwnComment ? 0.65 : 1
        }
        disabled={isDeleting}
        delayLongPress={450}
        onLongPress={() => {
          requestDeleteComment(item);
        }}
      >
        <Image
          source={getAvatarSource(
            item.avatar
          )}
          style={styles.avatar}
        />

        <View style={styles.commentContent}>
          <View style={styles.usernameRow}>
            <Text style={styles.username}>
              @{item.username}
            </Text>

            {isOwnComment && (
              <Text style={styles.ownerLabel}>
                Tú
              </Text>
            )}
          </View>

          <Text style={styles.commentText}>
            {item.text}
          </Text>

          <View style={styles.commentFooter}>
            <Text style={styles.dateText}>
              {formatRelativeTime(
                item.createdAt
              )}
            </Text>

            <TouchableOpacity>
              <Text style={styles.replyText}>
                Responder
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {isDeleting ? (
          <View style={styles.commentLoading}>
            <ActivityIndicator
              size="small"
              color={Colors.primary}
            />
          </View>
        ) : (
          <CommentLikeButton
            videoId={videoId}
            commentId={item.id}
            initialLikesCount={
              item.likesCount
            }
          />
        )}
      </TouchableOpacity>
    );
  }

return (
  <KeyboardAvoidingView
    style={styles.keyboardContainer}
    behavior={
      Platform.OS === "ios"
        ? "padding"
        : undefined 
    }
  >
    <View style={styles.modalContainer}>
      <Pressable
        style={styles.videoVisibleArea}
        onPress={() => navigation.goBack()}
      />

      <View style={styles.commentsSheet}>

      <View style={styles.dragIndicator} />
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() =>
            navigation.goBack()
          }
        >
          <Ionicons
            name="close"
            size={28}
            color={Colors.text}
          />
        </TouchableOpacity>

        <Text style={styles.title}>
          {comments.length}{" "}
          {comments.length === 1
            ? "comentario"
            : "comentarios"}
        </Text>

        <View style={styles.headerSpace} />
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator
            size="large"
            color={Colors.primary}
          />

          <Text style={styles.loadingText}>
            Cargando comentarios...
          </Text>
        </View>
      ) : (
        <FlatList
          data={comments}
          keyExtractor={(item) => item.id}
          renderItem={renderComment}
          contentContainerStyle={[
            styles.commentsList,
            comments.length === 0 &&
              styles.emptyCommentsList,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons
                name="chatbubble-ellipses-outline"
                size={55}
                color={
                  Colors.textSecondary
                }
              />

              <Text style={styles.emptyTitle}>
                Todavía no hay comentarios
              </Text>

              <Text
                style={
                  styles.emptyDescription
                }
              >
                Sé la primera persona en comentar.
              </Text>
            </View>
          }
        />
      )}

      <View style={styles.inputSection}>
        <Image
          source={getAvatarSource(
            profile?.avatar ?? "avatar1"
          )}
          style={styles.inputAvatar}
        />

        <TextInput
          style={styles.input}
          placeholder="Agregar comentario..."
          placeholderTextColor={
            Colors.textSecondary
          }
          multiline
          maxLength={300}
          value={commentText}
          editable={!publishing}
          onChangeText={setCommentText}
        />

        <TouchableOpacity
          style={[
            styles.sendButton,
            (!commentText.trim() ||
              publishing) &&
              styles.disabledButton,
          ]}
          disabled={
            !commentText.trim() ||
            publishing
          }
          onPress={publishComment}
        >
          {publishing ? (
            <ActivityIndicator
              size="small"
              color={Colors.text}
            />
          ) : (
            <Ionicons
              name="send"
              size={21}
              color={Colors.text}
            />
          )}
        </TouchableOpacity>
            </View>
        </View>
    </View>
  </KeyboardAvoidingView>
);
}

const styles = StyleSheet.create({
  keyboardContainer: {
  flex: 1,
  backgroundColor: "transparent",
},
  modalContainer: {
  flex: 1,
  justifyContent: "flex-end",
  backgroundColor: "rgba(0,0,0,0.12)",
  },

  videoVisibleArea: {
    flex: 3,
  },

  commentsSheet: {
    flex: 7,
    backgroundColor: Colors.background,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    overflow: "hidden",
  },

  dragIndicator: {
  width: 42,
  height: 5,
  borderRadius: 3,
  backgroundColor: Colors.border,
  alignSelf: "center",
  marginTop: 9,
  marginBottom: 2,
  },

  header: {
    height: 55,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },

  closeButton: {
    width: 40,
    alignItems: "flex-start",
  },

  headerSpace: {
    width: 40,
  },

  title: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: "700",
  },

  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    color: Colors.textSecondary,
    marginTop: Spacing.md,
  },

  commentsList: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },

  emptyCommentsList: {
    flexGrow: 1,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.lg,
  },

  emptyTitle: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: "700",
    marginTop: Spacing.md,
  },

  emptyDescription: {
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    textAlign: "center",
  },

  commentContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: Spacing.lg,
  },

  deletingComment: {
    opacity: 0.5,
  },

  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },

  commentContent: {
    flex: 1,
    marginLeft: Spacing.sm,
  },

  usernameRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  username: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },

  ownerLabel: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: "700",
    marginLeft: 7,
  },

  commentText: {
    color: Colors.text,
    fontSize: 15,
    lineHeight: 20,
    marginTop: 3,
  },

  commentFooter: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.sm,
  },

  dateText: {
    color: Colors.primary,
    fontSize: 12,
  },

  replyText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: "700",
    marginLeft: Spacing.md,
  },

  commentLoading: {
    width: 42,
    minHeight: 45,
    justifyContent: "center",
    alignItems: "center",
  },

  inputSection: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.background,
  },

  inputAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
  },

  input: {
    flex: 1,
    maxHeight: 90,
    minHeight: 42,
    color: Colors.text,
    backgroundColor: Colors.surface,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    marginHorizontal: Spacing.sm,
  },

  sendButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },

  disabledButton: {
    opacity: 0.4,
  },
});