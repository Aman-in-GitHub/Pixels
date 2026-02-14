import { Galeria } from "@nandorojo/galeria";
import { LoadingIndicator } from "@rn-nui/loading-indicator";
import { useQuery } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, ToastAndroid, View } from "react-native";
import AnimatedGlow from "react-native-animated-glow";
import { SystemBars } from "react-native-edge-to-edge";
import { showMessage } from "react-native-flash-message";
import { StyleSheet, withUnistyles } from "react-native-unistyles";

import SwitchIcon from "@/assets/icons/Switch.svg";
import { Text } from "@/components/Text";
import { useInfoSheetImageStore } from "@/lib/infoSheetStore";
import { AnimatedButtonPreset } from "@/lib/presets";
import { useTakedownStore } from "@/lib/takedownStore";
import {
  extractCountryFromWhois,
  extractEmailFromWhois,
  getFirstNCharacters,
  getFormattedScore,
  getFormattedTimeFromDate,
  getScreenshotUrl,
} from "@/lib/utils";

type ServerResponseType = {
  success: boolean;
  message?: string;
  emails: Array<string>;
  countries: Array<string>;
  whois: any;
};

const ThemedSwitchIcon = withUnistyles(SwitchIcon, (theme) => ({
  fill: theme.colors.foreground,
  width: 27,
  height: 27,
}));

export default function Takedown() {
  const infoSheetImageItem = useInfoSheetImageStore((state) => state.infoSheetImageItem);

  const addTakeDownItem = useTakedownStore((state) => state.addTakedownItem);

  const takedownItems = useTakedownStore((state) => state.takedownItems);

  if (!infoSheetImageItem) {
    router.back();

    return null;
  }

  const [previewImage, setPreviewImage] = useState<string>(infoSheetImageItem.raw_image.src);

  const { data, error, isPending } = useQuery({
    queryKey: ["whois-details", infoSheetImageItem?.domain],
    queryFn: async (): Promise<ServerResponseType> => {
      if (!process.env.EXPO_PUBLIC_SERVER_URL) {
        throw new Error("Server URL not configured");
      }

      const response = await fetch(
        `${process.env.EXPO_PUBLIC_SERVER_URL}/get-whois?domain=${infoSheetImageItem.domain}`,
      );

      if (!response.ok) {
        throw new Error("Something went wrong");
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Server error occurred");
      }

      return data;
    },

    enabled: !!infoSheetImageItem?.domain,

    retry: (failureCount, error) => {
      const isRetriableError =
        error.message.includes("fetch") ||
        error.message.includes("NetworkError") ||
        error.message.includes("5");

      return failureCount < 2 && isRetriableError;
    },

    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 5000),
  });

  function switchPreviewImage() {
    if (!infoSheetImageItem) {
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);

    const newImage =
      previewImage === infoSheetImageItem.raw_image.src
        ? infoSheetImageItem.bounded_image
        : infoSheetImageItem.raw_image.src;

    setPreviewImage(newImage);

    ToastAndroid.show(
      `Switched to ${newImage === infoSheetImageItem.raw_image.src ? "raw" : "bounded"} image`,
      ToastAndroid.SHORT,
    );
  }

  function triggerHaptic() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
  }

  if (error) {
    showMessage({
      duration: 3000,
      animationDuration: 300,
      message: error.message,
      style: styles.toastErrorStyle,
      titleStyle: styles.toastErrorTitle,
    });
  }

  return (
    <ScrollView style={styles.container}>
      <SystemBars style="dark" />

      <Text size="heading" font="heading" align="center">
        {getFirstNCharacters(infoSheetImageItem.title, 18)}
      </Text>

      <Galeria urls={[previewImage]}>
        <Galeria.Image>
          <Image
            transition={300}
            contentFit="cover"
            key={previewImage}
            style={styles.coverImage}
            source={{ uri: previewImage }}
          />
        </Galeria.Image>
      </Galeria>

      <View style={styles.flexedContainer}>
        <View style={styles.faviconHostnameContainer}>
          <Image
            transition={300}
            contentFit="cover"
            style={styles.favicon}
            source={{ uri: infoSheetImageItem.favicon }}
          />

          <Text>
            Taken{" "}
            <Text font="heading">{getFormattedTimeFromDate(infoSheetImageItem.created_at)}</Text>
          </Text>
        </View>

        <ThemedSwitchIcon onPress={switchPreviewImage} />
      </View>

      <View style={styles.flexedContainer}>
        <Text>Explicit Content:</Text>

        <Text font="heading" size="heading">
          {getFormattedScore(infoSheetImageItem.nsfw_score)}%
        </Text>
      </View>

      <View style={styles.flexedContainer}>
        <Text>Matching Probablity:</Text>

        <Text font="heading" size="heading">
          {getFormattedScore(infoSheetImageItem.match_score)}%
        </Text>
      </View>

      <View style={styles.imageDetailsContainer}>
        <Text size="subheading" font="heading">
          Image Details
        </Text>

        <Pressable onPress={() => Linking.openURL(infoSheetImageItem.raw_image.src)}>
          <Text>
            Source: <Text decoration="underline">View original image</Text>
          </Text>
        </Pressable>

        <Pressable onPress={() => Linking.openURL(infoSheetImageItem.url)}>
          <Text>
            Link to site: <Text decoration="underline">{infoSheetImageItem.hostname}</Text>
          </Text>
        </Pressable>

        <Text>Alt: {infoSheetImageItem.raw_image.alt}</Text>

        <Text>
          Dimensions: {infoSheetImageItem.raw_image.width} x {infoSheetImageItem.raw_image.height}
        </Text>

        <Text>Scraped at: {new Date(infoSheetImageItem.created_at).toLocaleString()}</Text>

        <Text>Updated at: {new Date(infoSheetImageItem.updated_at).toLocaleString()}</Text>
      </View>

      <View>
        <Text size="subheading" font="heading">
          Webpage Screenshot
        </Text>

        <Galeria urls={[getScreenshotUrl(infoSheetImageItem.screenshot)]}>
          <Galeria.Image>
            <Image
              transition={300}
              contentFit="cover"
              contentPosition="top"
              style={styles.screenshot}
              source={{ uri: getScreenshotUrl(infoSheetImageItem.screenshot) }}
            />
          </Galeria.Image>
        </Galeria>
      </View>

      {isPending && (
        <View style={[styles.centered, styles.loadingContainer]}>
          <SystemBars style="dark" />

          <LoadingIndicator
            size={100}
            color="#e6067a"
            containerSize={150}
            containerColor="#ffc1e3"
          />

          <Text align="center" font="heading" size="subheading">
            Getting WHOIS details
          </Text>
        </View>
      )}

      {data && (
        <>
          <View style={styles.whoisContainer}>
            {Object.keys(data.whois).map((sectionKey) => {
              const sectionData = data.whois[sectionKey];

              if (!sectionData || typeof sectionData !== "object") return null;

              return (
                <View key={sectionKey} style={styles.whoisDetailsContainer}>
                  <Text size="subheading" font="heading">
                    {sectionKey}
                  </Text>

                  {Object.keys(sectionData).map((fieldKey) => {
                    const fieldValue = sectionData[fieldKey];

                    if (!fieldValue) return null;

                    return (
                      <Text key={fieldKey}>
                        {fieldKey}: {fieldValue}
                      </Text>
                    );
                  })}
                </View>
              );
            })}
          </View>

          <Pressable
            onPress={() => Linking.openURL("https://whois.com/whois/" + infoSheetImageItem.domain)}
            style={styles.whoisSourceLink}
          >
            <Text size="caption" decoration="underline" align="right">
              Source: whois.com
            </Text>
          </Pressable>
        </>
      )}

      <View style={styles.glowingButtonContainer}>
        <AnimatedGlow preset={AnimatedButtonPreset}>
          <Pressable
            style={[styles.glowingButton, styles.centered]}
            onPress={() => {
              triggerHaptic();

              if (!infoSheetImageItem) {
                return;
              }

              const isAlreadyAdded = takedownItems.some(
                (item) => item.id === infoSheetImageItem.id,
              );

              if (!isAlreadyAdded) {
                addTakeDownItem(infoSheetImageItem);

                showMessage({
                  duration: 4500,
                  animationDuration: 300,
                  titleStyle: styles.toastTitle,
                  style: styles.toastSuccessStyle,
                  message: "Added To Takedown List",
                });
              }

              const country = data ? extractCountryFromWhois(data.whois) : null;

              const emails = data ? extractEmailFromWhois(data.whois) : null;

              router.navigate({
                pathname: "/info-sheet-takedown",
                params: {
                  country: country,
                  emails: emails,
                },
              });
            }}
          >
            <Text size="subheading">Send a takedown request</Text>
          </Pressable>
        </AnimatedGlow>
      </View>
    </ScrollView>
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
  toastTitle: {
    fontFamily: "BodyFont",
    color: theme.colors.white,
    fontSize: theme.fontSize.body,
  },
  toastSuccessStyle: {
    paddingTop: 32,
    backgroundColor: theme.colors.success,
  },
  toastErrorStyle: {
    paddingTop: 32,
    backgroundColor: theme.colors.danger,
  },
  toastErrorTitle: {
    fontFamily: "BodyFont",
    color: theme.colors.white,
    fontSize: theme.fontSize.body,
  },
  coverImage: {
    height: 300,
    width: "100%",
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
    borderRadius: theme.borderRadius.lg,
  },
  flexedContainer: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
    marginTop: theme.spacing.xs,
    justifyContent: "space-between",
  },
  faviconHostnameContainer: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
    paddingTop: theme.spacing.xs,
  },
  favicon: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: theme.colors.foreground,
    borderRadius: theme.borderRadius.full,
  },
  imageDetailsContainer: {
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
    marginBottom: theme.spacing.md,
  },
  screenshot: {
    height: 500,
    width: "100%",
    marginTop: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
  },
  whoisContainer: {
    gap: theme.spacing.sm,
    marginTop: theme.spacing.md,
  },
  whoisDetailsContainer: {
    gap: theme.spacing.xs,
  },
  whoisSourceLink: {
    marginTop: theme.spacing.xs,
  },
  loadingContainer: {
    gap: theme.spacing.sm,
    paddingTop: theme.spacing.lg,
  },
  glowingButtonContainer: {
    height: 80,
    width: "100%",
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.xl + 16,
  },
  glowingButton: {
    padding: theme.spacing.lg,
  },
}));
