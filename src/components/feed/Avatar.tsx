import React from "react";
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import useFollow from "../../hooks/useFollow";

const avatarImages = {
  avatar1: require(
    "../../../assets/images/avatar1.png"
  ),
  avatar2: require(
    "../../../assets/images/avatar2.png"
  ),
  avatar3: require(
    "../../../assets/images/avatar3.png"
  ),
  avatar4: require(
    "../../../assets/images/avatar4.png"
  ),
  avatar5: require(
    "../../../assets/images/avatar5.png"
  ),
};

interface Props {
  avatar: any;
  userId: string;
  onPress?: () => void;
}

export default function Avatar({
  avatar,
  userId,
  onPress,
}: Props) {
  const {
    isOwnProfile,
    isFollowing,
    loading,
    toggleFollow,
  } = useFollow(userId);

  const avatarSource =
    typeof avatar === "string"
      ? avatarImages[
          avatar as keyof typeof avatarImages
        ] ?? avatarImages.avatar1
      : avatar;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
      >
        <Image
          source={avatarSource}
          style={styles.avatar}
          resizeMode="cover"
        />
      </TouchableOpacity>

      {!isOwnProfile && (
        <TouchableOpacity
          style={[
            styles.followButton,
            isFollowing &&
              styles.followingButton,
            loading &&
              styles.disabledButton,
          ]}
          disabled={loading}
          activeOpacity={0.75}
          onPress={() => {
            void toggleFollow();
          }}
        >
          {loading ? (
            <ActivityIndicator
              size="small"
              color="#fff"
            />
          ) : (
            <Ionicons
              name={
                isFollowing
                  ? "checkmark"
                  : "add"
              }
              size={14}
              color="#fff"
            />
          )}
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 28,
    alignItems: "center",
  },

  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: "#fff",
  },

  followButton: {
    position: "absolute",
    bottom: -8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#ff0050",
    justifyContent: "center",
    alignItems: "center",
  },

  followingButton: {
    backgroundColor: "#16a34a",
  },

  disabledButton: {
    opacity: 0.65,
  },
});