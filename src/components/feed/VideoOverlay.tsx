import { useRef } from "react";
import {
  Alert,
  Share,
  StyleSheet,
  View,
} from "react-native";

import VideoActions from "./VideoActions";
import VideoInfo from "./VideoInfo";

import { Video } from "../../types/video";
import { incrementVideoShares } from "../../services/firebase/shares";

interface Props {
  video: Video;

  liked: boolean;
  likesCount: number;
  likeLoading: boolean;

  onLike: () => void;
  onComments: () => void;
  onProfile: () => void;

  saved: boolean;
  saveLoading: boolean;
  onSave: () => void;
}

export default function VideoOverlay({
  video,

  liked,
  likesCount,
  likeLoading,

  saved,
  saveLoading,

  onLike,
  onComments,
  onProfile,
  onSave,
}: Props) {
  const sharingRef = useRef(false);

  async function handleShare() {
    if (sharingRef.current) {
      return;
    }

    sharingRef.current = true;

    try {
      const message = [
        "🎥 Mira este video en KickKock",
        `Publicado por @${video.username}`,
        video.description
          ? `“${video.description}”`
          : null,
      ]
        .filter(Boolean)
        .join("\n\n");

      const result = await Share.share(
        {
          title: "Compartir video",
          message,
        },
        {
          dialogTitle:
            "Compartir video de KickKock",
        }
      );

      if (
        result.action ===
        Share.sharedAction
      ) {
        await incrementVideoShares(
          video.id
        );
      }
    } catch (error) {
      console.error(
        "Error compartiendo video:",
        error
      );

      Alert.alert(
        "No se pudo compartir",
        "Ocurrió un error al abrir las opciones para compartir."
      );
    } finally {
      sharingRef.current = false;
    }
  }

  return (
    <View
      style={styles.container}
      pointerEvents="box-none"
    >
      <VideoInfo
        username={video.username}
        description={
          video.description
        }
      />

      <VideoActions
        ownerId={video.ownerId}
        avatar={video.avatar}
        liked={liked}
        likesCount={likesCount}
        comments={video.comments}
        shares={video.shares}
        likeLoading={likeLoading}
        saved={saved}
        saveLoading={saveLoading}
        onLike={onLike}
        onComments={onComments}
        onProfile={onProfile}
        onSave={onSave}
        onShare={() => {
          void handleShare();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "flex-end",
  },
});