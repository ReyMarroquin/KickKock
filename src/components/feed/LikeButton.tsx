import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import formatNumber from "../../utils/formatNumber";

interface Props {
  liked: boolean;
  likesCount: number;
  loading?: boolean;
  onLike: () => void;
}

export default function LikeButton({
  liked,
  likesCount,
  loading = false,
  onLike,
}: Props) {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        loading && styles.loadingButton,
      ]}
      disabled={loading}
      activeOpacity={0.7}
      onPress={onLike}
    >
      <Ionicons
        name={liked ? "heart" : "heart-outline"}
        size={38}
        color={liked ? "#ff0050" : "white"}
      />

      <Text style={styles.text}>
        {formatNumber(likesCount)}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    marginBottom: 20,
  },

  loadingButton: {
    opacity: 0.6,
  },

  text: {
    color: "white",
    marginTop: 5,
    fontSize: 12,
    fontWeight: "600",
  },
});