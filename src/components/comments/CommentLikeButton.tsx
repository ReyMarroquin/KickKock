import {
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import useCommentLike from "../../hooks/useCommentLike";
import formatNumber from "../../utils/formatNumber";
import { Colors } from "../../theme";

interface Props {
  videoId: string;
  commentId: string;
  initialLikesCount: number;
}

export default function CommentLikeButton({
  videoId,
  commentId,
  initialLikesCount,
}: Props) {
  const {
    liked,
    likesCount,
    loading,
    toggleLike,
  } = useCommentLike({
    videoId,
    commentId,
    initialLikesCount,
  });

  return (
    <TouchableOpacity
      style={[
        styles.button,
        loading && styles.loading,
      ]}
      disabled={loading}
      activeOpacity={0.7}
      onPress={() => {
        void toggleLike();
      }}
    >
      <Ionicons
        name={
          liked
            ? "heart"
            : "heart-outline"
        }
        size={20}
        color={
          liked
            ? "#ff0050"
            : Colors.textSecondary
        }
      />

      {likesCount > 0 && (
        <Text
          style={[
            styles.counter,
            liked && styles.likedCounter,
          ]}
        >
          {formatNumber(likesCount)}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 42,
    minHeight: 45,
    alignItems: "center",
    paddingTop: 4,
  },

  loading: {
    opacity: 0.6,
  },

  counter: {
    color: Colors.textSecondary,
    fontSize: 11,
    marginTop: 3,
  },

  likedCounter: {
    color: "#ff0050",
  },
});