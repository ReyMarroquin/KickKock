import React from "react";
import formatNumber from "../../utils/formatNumber";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface Props {
  shares: number;
  onPress?: () => void;
}

export default function ShareButton({
  shares,
  onPress,
}: Props) {
  return (
    <TouchableOpacity
      style={styles.button}
      onPress={onPress}
    >
      <Ionicons
        name="arrow-redo"
        size={34}
        color="white"
      />

      <Text style={styles.text}>
        {formatNumber(shares)}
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