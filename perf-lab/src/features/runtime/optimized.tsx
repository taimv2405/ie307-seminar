import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { StatsDemo } from "./stats-demo";
import { computeWithOldAlgorithm } from "./stats-legacy";
import { computeWithNewAlgorithm } from "./stats-modern";
import { runOnWorker } from "./stats-worker";

// Bản "Thuật toán cũ" chỉ đổi nơi chạy, để thấy riêng tác dụng của thread riêng.
const variants = [
  {
    label: "Thuật toán mới",
    compute: (json: string) => runOnWorker(computeWithNewAlgorithm, json),
  },
  {
    label: "Thuật toán cũ",
    compute: (json: string) => runOnWorker(computeWithOldAlgorithm, json),
  },
];

export function RuntimeOptimized() {
  const [index, setIndex] = useState(0);

  return (
    <View style={styles.screen}>
      <Text style={styles.caption}>Chạy ở thread riêng</Text>
      <View style={styles.options}>
        {variants.map(({ label }, position) => {
          const selected = position === index;
          return (
            <Pressable
              key={label}
              style={[styles.option, selected && styles.optionSelected]}
              onPress={() => setIndex(position)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
            >
              <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
      <StatsDemo key={index} compute={variants[index].compute} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  caption: { paddingHorizontal: 16, fontSize: 14, color: "#374151" },
  options: { flexDirection: "row", gap: 8, paddingHorizontal: 16, paddingTop: 8 },
  option: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#9CA3AF",
    borderRadius: 8,
  },
  optionSelected: { borderColor: "#1D4ED8", backgroundColor: "#DBEAFE" },
  label: { fontSize: 15, fontWeight: "600", color: "#374151" },
  labelSelected: { color: "#1D4ED8" },
});
