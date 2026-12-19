import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Perf Lab" }} />
      <Stack.Screen name="rendering" options={{ title: "Rendering" }} />
      <Stack.Screen name="fps" options={{ title: "FPS" }} />
      <Stack.Screen name="memory" options={{ title: "Memory" }} />
      <Stack.Screen name="runtime" options={{ title: "Runtime" }} />
    </Stack>
  );
}
