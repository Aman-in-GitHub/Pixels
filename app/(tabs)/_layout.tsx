import type { PressableProps } from "react-native";

import { Tabs } from "expo-router";
import { Pressable } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import HistoryFillIcon from "@/assets/icons/HistoryFill.svg";
import HistoryOutlineIcon from "@/assets/icons/HistoryOutline.svg";
import ScanFillIcon from "@/assets/icons/ScanFill.svg";
import ScanOutlineIcon from "@/assets/icons/ScanOutline.svg";
import VideoFillIcon from "@/assets/icons/VideoFill.svg";
import VideoOutlineIcon from "@/assets/icons/VideoOutline.svg";

function AnimatedTabPressable({ style, ...props }: PressableProps) {
  return <Pressable {...props} android_ripple={null} style={style} />;
}

export default function TabLayout() {
  const { theme } = useUnistyles();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          height: 64,
          elevation: 0,
          paddingTop: 12,
          borderColor: theme.colors.accent,
          backgroundColor: theme.colors.background,
        },
        tabBarButton: (props) => <AnimatedTabPressable {...props} />,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Index",
          tabBarIcon: ({ focused }) =>
            focused ? (
              <ScanFillIcon fill={theme.colors.primary} width={36} height={36} />
            ) : (
              <ScanOutlineIcon fill={theme.colors.accent} width={36} height={36} />
            ),
        }}
      />

      <Tabs.Screen
        name="video"
        options={{
          title: "Video",
          tabBarIcon: ({ focused }) =>
            focused ? (
              <VideoFillIcon fill={theme.colors.primary} width={36} height={36} />
            ) : (
              <VideoOutlineIcon fill={theme.colors.accent} width={36} height={36} />
            ),
        }}
      />

      <Tabs.Screen
        name="history"
        options={{
          title: "History",
          tabBarIcon: ({ focused }) =>
            focused ? (
              <HistoryFillIcon fill={theme.colors.primary} width={36} height={36} />
            ) : (
              <HistoryOutlineIcon fill={theme.colors.accent} width={36} height={36} />
            ),
        }}
      />
    </Tabs>
  );
}
