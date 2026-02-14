import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, View } from "react-native";
import AnimatedGlow from "react-native-animated-glow";
import { SystemBars } from "react-native-edge-to-edge";
import { StyleSheet } from "react-native-unistyles";

import { Text } from "@/components/Text";
import { useInfoSheetImageStore } from "@/lib/infoSheetStore";
import { AnimatedButtonPreset } from "@/lib/presets";
import { openLegalMail } from "@/lib/utils";

export default function InfoSheet() {
  const { country, emails } = useLocalSearchParams();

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
        Steps to Takedown your Photo/Video
      </Text>

      <Text>
        • By clicking the button below, you will send a "Right of Publicity" violation notice to the
        website owner.
      </Text>

      <Text>• A notice will also be sent to the hosting provider of the website.</Text>

      <Text>• Replace "Your_*" with your real details for maximum chances of takedown.</Text>

      <Text>
        • If your photo/video is not removed, you can visit the "Takedown History" screen.
      </Text>

      <Text>
        • From there, you can contact local NGOs (such as Digital Rights Nepal or ChildSafeNet) for
        further assistance in removing your image or video.
      </Text>

      <View style={styles.glowingButtonContainer}>
        <AnimatedGlow preset={AnimatedButtonPreset}>
          <Pressable
            style={[styles.glowingButton, styles.centered]}
            android_ripple={{ borderless: false, foreground: true }}
            onPress={() => {
              triggerHaptic();

              openLegalMail(
                infoSheetImageItem.raw_image.src,
                infoSheetImageItem.domain,
                infoSheetImageItem.url,
                emails,
                country as any,
              );
            }}
          >
            <Text size="subheading">Ok, I understand</Text>
          </Pressable>
        </AnimatedGlow>
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    gap: theme.spacing.xs,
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
