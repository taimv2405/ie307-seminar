import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";

// Heavy static imports at top-level — all execute at bundle load (baseline heavy)
import "react-native-reanimated";
import "expo-image";
import "expo-font";
import "expo-constants";
import "expo-device";
import "expo-linking";
import "expo-web-browser";
import "expo-status-bar";
import "expo-system-ui";
import "expo-symbols";
import "react-native-gesture-handler";
import "react-native-screens";
import "react-native-safe-area-context";

SplashScreen.preventAutoHideAsync();

// Heavy computation is scheduled after TTI by the index screen (A2 technique).

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="index" options={{ presentation: "modal" }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
