import { Galeria } from "@nandorojo/galeria";
import { LoadingIndicator } from "@rn-nui/loading-indicator";
import { useMutation } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, ToastAndroid, View, FlatList } from "react-native";
import AnimatedGlow from "react-native-animated-glow";
import { SystemBars } from "react-native-edge-to-edge";
import { showMessage } from "react-native-flash-message";
import { StyleSheet, withUnistyles } from "react-native-unistyles";
import { Camera, useCameraPermission } from "react-native-vision-camera";

import ClearIcon from "@/assets/icons/Clear.svg";
import { CameraVerification } from "@/components/CameraVerification";
import { Text } from "@/components/Text";
import { useInfoSheetImageStore } from "@/lib/infoSheetStore";
import { AnimatedButtonPreset } from "@/lib/presets";
import { getFormattedScore } from "@/lib/utils";

type VerificationRequestType = {
  original_photo: ImagePicker.ImagePickerAsset;
  verification_photo: { uri: string; type: string; name: string };
};

type VerificationResponseType = {
  success: boolean;
  message: string;
};

type RawImageInfoType = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

export type MatchingImageType = {
  id: string;
  scraped_images_id: string;
  url: string;
  hostname: string;
  domain: string;
  title: string;
  favicon: string;
  screenshot: string;
  match_score: number;
  raw_image: RawImageInfoType;
  bounded_image: string;
  nsfw_score: number;
  created_at: string;
  updated_at: string;
};

type MatchingResponseType = {
  success: boolean;
  message: string;
  bounded_input_image: string;
  matching_images: Array<MatchingImageType>;
  total_matches: number;
};

const ThemedClearIcon = withUnistyles(ClearIcon, (theme) => ({
  width: 30,
  height: 30,
  fill: theme.colors.foreground,
}));

export default function Index() {
  const cameraRef = useRef<Camera>(null);

  const [verificationCountdown, setVerificationCountdown] = useState<number | null>(null);
  const { hasPermission, requestPermission } = useCameraPermission();
  const [cameraDevice, setCameraDevice] = useState<"front" | "back">("front");
  const [selectedPhoto, setSelectedPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [showVerificationScreen, setShowVerificationScreen] = useState(false);
  const setInfoSheetImageItem = useInfoSheetImageStore((state) => state.setInfoSheetImageItem);
  const clearInfoSheetImageItem = useInfoSheetImageStore((state) => state.clearInfoSheetImageItem);

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission]);

  useEffect(() => {
    if (showVerificationScreen) {
      setVerificationCountdown(3);

      const interval = setInterval(() => {
        setVerificationCountdown((prev) => {
          if (prev === null || prev <= 1) {
            clearInterval(interval);

            handleVerification();

            return null;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(interval);
    } else {
      setVerificationCountdown(null);
    }
  }, [showVerificationScreen]);

  async function handleVerification() {
    try {
      if (!cameraRef.current || !selectedPhoto) {
        throw new Error("Camera not available");
      }

      const photo = await cameraRef.current.takeSnapshot();

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

      if (photo) {
        const verificationPhoto = {
          uri: `file://${photo.path}`,
          type: "image/jpeg",
          name: `${Date.now()}.jpg`,
        };

        verifyPhotos({
          original_photo: selectedPhoto,
          verification_photo: verificationPhoto,
        });
      }
    } catch {
      handleReset();

      ToastAndroid.show("Error taking photo, Try again", ToastAndroid.SHORT);
    }
  }

  const {
    reset: verificationReset,
    isPending: verificationPending,
    mutate: verifyPhotos,
  } = useMutation({
    mutationFn: async (data: VerificationRequestType) => {
      if (!process.env.EXPO_PUBLIC_SERVER_URL) {
        throw new Error("Server URL not configured");
      }

      if (!data.original_photo.uri || !data.verification_photo.uri) {
        throw new Error("Invalid input for verification");
      }

      const formData = new FormData();

      formData.append("original_photo", {
        uri: data.original_photo.uri,
        type: data.original_photo.mimeType || "image/jpeg",
        name: data.original_photo.fileName || "original.jpg",
      } as any);

      formData.append("verification_photo", {
        uri: data.verification_photo.uri,
        type: data.verification_photo.type,
        name: data.verification_photo.name,
      } as any);

      const response = await fetch(`${process.env.EXPO_PUBLIC_SERVER_URL}/verify-photo`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Something went wrong");
      }

      const result: VerificationResponseType = await response.json();

      if (!result.success) {
        throw new Error(result.message || "Server error occurred");
      }
    },
    onSuccess: () => {
      showMessage({
        duration: 4500,
        animationDuration: 300,
        titleStyle: styles.toastTitle,
        style: styles.toastSuccessStyle,
        message: "Verification successful",
      });

      verificationReset();

      setCameraDevice("front");

      setShowVerificationScreen(false);
    },
    onError: (error) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

      showMessage({
        duration: 3000,
        animationDuration: 300,
        message: error.message,
        titleStyle: styles.toastTitle,
        style: styles.toastErrorStyle,
      });

      verificationReset();

      setShowVerificationScreen(false);

      setTimeout(() => {
        setShowVerificationScreen(true);
      }, 0);
    },
  });

  const {
    data: matchingImagesData,
    reset: matchingImagesReset,
    isPending: matchingImagesPending,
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

      const response = await fetch(`${process.env.EXPO_PUBLIC_SERVER_URL}/get-matching-images`, {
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

    matchingImagesReset();

    clearInfoSheetImageItem();

    setShowVerificationScreen(false);

    setCameraDevice("front");

    verificationReset();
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

      setShowVerificationScreen(true);
    } else {
      if (!selectedPhoto) {
        ToastAndroid.show("Choose your photo to proceed", ToastAndroid.SHORT);
      }
    }
  }

  if (matchingImagesPending || verificationPending) {
    return (
      <View style={[styles.container, styles.centered, styles.loadingContainer]}>
        <SystemBars style="dark" />

        <LoadingIndicator size={100} color="#e6067a" containerSize={150} containerColor="#ffc1e3" />

        <Text align="center" font="heading" size="subheading">
          {matchingImagesPending ? "Searching matches..." : "Verifying photo..."}
        </Text>
      </View>
    );
  }

  if (matchingImagesData) {
    return (
      <View style={styles.container}>
        <SystemBars style="dark" />

        <View style={styles.matchingTitleContainer}>
          <Text align="center" font="heading" size="heading">
            Found {matchingImagesData.matching_images.length} matches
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

        <Galeria urls={[matchingImagesData.bounded_input_image]}>
          <Galeria.Image>
            <Image
              transition={300}
              contentFit="cover"
              style={styles.originalImage}
              source={{ uri: matchingImagesData.bounded_input_image }}
            />
          </Galeria.Image>
        </Galeria>

        <Text size="subheading" style={styles.imageLabel}>
          Matches
        </Text>

        <FlatList
          numColumns={2}
          keyExtractor={(item) => item.id}
          data={matchingImagesData.matching_images}
          columnWrapperStyle={styles.flatListWrapperContainer}
          contentContainerStyle={styles.flatListContentContainer}
          renderItem={({ item }) => (
            <Pressable
              style={styles.flatListImageContainer}
              android_ripple={{ borderless: false, foreground: true }}
              onLongPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

                setInfoSheetImageItem(item);

                router.navigate("/info-sheet-image");
              }}
            >
              <Galeria urls={[item.bounded_image]}>
                <Galeria.Image>
                  <>
                    <Image
                      transition={300}
                      contentFit="cover"
                      style={styles.thumbnail}
                      source={{ uri: item.bounded_image }}
                    />

                    <View style={styles.matchScoreContainer}>
                      <Text color="white" size="label">
                        {getFormattedScore(item.match_score)}%
                      </Text>
                    </View>
                  </>
                </Galeria.Image>
              </Galeria>

              {item.nsfw_score > 0 && (
                <View style={styles.nsfwLabelContainer}>
                  <Text color="white" size="label">
                    NSFW
                  </Text>
                </View>
              )}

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
          )}
        />
      </View>
    );
  }

  if (showVerificationScreen) {
    return (
      <CameraVerification
        ref={cameraRef}
        handleReset={handleReset}
        cameraDevice={cameraDevice}
        setCameraDevice={setCameraDevice}
        verificationCountdown={verificationCountdown}
        showVerificationScreen={showVerificationScreen}
      />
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
              source={require("../../assets/images/image.gif")}
            />
          )}
        </Pressable>
      </View>

      {selectedPhoto && (
        <View style={styles.glowingButtonContainer}>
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
  imageLabel: {
    paddingBottom: theme.spacing.xs,
  },
  originalImage: {
    height: 200,
    width: "100%",
    marginBottom: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  flatListImageContainer: {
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
  matchScoreContainer: {
    right: 0,
    bottom: 0,
    position: "absolute",
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    backgroundColor: theme.colors.primary,
    borderBottomRightRadius: theme.borderRadius.sm,
  },
  nsfwLabelContainer: {
    top: 10,
    right: 10,
    position: "absolute",
    backgroundColor: "#8839ef",
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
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
