import { StyleSheet, Text, View } from "react-native";

interface Props {
  username: string;
  description: string;
}

export default function VideoInfo({
  username,
  description,
}: Props) {
  return (
    <View style={styles.container}>

      <Text style={styles.user}>
        @{username}
      </Text>

      <Text style={styles.description}>
        {description}
      </Text>

      <Text style={styles.music}>
        🎵 Sonido original
      </Text>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {

    position: "absolute",

    left: 15,

    bottom: 35,

    width: "70%",
  },

  user: {

    color: "white",

    fontSize: 18,

    fontWeight: "700",
  },

  description: {

    color: "white",

    marginTop: 8,

    fontSize: 15,
  },

  music: {

    color: "#ddd",

    marginTop: 8,

    fontSize: 13,
  },

});