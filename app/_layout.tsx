import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import FlashMessage from "react-native-flash-message";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "react-native-reanimated";

export { ErrorBoundary } from "expo-router";

SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({
  fade: true,
  duration: 300,
});

export default function RootLayout() {
  const [loaded, error] = useFonts({
    BodyFont: require("../assets/fonts/SF-Pro-Display-Regular.ttf"),
    HeadingFont: require("../assets/fonts/LibreBaskerville-Bold.ttf"),
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

          <Stack.Screen
            name="takedown"
            options={{ headerShown: false, animation: "slide_from_bottom" }}
          />

          <Stack.Screen
            name="info-sheet-takedown"
            options={{
              title: "Takedown Image",
              headerShown: false,
              sheetCornerRadius: 32,
              presentation: "formSheet",
              sheetInitialDetentIndex: 0,
              sheetAllowedDetents: [0.55],
              gestureDirection: "vertical",
              animation: "slide_from_bottom",
            }}
          />

          <Stack.Screen
            name="info-sheet-image"
            options={{
              title: "More info",
              headerShown: false,
              sheetCornerRadius: 32,
              presentation: "formSheet",
              sheetInitialDetentIndex: 0,
              sheetAllowedDetents: [0.75],
              gestureDirection: "vertical",
              animation: "slide_from_bottom",
            }}
          />

          <Stack.Screen
            name="info-sheet-video"
            options={{
              title: "More info",
              headerShown: false,
              sheetCornerRadius: 32,
              presentation: "formSheet",
              sheetInitialDetentIndex: 0,
              sheetAllowedDetents: [0.92],
              gestureDirection: "vertical",
              animation: "slide_from_bottom",
            }}
          />
        </Stack>

        <FlashMessage position="top" />
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
