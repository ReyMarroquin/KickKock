import { StyleSheet, Text, View } from "react-native";
import { Colors, Typography } from "../../theme";

export default function AppLogo() {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>Kick Kock</Text>

      <Text style={styles.subtitle}>
        Comparte momentos increíbles
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginBottom: 40,
  },

  logo: {
    fontSize: 42,
    fontWeight: "bold",
    color: Colors.primary,
  },

  subtitle: {
    marginTop: 8,
    fontSize: Typography.body,
    color: Colors.textSecondary,
  },
});