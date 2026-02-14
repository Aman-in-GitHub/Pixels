import { Galeria } from "@nandorojo/galeria";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import { Pressable, View } from "react-native";
import AnimatedGlow from "react-native-animated-glow";
import { SystemBars } from "react-native-edge-to-edge";
import { StyleSheet } from "react-native-unistyles";

import { Text } from "@/components/Text";
import { useInfoSheetImageStore } from "@/lib/infoSheetStore";
import { AnimatedButtonPreset } from "@/lib/presets";
import { getFirstNCharacters, getFormattedScore, getFormattedTimeFromDate } from "@/lib/utils";

export default function InfoSheet() {
  const infoSheetImageItem = useInfoSheetImageStore((state) => state.infoSheetImageItem);

  if (!infoSheetImageItem) {
    router.back();

    return null;
  }

  function triggerHaptic() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
  }

  return (
    <View style={styles.container}>
      <SystemBars style="dark" />

      <Text size="heading" font="heading" align="center">
        {getFirstNCharacters(infoSheetImageItem.title, 18)}
      </Text>

      <Galeria urls={[infoSheetImageItem.raw_image.src]}>
        <Galeria.Image>
          <Image
            transition={300}
            contentFit="cover"
            style={styles.coverImage}
            source={{ uri: infoSheetImageItem.raw_image.src }}
          />
        </Galeria.Image>
      </Galeria>

      <View style={styles.flexedContainer}>
        <Text font="heading">Website:</Text>
        <Pressable onPress={() => Linking.openURL(infoSheetImageItem.url)}>
          <Text decoration="underline">{infoSheetImageItem.hostname}</Text>
        </Pressable>
      </View>

      <View style={styles.flexedContainer}>
        <Text font="heading">Match:</Text>
        <Text>{getFormattedScore(infoSheetImageItem.match_score)}%</Text>
      </View>

      <View style={styles.flexedContainer}>
        <Text font="heading">NSFW:</Text>
        <Text>{getFormattedScore(infoSheetImageItem.nsfw_score)}%</Text>
      </View>

      <View style={styles.flexedContainer}>
        <Text font="heading">Scraped:</Text>
        <Text>{getFormattedTimeFromDate(infoSheetImageItem.created_at)}</Text>
      </View>

      <View style={styles.glowingButtonContainer}>
        <AnimatedGlow preset={AnimatedButtonPreset}>
          <Pressable
            style={[styles.glowingButton, styles.centered]}
            android_ripple={{ borderless: false, foreground: true }}
            onPress={() => {
              triggerHaptic();
              router.replace("/takedown");
            }}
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
  coverImage: {
    height: 333,
    width: "100%",
    marginTop: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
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
