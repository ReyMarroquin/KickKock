import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import {
  VideoView,
  useVideoPlayer,
} from "expo-video";

import { useAuth } from "../../context/AuthContext";
import { uploadVideo } from "../../services/firebase/videos";

import {
  Colors,
  Radius,
  Spacing,
} from "../../theme";

interface VideoPreviewProps {
  uri: string;
}

function VideoPreview({
  uri,
}: VideoPreviewProps) {
  const player = useVideoPlayer(
    uri,
    (videoPlayer) => {
      videoPlayer.loop = true;
      videoPlayer.muted = true;
      videoPlayer.pause();
    }
  );

  return (
  <VideoView
    player={player}
    style={styles.previewVideo}
    nativeControls
    contentFit="cover"
  />
);
}

export default function UploadScreen() {
  const { firebaseUser, profile } =
    useAuth();

  const [videoUri, setVideoUri] =
    useState<string | null>(null);

  const [
    videoMimeType,
    setVideoMimeType,
  ] = useState<string | null>(null);

  const [
    videoFileName,
    setVideoFileName,
  ] = useState<string | null>(null);

  const [description, setDescription] =
    useState("");

  const [progress, setProgress] =
    useState(0);

  const [uploading, setUploading] =
    useState(false);

  async function selectVideo() {
    const permission =
      await ImagePicker
        .requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permiso necesario",
        "Permite el acceso a tus videos para poder publicar."
      );

      return;
    }

    const result =
      await ImagePicker
        .launchImageLibraryAsync({
          mediaTypes: ["videos"],
          allowsEditing: false,
          quality: 1,
        });

    if (result.canceled) {
      return;
    }

    const selectedVideo =
      result.assets[0];

    setVideoUri(
      selectedVideo.uri
    );

    setVideoMimeType(
      selectedVideo.mimeType ??
        "video/mp4"
    );

    setVideoFileName(
      selectedVideo.fileName ??
        "Video seleccionado"
    );
  }

  function cancelSelection() {
    if (uploading) {
      return;
    }

    setVideoUri(null);
    setVideoMimeType(null);
    setVideoFileName(null);
    setDescription("");
    setProgress(0);
  }

  async function publishVideo() {
    if (!firebaseUser || !profile) {
      Alert.alert(
        "Error",
        "No se pudo obtener tu perfil."
      );

      return;
    }

    if (!videoUri) {
      Alert.alert(
        "Selecciona un video",
        "Primero elige un video para publicar."
      );

      return;
    }

    try {
      setUploading(true);
      setProgress(0);

      await uploadVideo({
        uri: videoUri,
        ownerId: firebaseUser.uid,
        username: profile.username,
        avatar: profile.avatar,
        description,
        mimeType: videoMimeType,
        fileName: videoFileName,
        onProgress: setProgress,
      });

      setVideoUri(null);
      setVideoMimeType(null);
      setVideoFileName(null);
      setDescription("");
      setProgress(0);

      Alert.alert(
        "Publicado",
        "Tu video ya está disponible en Kick Kock."
      );
    } catch (error: any) {
      console.error(
        "Error publicando video:",
        error
      );

      if (
        error.code ===
        "storage/quota-exceeded"
      ) {
        Alert.alert(
          "Storage no disponible",
          "Revisa que Firebase tenga activado el plan Blaze."
        );
      } else if (
        error.code ===
        "storage/unauthorized"
      ) {
        Alert.alert(
          "Sin permisos",
          "Firebase Storage rechazó la publicación."
        );
      } else {
        Alert.alert(
          "No se pudo publicar",
          error.message ??
            "Ocurrió un error inesperado."
        );
      }
    } finally {
      setUploading(false);
    }
  }

  const progressPercentage =
    Math.round(progress * 100);

  return (
  <KeyboardAvoidingView
    style={styles.container}
    behavior={
      Platform.OS === "ios"
        ? "padding"
        : "height"
    }
    keyboardVerticalOffset={0}
  >
    <ScrollView
      style={styles.container}
      contentContainerStyle={
        styles.content
      }
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>
        Publicar video
      </Text>

      <TouchableOpacity
        style={styles.videoSelector}
        disabled={uploading}
        activeOpacity={0.75}
        onPress={selectVideo}
      >
        <Ionicons
          name={
            videoUri
              ? "swap-horizontal"
              : "cloud-upload-outline"
          }
          size={46}
          color={
            videoUri
              ? Colors.success
              : Colors.primary
          }
        />

        <Text style={styles.selectorTitle}>
          {videoUri
            ? "Cambiar video"
            : "Seleccionar un video"}
        </Text>

        <Text
          style={
            styles.selectorDescription
          }
        >
          {videoUri
            ? "Presiona aquí para elegir otro video"
            : "Elige un video de tu galería"}
        </Text>
      </TouchableOpacity>

      <View style={styles.previewContainer}>
  {videoUri ? (
    <VideoPreview
      key={videoUri}
      uri={videoUri}
    />
  ) : (
    <TouchableOpacity
      style={styles.emptyPreview}
      activeOpacity={0.75}
      disabled={uploading}
      onPress={selectVideo}
    >
      <Ionicons
        name="videocam-outline"
        size={50}
        color={Colors.primary}
      />

      <Text style={styles.emptyPreviewTitle}>
        Vista previa del video
      </Text>

      <Text style={styles.emptyPreviewText}>
        Selecciona un video para verlo aquí
      </Text>
    </TouchableOpacity>
  )}
</View>

{videoUri && (
    <TouchableOpacity
      style={styles.cancelButton}
      activeOpacity={0.75}
      disabled={uploading}
      onPress={cancelSelection}
    >
      <Ionicons
        name="close-circle-outline"
        size={20}
        color={Colors.error}
      />

      <Text style={styles.cancelButtonText}>
        Cancelar selección
      </Text>
    </TouchableOpacity>
)}

      <TextInput
  style={styles.descriptionInput}
  placeholder="Escribe una descripción..."
  placeholderTextColor={
    Colors.textSecondary
  }
  multiline
  maxLength={220}
  editable={!uploading}
  value={description}
  onChangeText={setDescription}
  returnKeyType="done"
  blurOnSubmit
/>

      <Text
        style={styles.characterCounter}
      >
        {description.length}/220
      </Text>

      {uploading && (
        <View
          style={styles.progressSection}
        >
          <ActivityIndicator
            color={Colors.primary}
          />

          <Text
            style={styles.progressText}
          >
            Subiendo video...{" "}
            {progressPercentage}%
          </Text>

          <View
            style={styles.progressTrack}
          >
            <View
              style={[
                styles.progressFill,
                {
                  width:
                    `${progressPercentage}%`,
                },
              ]}
            />
          </View>
        </View>
      )}

      <TouchableOpacity
  style={[
    styles.publishButton,
    videoUri
      ? styles.publishButtonWithVideo
      : styles.publishButtonWithoutVideo,
    (!videoUri || uploading) &&
      styles.disabledButton,
  ]}
  disabled={!videoUri || uploading}
  activeOpacity={0.75}
  onPress={publishVideo}
>
        {uploading ? (
          <View style={styles.buttonContent}>
            <ActivityIndicator
              size="small"
              color="#fff"
            />

            <Text
              style={
                styles.publishButtonText
              }
            >
              Publicando...
            </Text>
          </View>
        ) : (
          <Text
            style={
              styles.publishButtonText
            }
          >
            Publicar
          </Text>
        )}
      </TouchableOpacity>
        </ScrollView>
  </KeyboardAvoidingView>
);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:
      Colors.background,
  },

  content: {
    flexGrow: 1,
    padding: Spacing.lg,
    paddingTop: 55,
    paddingBottom: 10,
  },

  title: {
    color: Colors.text,
    fontSize: 25,
    fontWeight: "700",
    marginBottom: Spacing.lg,
  },

  videoSelector: {
    minHeight: 145,
    backgroundColor:
      Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.lg,
  },

  selectorTitle: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: "700",
    marginTop: Spacing.sm,
  },

  selectorDescription: {
    color:
      Colors.textSecondary,
    fontSize: 13,
    textAlign: "center",
    marginTop: Spacing.xs,
  },

  previewContainer: {
    height: 240,
    marginTop: Spacing.lg,
    borderRadius: Radius.lg,
    overflow: "hidden",
    backgroundColor: "#000",
    borderWidth: 1,
    borderColor: Colors.border,
  },

  previewVideo: {
    width: "100%",
    height: "100%",
  },

  fileInfo: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor:
      Colors.surface,
  },

  fileName: {
    flex: 1,
    color: Colors.text,
    fontSize: 13,
    marginHorizontal: Spacing.sm,
  },

  descriptionInput: {
    minHeight: 120,
    backgroundColor:
      Colors.surface,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginTop: Spacing.lg,
    paddingLeft:10,
    textAlignVertical: "top",
    fontSize: 15,
  },

  characterCounter: {
    color:
      Colors.textSecondary,
    textAlign: "right",
    marginTop: Spacing.xs,
    fontSize: 12,
  },

  progressSection: {
    marginTop: Spacing.lg,
  },

  progressText: {
    color: Colors.text,
    textAlign: "center",
    marginTop: Spacing.sm,
  },

  progressTrack: {
    height: 7,
    backgroundColor:
      Colors.border,
    borderRadius: Radius.full,
    overflow: "hidden",
    marginTop: Spacing.md,
  },

  progressFill: {
    height: "100%",
    backgroundColor:
      Colors.primary,
  },

publishButton: {
  backgroundColor: Colors.primary,
  borderRadius: Radius.md,
  paddingVertical: 15,
  marginBottom: 20,
},

publishButtonWithoutVideo: {
  marginTop: 80,
},

publishButtonWithVideo: {
  marginTop: 28,
},

  disabledButton: {
    opacity: 0.45,
  },

  publishButtonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "700",
    fontSize: 16,
  },

  buttonContent: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
  },

  emptyPreview: {
  flex: 1,
  justifyContent: "center",
  alignItems: "center",
  padding: Spacing.lg,
},

emptyPreviewTitle: {
  color: Colors.text,
  fontSize: 17,
  fontWeight: "700",
  marginTop: Spacing.md,
},

emptyPreviewText: {
  color: Colors.textSecondary,
  fontSize: 13,
  textAlign: "center",
  marginTop: Spacing.xs,
},

cancelButton: {
  minHeight: 44,
  flexDirection: "row",
  justifyContent: "center",
  alignItems: "center",
  marginTop: Spacing.sm,
  borderRadius: Radius.md,
  borderWidth: 1,
  borderColor: Colors.error,
},

cancelButtonText: {
  color: Colors.error,
  fontSize: 14,
  fontWeight: "700",
  marginLeft: 7,
},
});