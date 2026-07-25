import React from "react";
import {
  StyleSheet,
  View,
} from "react-native";

import Avatar from "./Avatar";
import LikeButton from "./LikeButton";
import CommentButton from "./CommentButton";
import SaveButton from "./SaveButton";
import ShareButton from "./ShareButton";

interface Props {
  ownerId: string;
  avatar: any;

  liked: boolean;
  comments: number;
  shares: number;
  likesCount: number;
  likeLoading: boolean;

  onLike: () => void;
  onComments: () => void;
  onProfile: () => void;
  onShare: () => void;

  saved: boolean;
  saveLoading: boolean;
  onSave: () => void;
}

export default function VideoActions({
  ownerId,
  avatar,

  liked,
  comments,
  shares,
  likesCount,
  likeLoading,

  onLike,
  onComments,
  onProfile,
  onShare,

  saved,
  saveLoading,
  onSave,
}: Props) {
  return (
    <View style={styles.container}>
      <Avatar
        avatar={avatar}
        userId={ownerId}
        onPress={onProfile}
      />

      <LikeButton
        liked={liked}
        likesCount={likesCount}
        loading={likeLoading}
        onLike={onLike}
      />

      <CommentButton
        comments={comments}
        onPress={onComments}
      />

      <SaveButton
        saved={saved}
        loading={saveLoading}
        onPress={onSave}
      />

      <ShareButton
        shares={shares}
        onPress={onShare}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    right: 10,
    bottom: 90,
    alignItems: "center",
  },
});