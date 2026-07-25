import React from "react";
import formatNumber from "../../utils/formatNumber";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface Props {
  comments: number;
  onPress?: () => void;
}

export default function CommentButton({
  comments,
  onPress,
}: Props) {
  return (
    <TouchableOpacity
      style={styles.button}
      onPress={onPress}
    >
      <Ionicons
        name="chatbubble"
        size={34}
        color="white"
      />

      <Text style={styles.text}>
        {formatNumber(comments)}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    marginBottom: 20,
  },

  text: {
    color: "#fff",
    marginTop: 5,
    fontSize: 12,
    fontWeight: "600",
  },
});