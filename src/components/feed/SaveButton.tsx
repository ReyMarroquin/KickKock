import React from "react";
import {
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface Props {
  saved: boolean;
  loading?: boolean;
  onPress: () => void;
}

export default function SaveButton({
  saved,
  loading = false,
  onPress,
}: Props) {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        loading && styles.loading,
      ]}
      disabled={loading}
      activeOpacity={0.7}
      onPress={onPress}
    >
      <Ionicons
        name={
          saved
            ? "bookmark"
            : "bookmark-outline"
        }
        size={34}
        color={
          saved
            ? "#ffd54a"
            : "white"
        }
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    marginBottom: 20,
  },

  loading: {
    opacity: 0.6,
  },
});