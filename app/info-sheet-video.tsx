import { useEvent } from "expo";
import * as Haptics from "expo-haptics";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { Pressable, View } from "react-native";
import AnimatedGlow from "react-native-animated-glow";
import { SystemBars } from "react-native-edge-to-edge";
import { StyleSheet } from "react-native-unistyles";

import PlayIcon from "@/assets/icons/Play.svg";
import { Text } from "@/components/Text";
import { useInfoSheetVideoStore } from "@/lib/infoSheetStore";
import { AnimatedButtonPreset } from "@/lib/presets";
import {
  formatTimestamp,
  getFirstNCharacters,
  getFormattedScore,
  getFormattedTimeFromDate,
  getVideoUrl,
} from "@/lib/utils";

export default function InfoSheet() {
  const infoSheetVideoItem = useInfoSheetVideoStore((state) => state.infoSheetVideoItem);

  if (!infoSheetVideoItem) {
    router.back();

    return null;
  }

  const player = useVideoPlayer(getVideoUrl(infoSheetVideoItem.embedded_video));

  const { isPlaying } = useEvent(player, "playingChange", {
    isPlaying: player.playing,
  });

  function triggerHaptic() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
  }

  return (
    <View style={styles.container}>
      <SystemBars style="dark" />

      <Text size="heading" font="heading" align="center" style={{ marginBottom: 12 }}>
        {getFirstNCharacters(infoSheetVideoItem.title, 18)}
      </Text>

      <Pressable
        android_ripple={{ borderless: false, foreground: true }}
        onPress={() => {
          if (isPlaying) {
            player.pause();
          } else {
            player.play();
          }
        }}
      >
        <VideoView style={styles.thumbnail} player={player} nativeControls={false} />

        {!isPlaying ? (
          <View style={styles.playButtonContainer} pointerEvents="none">
            <PlayIcon
              width={30}
              height={30}
              fill="white"
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
              }}
            />
          </View>
        ) : null}
      </Pressable>

      <View style={styles.flexedContainer}>
        <Text font="heading">Website:</Text>
        <Pressable onPress={() => Linking.openURL(infoSheetVideoItem.url)}>
          <Text decoration="underline">{infoSheetVideoItem.hostname}</Text>
        </Pressable>
      </View>

      <View style={styles.flexedContainer}>
        <Text font="heading">Match:</Text>
        <Text>{getFormattedScore(infoSheetVideoItem.match_score)}%</Text>
      </View>

      <View style={styles.flexedContainer}>
        <Text font="heading">Occurrences:</Text>
        <Text>{infoSheetVideoItem.occurrences}</Text>
      </View>

      <View style={styles.flexedContainer}>
        <Text font="heading">Scraped:</Text>
        <Text>{getFormattedTimeFromDate(infoSheetVideoItem.created_at)}</Text>
      </View>

      <View style={styles.occurrencesContainer}>
        <Text font="heading" size="subheading" align="center">
          Occurrences
        </Text>

        <View style={[styles.centered, styles.timeStampContainer]}>
          {infoSheetVideoItem.timestamps.slice(0, 9).map((timestamp, index) => (
            <Pressable
              key={index}
              android_ripple={{ borderless: false, foreground: true }}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

                player.replay();

                player.seekBy(timestamp);

                player.pause();
              }}
              style={styles.timeStampButton}
            >
              <Text
                color="white"
                size="caption"
                style={{
                  fontFamily: "monospace",
                }}
              >
                {formatTimestamp(timestamp)}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.glowingButtonContainer}>
        <AnimatedGlow preset={AnimatedButtonPreset}>
          <Pressable
            onPress={() => {
              triggerHaptic();
            }}
            style={[styles.glowingButton, styles.centered]}
            android_ripple={{ borderless: false, foreground: true }}
          >
            <Text size="subheading">View more details</Text>
          </Pressable>
        </AnimatedGlow>
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    padding: theme.spacing.lg,
    marginTop: -theme.spacing.xs,
    backgroundColor: theme.colors.background,
  },
  centered: {
    alignItems: "center",
    justifyContent: "center",
  },
  thumbnail: {
    height: 300,
    width: "100%",
    borderWidth: 1,
    borderColor: theme.colors.accent,
    borderRadius: theme.borderRadius.sm,
  },
  playButtonContainer: {
    position: "absolute",
    top: "50%",
    left: "50%",
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.full,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    transform: [{ translateX: "-50%" }, { translateY: "-50%" }],
  },
  occurrencesContainer: {
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  timeStampContainer: {
    flexWrap: "wrap",
    flexDirection: "row",
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.xs,
  },
  timeStampButton: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.borderRadius.sm,
    backgroundColor: theme.colors.primary,
  },
  flexedContainer: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
    marginTop: theme.spacing.xs,
  },
  glowingButtonContainer: {
    height: 80,
    width: "100%",
    marginTop: theme.spacing.sm,
  },
  glowingButton: {
    padding: theme.spacing.lg,
  },
}));
