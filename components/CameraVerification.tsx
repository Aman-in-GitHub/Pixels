import type { Camera as VisionCamera } from "react-native-vision-camera";

import * as Haptics from "expo-haptics";
import { forwardRef } from "react";
import { View } from "react-native";
import { SystemBars } from "react-native-edge-to-edge";
import { StyleSheet, withUnistyles } from "react-native-unistyles";
import { Camera, getCameraDevice } from "react-native-vision-camera";

import SwitchIcon from "@/assets/icons/Switch.svg";
import XIcon from "@/assets/icons/X.svg";
import { Text } from "@/components/Text";

const ThemedSwitchIcon = withUnistyles(SwitchIcon, (theme) => ({
  width: 36,
  height: 36,
  fill: theme.colors.background,
}));

const ThemedXIcon = withUnistyles(XIcon, (theme) => ({
  width: 36,
  height: 36,
  fill: theme.colors.background,
}));

type CameraVerificationProps = {
  handleReset: () => void;
  cameraDevice: "front" | "back";
  setCameraDevice: (
    device: "front" | "back" | ((prev: "front" | "back") => "front" | "back"),
  ) => void;
  verificationCountdown: number | null;
  showVerificationScreen: boolean;
};

export const CameraVerification = forwardRef<VisionCamera, CameraVerificationProps>(
  (
    { handleReset, cameraDevice, setCameraDevice, verificationCountdown, showVerificationScreen },
    ref,
  ) => {
    const devices = Camera.getAvailableCameraDevices();

    const device = getCameraDevice(devices, cameraDevice);

    return (
      <View style={styles.container}>
        <SystemBars style="dark" />

        {device && (
          <Camera
            photo={true}
            ref={ref}
            device={device}
            style={StyleSheet.absoluteFill}
            isActive={showVerificationScreen}
          />
        )}

        <ThemedXIcon
          style={styles.cancelVerificationButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);

            handleReset();
          }}
        />

        <ThemedSwitchIcon
          style={styles.cameraRotateButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);

            setCameraDevice((prev) => {
              if (prev === "front") {
                return "back";
              }

              return "front";
            });
          }}
        />

        <View style={[{ flex: 1 }, styles.centered]}>
          <Text font="heading" size="title" color="background" align="center">
            {verificationCountdown}
          </Text>
        </View>
      </View>
    );
  },
);

CameraVerification.displayName = "CameraVerification";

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
  cancelVerificationButton: {
    position: "absolute",
    top: theme.spacing.xl,
    left: theme.spacing.lg,
  },
  cameraRotateButton: {
    position: "absolute",
    right: theme.spacing.lg,
    bottom: theme.spacing.lg,
  },
}));
