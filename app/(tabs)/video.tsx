import { Galeria } from "@nandorojo/galeria";
import { LoadingIndicator } from "@rn-nui/loading-indicator";
import { useMutation } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import * as VideoThumbnails from "expo-video-thumbnails";
import { useEffect, useState } from "react";
import { FlatList, Pressable, ToastAndroid, View } from "react-native";
import AnimatedGlow from "react-native-animated-glow";
import { SystemBars } from "react-native-edge-to-edge";
import { showMessage } from "react-native-flash-message";
import { StyleSheet, withUnistyles } from "react-native-unistyles";

import ClearIcon from "@/assets/icons/Clear.svg";
import PlayIcon from "@/assets/icons/Play.svg";
import VideoUploadIcon from "@/assets/icons/VideoUpload.svg";
import { Text } from "@/components/Text";
import { useInfoSheetVideoStore } from "@/lib/infoSheetStore";
import { AnimatedButtonPreset } from "@/lib/presets";
import { getFormattedScore, getVideoUrl } from "@/lib/utils";

export type MatchingVideoType = {
  id: string;
  url: string;
  hostname: string;
  domain: string;
  title: string;
  favicon: string;
  screenshot: string;
  embedded_video: string;
  frame_number: string;
  match_score: number;
  timestamps: number[];
  occurrences: number;
  created_at: string;
  updated_at: string;
};

type MatchingResponseType = {
  success: boolean;
  message: string;
  matching_videos: Array<MatchingVideoType>;
  total_matches: number;
};

const ThemedVideoUploadIcon = withUnistyles(VideoUploadIcon, (theme) => ({
  width: 300,
  height: 300,
  fill: theme.colors.primary,
}));

const ThemedClearIcon = withUnistyles(ClearIcon, (theme) => ({
  width: 30,
  height: 30,
  fill: theme.colors.foreground,
}));

function VideoItem({ item }: { item: MatchingVideoType }) {
  const [thumbnail, setThumbnail] = useState<string>("");
  const setInfoSheetVideoItem = useInfoSheetVideoStore((state) => state.setInfoSheetVideoItem);

  useEffect(() => {
    async function generateThumbnail() {
      try {
        const firstTimestamp = item.timestamps[0] || 0;

        const { uri } = await VideoThumbnails.getThumbnailAsync(getVideoUrl(item.embedded_video), {
          time: firstTimestamp * 1000,
        });

        setThumbnail(uri);
      } catch (error) {
        console.log("Thumbnail generation failed:", error);
        setThumbnail("");
      }
    }

    generateThumbnail();
  }, [item.embedded_video]);

  return (
    <Pressable
      style={styles.flatListVideoContainer}
      android_ripple={{ borderless: false, foreground: true }}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

        setInfoSheetVideoItem(item);

        router.navigate("/info-sheet-video");
      }}
      onLongPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

        setInfoSheetVideoItem(item);

        router.navigate("/info-sheet-video");
      }}
    >
      <View>
        <Image
          transition={300}
          contentFit="cover"
          style={styles.thumbnail}
          source={{ uri: thumbnail }}
        />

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

        <View style={styles.matchScoreContainer}>
          <Text color="white" size="label">
            {getFormattedScore(item.match_score)}%
          </Text>
        </View>
      </View>

      <View style={styles.faviconHostnameContainer}>
        <Image
          transition={300}
          contentFit="cover"
          style={styles.favicon}
          source={{ uri: item.favicon }}
        />

        <Pressable onPress={() => Linking.openURL(item.url)}>
          <Text size="label" decoration="underline">
            {item.hostname}
          </Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

export default function Video() {
  const [selectedPhoto, setSelectedPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const clearInfoSheetVideoItem = useInfoSheetVideoStore((state) => state.clearInfoSheetVideoItem);

  const {
    data: matchingVideosData,
    reset: matchingVideosReset,
    isPending: matchingVideosPending,
    mutate: uploadSelectedPhoto,
  } = useMutation({
    mutationFn: async (photo: ImagePicker.ImagePickerAsset): Promise<MatchingResponseType> => {
      if (!process.env.EXPO_PUBLIC_SERVER_URL) {
        throw new Error("Server URL not configured");
      }

      if (!photo.uri) {
        throw new Error("Photo is required");
      }

      const formData = new FormData();

      formData.append("file", {
        uri: photo.uri,
        type: photo.mimeType || "image/jpeg",
        name: photo.fileName || "image.jpg",
      } as any);

      const response = await fetch(`${process.env.EXPO_PUBLIC_SERVER_URL}/get-matching-videos`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Something went wrong");
      }

      const data: MatchingResponseType = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Server error occurred");
      }

      return data;
    },
    onError: (error) => {
      showMessage({
        duration: 3000,
        animationDuration: 300,
        message: error.message,
        titleStyle: styles.toastTitle,
        style: styles.toastErrorStyle,
      });
    },
  });

  function triggerHaptic() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
  }

  function handleReset() {
    setSelectedPhoto(null);
    matchingVideosReset();
    clearInfoSheetVideoItem();
  }

  async function handlePhotoUploadButtonPress() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);

    let result = await ImagePicker.launchImageLibraryAsync({
      quality: 1,
      aspect: [1, 1],
      allowsEditing: true,
      mediaTypes: ["images"],
      allowsMultipleSelection: false,
    });

    if (!result.canceled) {
      handleReset();

      const photo = result.assets[0];

      setSelectedPhoto(photo);
    } else {
      if (!selectedPhoto) {
        ToastAndroid.show("Choose your photo to proceed", ToastAndroid.SHORT);
      }
    }
  }

  if (matchingVideosPending) {
    return (
      <View style={[styles.container, styles.centered, styles.loadingContainer]}>
        <SystemBars style="dark" />

        <LoadingIndicator size={100} color="#e6067a" containerSize={150} containerColor="#ffc1e3" />

        <Text align="center" font="heading" size="subheading">
          Searching matches...
        </Text>
      </View>
    );
  }

  if (matchingVideosData && selectedPhoto) {
    return (
      <View style={styles.container}>
        <SystemBars style="dark" />

        <View style={styles.matchingTitleContainer}>
          <Text align="center" font="heading" size="heading">
            Found {matchingVideosData.matching_videos.length} matches
          </Text>

          <ThemedClearIcon
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

              handleReset();
            }}
          />
        </View>

        <Text size="subheading" style={styles.imageLabel}>
          Original
        </Text>

        <Galeria urls={[selectedPhoto.uri]}>
          <Galeria.Image>
            <Image
              transition={300}
              contentFit="cover"
              style={styles.originalImage}
              source={{ uri: selectedPhoto.uri }}
            />
          </Galeria.Image>
        </Galeria>

        <Text size="subheading" style={styles.imageLabel}>
          Matches
        </Text>

        <FlatList
          numColumns={2}
          data={matchingVideosData.matching_videos}
          keyExtractor={(item) => item.id}
          columnWrapperStyle={styles.flatListWrapperContainer}
          contentContainerStyle={styles.flatListContentContainer}
          renderItem={({ item }) => <VideoItem item={item} />}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, styles.centered]}>
      <SystemBars style="dark" />

      <View style={styles.photoUploadButtonWrapper}>
        <Pressable style={styles.photoUploadButton} onPress={handlePhotoUploadButtonPress}>
          {selectedPhoto ? (
            <Image
              transition={300}
              style={styles.selectedPhoto}
              source={{ uri: selectedPhoto.uri }}
            />
          ) : (
            <Image
              transition={300}
              style={styles.selectedPhoto}
              source={require("../../assets/images/video.gif")}
            />
          )}
        </Pressable>
      </View>

      {selectedPhoto && (
        <View style={[styles.glowingButtonContainer]}>
          <AnimatedGlow preset={AnimatedButtonPreset}>
            <Pressable
              style={[styles.glowingButton, styles.centered]}
              onPress={() => {
                triggerHaptic();
                uploadSelectedPhoto(selectedPhoto);
              }}
              android_ripple={{ borderless: false, foreground: true }}
            >
              <Text size="subheading">Find matching faces</Text>
            </Pressable>
          </AnimatedGlow>
        </View>
      )}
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
  imageLabel: {
    paddingBottom: theme.spacing.xs,
  },
  originalImage: {
    height: 200,
    width: "100%",
    marginBottom: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  flatListVideoContainer: {
    flex: 1,
    position: "relative",
  },
  flatListContentContainer: {
    gap: theme.spacing.sm,
    paddingBottom: theme.spacing.md,
  },
  flatListWrapperContainer: {
    gap: theme.spacing.sm,
  },
  thumbnail: {
    height: 200,
    width: "100%",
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
  matchScoreContainer: {
    right: 0,
    bottom: 0,
    position: "absolute",
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    backgroundColor: theme.colors.primary,
    borderBottomRightRadius: theme.borderRadius.sm,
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
  photoUploadButtonWrapper: {
    width: "100%",
    marginBottom: theme.spacing.lg,
  },
  photoUploadButton: {
    height: 300,
    width: "100%",
    borderWidth: 4,
    alignItems: "center",
    borderStyle: "dashed",
    justifyContent: "center",
    padding: theme.spacing.lg,
    borderColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
  },
  selectedPhoto: {
    width: "100%",
    height: "100%",
    borderRadius: theme.borderRadius.md,
  },
  glowingButtonContainer: {
    height: 80,
    width: "100%",
  },
  glowingButton: {
    padding: theme.spacing.lg,
  },
}));
