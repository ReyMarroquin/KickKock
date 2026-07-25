import {
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";

import ProfileVideoCard from "./ProfileVideoCard";
import { FirebaseVideo } from "../../types/firebaseVideo";
import { Colors, Spacing } from "../../theme";

interface Props {
  videos: FirebaseVideo[];
  onVideoPress?: (
    video: FirebaseVideo,
    index: number
  ) => void;
}

export default function ProfileVideoGrid({
  videos,
  onVideoPress,
}: Props) {
  if (videos.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>
          Todavía no hay videos
        </Text>

        <Text style={styles.emptyText}>
          Los videos publicados aparecerán aquí.
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={videos}
      keyExtractor={(item) => item.id}
      numColumns={3}
      scrollEnabled={false}
      removeClippedSubviews
      initialNumToRender={6}
      maxToRenderPerBatch={6}
      windowSize={3}
      renderItem={({ item, index }) => (
        <ProfileVideoCard
          video={item}
          onPress={() =>
            onVideoPress?.(item, index)
          }
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  emptyContainer: {
    minHeight: 220,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.lg,
  },

  emptyTitle: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: "700",
  },

  emptyText: {
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: Spacing.sm,
  },
});