import React from "react";
import {
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
} from "react-native";

import { Colors, Radius, Spacing } from "../../theme";

interface Props extends TextInputProps {}

export default function CustomInput(props: Props) {
  return (
    <View style={styles.container}>
      <TextInput
        {...props}
        placeholderTextColor={Colors.textSecondary}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginBottom: Spacing.md,
  },

  input: {
    backgroundColor: Colors.surface,
    color: Colors.text,

    paddingVertical: 15,
    paddingHorizontal: 16,

    borderRadius: Radius.md,

    fontSize: 16,

    borderWidth: 1,
    borderColor: Colors.border,
  },
});