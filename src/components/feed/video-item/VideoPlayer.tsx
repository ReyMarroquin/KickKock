import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  VideoView,
  useVideoPlayer,
} from "expo-video";

export interface VideoPlayerHandle {
  togglePlay: () => void;
  play: () => void;
  pause: () => void;
}

interface Props {
  source: number | string;
  isActive: boolean;
}

const VideoPlayer = forwardRef<
  VideoPlayerHandle,
  Props
>(function VideoPlayer(
  {
    source,
    isActive,
  },
  ref
) {
  const [isPaused, setIsPaused] =
    useState(true);

  const [muted, setMuted] =
    useState(false);

  const mountedRef = useRef(true);
  const isPausedRef = useRef(true);

  // Distingue una pausa hecha por el usuario
  // de una pausa automática al salir del feed.
  const manuallyPausedRef =
    useRef(false);

  const videoSource =
    typeof source === "string"
      ? {
          uri: source,
          useCaching: true,

          bufferOptions: {
            preferredForwardBufferDuration: 5,
            minBufferForPlayback: 1,
            maxBufferForPlayback: 5,
            prioritizeTimeOverSizeThreshold: 1,
          },
        }
      : source;

  const player = useVideoPlayer(
    videoSource,
    (videoPlayer) => {
      videoPlayer.loop = true;
      videoPlayer.muted = false;
    }
  );

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    try {
      player.muted = muted;
    } catch (error) {
      console.warn(
        "No se pudo cambiar el mute:",
        error
      );
    }
  }, [muted, player]);

  useEffect(() => {
    if (!mountedRef.current) {
      return;
    }

    try {
      if (!isActive) {
        /*
         * Pausa automática al salir del feed,
         * pero no cambia manuallyPausedRef.
         */
        player.pause();
        return;
      }

      /*
       * Si regresa al feed, solo reproduce
       * automáticamente cuando el usuario no
       * lo había dejado pausado manualmente.
       */
      if (!manuallyPausedRef.current) {
        player.play();

        isPausedRef.current = false;
        setIsPaused(false);
      }
    } catch (error) {
      console.warn(
        "No se pudo cambiar el estado del video:",
        error
      );
    }
  }, [isActive, player]);

  function play() {
    if (!mountedRef.current) {
      return;
    }

    try {
      player.play();

      manuallyPausedRef.current = false;
      isPausedRef.current = false;
      setIsPaused(false);
    } catch (error) {
      console.warn(
        "No se pudo reproducir el video:",
        error
      );
    }
  }

  function pause() {
    if (!mountedRef.current) {
      return;
    }

    try {
      player.pause();

      manuallyPausedRef.current = true;
      isPausedRef.current = true;
      setIsPaused(true);
    } catch (error) {
      console.warn(
        "No se pudo pausar el video:",
        error
      );
    }
  }

  function togglePlay() {
    if (isPausedRef.current) {
      play();
    } else {
      pause();
    }
  }

  function toggleMute() {
    setMuted((currentMuted) =>
      !currentMuted
    );
  }

  useImperativeHandle(
    ref,
    () => ({
      togglePlay,
      play,
      pause,
    }),
    [player]
  );

  return (
    <View style={styles.container}>
      <VideoView
        player={player}
        style={styles.video}
        nativeControls={false}
        contentFit="cover"
      />

      {isPaused && isActive && (
        <View
          style={styles.pauseOverlay}
          pointerEvents="box-none"
        >
          <View style={styles.playCircle}>
            <Ionicons
              name="play"
              size={36}
              color="#fff"
              style={styles.playIcon}
            />
          </View>

          <Pressable
            style={styles.muteButton}
            onPress={toggleMute}
          >
            <Ionicons
              name={
                muted
                  ? "volume-mute"
                  : "volume-high"
              }
              size={20}
              color="#fff"
            />
          </Pressable>
        </View>
      )}
    </View>
  );
});

export default VideoPlayer;

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: "100%",
  },

  video: {
    width: "100%",
    height: "100%",
  },

  pauseOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },

  muteButton: {
    marginTop: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor:
      "rgba(0,0,0,0.45)",
  },

  playIcon: {
    marginLeft: 3,
  },

  playCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor:
      "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
});