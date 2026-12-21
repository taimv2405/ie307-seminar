import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";

// Heavy static imports at top-level — all execute at bundle load (baseline heavy)
import "react-native-reanimated";
import "expo-image";
import "expo-font";
import "expo-constants";
// A1: expo-device import is requested after the TTI proxy via deferredImports.ts.
import "expo-linking";
import "expo-web-browser";
import "expo-status-bar";
import "expo-system-ui";
import "expo-symbols";
import "react-native-gesture-handler";
import "react-native-screens";
import "react-native-safe-area-context";

SplashScreen.preventAutoHideAsync();

// Heavy sync computation at module level (runs during bundle execution)
const heavyComputationResult = (() => {
  let sum = 0;
  for (let i = 0; i < 500000; i++) {
    sum += Math.sqrt(i) * Math.sin(i);
  }
  return sum;
})();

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
