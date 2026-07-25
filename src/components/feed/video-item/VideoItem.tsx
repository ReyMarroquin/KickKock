import { useRef } from "react";
import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import {
  useNavigation,
} from "@react-navigation/native";
import {
  NativeStackNavigationProp,
} from "@react-navigation/native-stack";

import { RootStackParamList } from "../../../../App";
import { Video } from "../../../types/video";

import VideoOverlay from "../VideoOverlay";
import HeartsLayer from "./HeartsLayer";
import VideoPlayer, {
  VideoPlayerHandle,
} from "./VideoPlayer";
import useSavedVideo from "../../../hooks/useSavedVideo";
import useHeartBurst from "./useHeartBurst";
import useVideoLike from "./useVideoLike";
import useVideoTap from "./useVideoTap";

interface Props {
  video: Video;
  isActive: boolean;
}

type VideoNavigationProp =
  NativeStackNavigationProp<
    RootStackParamList,
    "MainTabs"
  >;

export default function VideoItem({
  video,
  isActive,
}: Props) {

  const {
  saved,
  loading: saveLoading,
  toggleSaved,
} = useSavedVideo(video.id);



  function openProfile() {
  navigation.navigate("PublicProfile", {
    userId: video.ownerId,
  });
  }
  const navigation =
    useNavigation<VideoNavigationProp>();

  const playerRef =
    useRef<VideoPlayerHandle>(null);

  const {
    liked,
    likesCount,
    likeLoading,
    toggleLike,
    ensureLike,
  } = useVideoLike({
    videoId: video.id,
    initialLiked: video.isLiked,
    initialLikesCount: video.likes,
  });

  const {
    hearts,
    createHeart,
    removeHeart,
  } = useHeartBurst();

  const { handleTap } = useVideoTap({
    onSingleTap: () => {
      playerRef.current?.togglePlay();
    },

    onDoubleTap: (x, y) => {
      ensureLike();
      createHeart(x, y);
    },
  });

  function openComments() {
    navigation.navigate("Comments", {
      videoId: video.id,
    });
  }

  return (
    <View style={styles.container}>
      <VideoPlayer
        ref={playerRef}
        source={video.video}
        isActive={isActive}
      />

      <Pressable
        style={styles.touchArea}
        onPress={handleTap}
        pointerEvents="box-only"
      />

      <HeartsLayer
        hearts={hearts}
        onHeartFinish={removeHeart}
      />

      <View
        style={styles.actionsLayer}
        pointerEvents="box-none"
      >
        <VideoOverlay
          video={video}
          liked={liked}
          likesCount={likesCount}
          likeLoading={likeLoading}
          saved={saved}
          saveLoading={saveLoading}
          onLike={toggleLike}
          onComments={openComments}
          onProfile={openProfile}
          onSave={() => {
            void toggleSaved();
          }}
        />
</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    overflow: "hidden",
  },

  touchArea: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 5,
  },
  
  actionsLayer: {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: 50,
  elevation: 50,
},
});