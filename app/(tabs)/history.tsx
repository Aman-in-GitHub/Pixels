import { LoadingIndicator } from "@rn-nui/loading-indicator";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import * as Linking from "expo-linking";
import { Link } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import AnimatedGlow from "react-native-animated-glow";
import { SystemBars } from "react-native-edge-to-edge";
import { ContinuousConfetti } from "react-native-fast-confetti";
import { showMessage } from "react-native-flash-message";
import Animated from "react-native-reanimated";
import { StyleSheet, withUnistyles } from "react-native-unistyles";

import type { MatchingImageType } from "@/app/(tabs)/index";

import ClearIcon from "@/assets/icons/Clear.svg";
import RetryIcon from "@/assets/icons/Retry.svg";
import XIcon from "@/assets/icons/X.svg";
import { Text } from "@/components/Text";
import { AnimatedButtonPreset } from "@/lib/presets";
import { useTakedownStore } from "@/lib/takedownStore";
import { getFirstNCharacters, getFormattedScore, openNGOEmail } from "@/lib/utils";

type RecheckImageResponseType = {
  matches_found: {
    image_url: string;
    similarity: number;
  }[];
  message: string;
  success: boolean;
};

const ThemedXIcon = withUnistyles(XIcon, (theme) => ({
  width: 30,
  height: 30,
  fill: theme.colors.foreground,
}));

const ThemedRetryIcon = withUnistyles(RetryIcon, (theme) => ({
  width: 20,
  height: 20,
  fill: theme.colors.background,
}));

const ThemedClearIcon = withUnistyles(ClearIcon, (theme) => ({
  width: 30,
  height: 30,
  fill: theme.colors.foreground,
}));

export default function History() {
  const [isRetryLoading, setIsRetryLoading] = useState(false);

  const [retryData, setRetryData] = useState<RecheckImageResponseType | null>(null);

  const takedownItems = useTakedownStore((state) => state.takedownItems);

  const removeTakedownItem = useTakedownStore((state) => state.removeTakedownItem);

  const clearTakedownItems = useTakedownStore((state) => state.clearTakedownItems);

  function triggerHaptic() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
  }

  async function handleRetry(item: MatchingImageType) {
    triggerHaptic();

    try {
      setRetryData(null);

      setIsRetryLoading(true);

      const response = await fetch(`${process.env.EXPO_PUBLIC_SERVER_URL}/recheck-image`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: item.id,
          image_url: item.raw_image.src,
          website_url: item.url,
        }),
      });

      if (!response.ok) {
        throw new Error("Something went wrong");
      }

      const data: RecheckImageResponseType = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Server error occurred");
      }

      setRetryData(data);

      if (data.matches_found.length <= 0) {
        removeTakedownItem(item);
      }
    } catch (error: unknown) {
      const message =
        error &&
        typeof error === "object" &&
        "message" in error &&
        typeof (error as any).message === "string"
          ? (error as any).message
          : "Something went wrong";

      showMessage({
        duration: 3000,
        animationDuration: 300,
        message: message,
        titleStyle: styles.toastTitle,
        style: styles.toastErrorStyle,
      });

      setRetryData(null);
    } finally {
      setIsRetryLoading(false);
    }
  }

  if (!takedownItems || takedownItems.length === 0) {
    return (
      <View style={[styles.container, styles.centered]}>
        <SystemBars style="dark" />

        <Image
          style={{
            height: 200,
            width: "100%",
          }}
          transition={300}
          contentFit="contain"
          source={require("../../assets/images/clover.gif")}
        />

        <Text
          size="heading"
          align="center"
          style={{
            marginTop: 4,
          }}
        >
          No Takedown Requests Yet ;)
        </Text>
      </View>
    );
  }

  if (isRetryLoading) {
    return (
      <View style={[styles.container, styles.centered, styles.loadingContainer]}>
        <SystemBars style="dark" />

        <LoadingIndicator size={100} color="#e6067a" containerSize={150} containerColor="#ffc1e3" />

        <Text align="center" font="heading" size="subheading">
          Rechecking website...
        </Text>
      </View>
    );
  }

  if (retryData && retryData.matches_found.length > 0) {
    return (
      <View
        style={[
          styles.container,
          {
            gap: 22,
          },
        ]}
      >
        <SystemBars style="dark" />

        <Pressable
          style={styles.crossButton}
          android_ripple={{ borderless: false, foreground: true }}
          onPress={() => {
            triggerHaptic();

            setRetryData(null);
          }}
        >
          <ThemedXIcon />
        </Pressable>

        <Text
          font="heading"
          align="center"
          size="subheading"
          style={{
            marginTop: 60,
          }}
        >
          Found {retryData.matches_found.length} image/s still matching your face :(
        </Text>

        <Image
          source={{
            uri: retryData.matches_found[0].image_url,
          }}
          style={{
            height: 333,
            width: "100%",
            borderRadius: 20,
          }}
        />

        <Pressable
          android_ripple={{ borderless: false, foreground: true }}
          style={[styles.glowingButton, styles.centered, styles.glowingButtonExtended]}
          onPress={() => {
            triggerHaptic();

            openNGOEmail({
              emailTo: "digitalrightsnepal@gmail.com",
              orgName: "Digital Rights Nepal",
              imageUrl: retryData.matches_found[0].image_url,
            });
          }}
        >
          <Image
            source={require("../../assets/images/drn.webp")}
            style={{
              width: 30,
              height: 30,
              borderRadius: 20,
            }}
          />
          <Text>Connect To Digital Rights Nepal</Text>
        </Pressable>

        <Pressable
          android_ripple={{ borderless: false, foreground: true }}
          style={[styles.glowingButton, styles.centered, styles.glowingButtonExtended]}
          onPress={() => {
            triggerHaptic();

            openNGOEmail({
              emailTo: "info@childsafenet.org",
              orgName: "ChildSafeNet",
              imageUrl: retryData.matches_found[0].image_url,
            });
          }}
        >
          <Image
            source={require("../../assets/images/csn.webp")}
            style={{
              width: 30,
              height: 30,
              borderRadius: 20,
            }}
          />
          <Text>Connect To ChildSafeNet Nepal</Text>
        </Pressable>

        <Animated.View style={[styles.glowingButtonContainer]}>
          <AnimatedGlow preset={AnimatedButtonPreset}>
            <Pressable
              style={[styles.glowingButton, styles.centered]}
              android_ripple={{ borderless: false, foreground: true }}
              onPress={() => {
                triggerHaptic();

                Linking.openURL("tel:+9779800000000");
              }}
            >
              <Text>Report To Cyber Bureau</Text>
            </Pressable>
          </AnimatedGlow>
        </Animated.View>
      </View>
    );
  }

  if (retryData && retryData.matches_found.length <= 0) {
    return (
      <View style={[styles.container, styles.centered]}>
        <SystemBars style="dark" />

        <Pressable
          style={styles.crossButton}
          android_ripple={{ borderless: false, foreground: true }}
          onPress={() => {
            triggerHaptic();

            setRetryData(null);
          }}
        >
          <ThemedXIcon />
        </Pressable>

        <ContinuousConfetti />

        <Text size="title" font="heading" align="center">
          Congratulations! ;)
        </Text>

        <Text
          size="heading"
          align="center"
          style={{
            marginTop: 8,
          }}
        >
          All of your images from this website were removed
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SystemBars style="dark" />

      <View style={styles.matchingTitleContainer}>
        <Text size="heading" font="heading" align="center">
          Takedown History
        </Text>

        <ThemedClearIcon
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

            clearTakedownItems();
          }}
        />
      </View>

      <ScrollView
        style={styles.takedownButtonContainer}
        contentContainerStyle={{ paddingBottom: 12 }}
      >
        {takedownItems.map((item) => (
          <Pressable
            key={item.id}
            style={styles.takedownButton}
            android_ripple={{ borderless: false, foreground: true }}
          >
            <Image
              transition={300}
              contentFit="cover"
              style={{
                width: 120,
                height: 120,
                borderRadius: 12,
              }}
              source={{ uri: item.bounded_image }}
            />

            <View style={{ flex: 1, gap: 4 }}>
              <Text font="heading" align="left">
                {getFirstNCharacters(item.title, 30)}
              </Text>

              <Text font="heading">{getFormattedScore(item.match_score)}%</Text>

              <Link
                // @ts-ignore
                href={item.url}
                style={{
                  alignSelf: "flex-start",
                }}
              >
                <Text
                  style={{
                    textDecorationLine: "underline",
                  }}
                >
                  Link to website
                </Text>
              </Link>
            </View>

            <Pressable
              onPress={() => {
                handleRetry(item);
              }}
              style={styles.retryButton}
              android_ripple={{ borderless: false, foreground: true }}
            >
              <ThemedRetryIcon />
            </Pressable>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  container: {
    flex: 1,
    paddingTop: rt.insets.top,
    paddingHorizontal: theme.spacing.lg,
    backgroundColor: theme.colors.background,
  },
  centered: {
    alignItems: "center",
    justifyContent: "center",
  },
  loadingContainer: {
    gap: theme.spacing.sm,
    paddingTop: theme.spacing.lg,
  },
  toastSuccessStyle: {
    paddingTop: 32,
    backgroundColor: theme.colors.success,
  },
  toastErrorStyle: {
    paddingTop: 32,
    backgroundColor: theme.colors.danger,
  },
  toastTitle: {
    fontFamily: "BodyFont",
    color: theme.colors.white,
    fontSize: theme.fontSize.body,
  },
  matchingTitleContainer: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  crossButton: {
    top: 32,
    left: 20,
    position: "absolute",
    padding: theme.spacing.sm,
    backgroundColor: theme.colors.accent,
    borderRadius: theme.borderRadius.full,
  },
  glowingButtonContainer: {
    height: 80,
    width: "100%",
  },
  glowingButton: {
    padding: theme.spacing.lg,
  },
  glowingButtonExtended: {
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
    borderColor: theme.colors.accent,
    borderRadius: theme.borderRadius.full,
  },
  takedownButtonContainer: {
    display: "flex",
    gap: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
  },
  takedownButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    justifyContent: "flex-start",
    marginBottom: theme.spacing.md,
    borderRadius: theme.borderRadius.xs,
  },
  retryButton: {
    padding: theme.spacing.sm,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.full,
  },
}));
