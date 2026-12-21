import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { StatsDemo } from "./stats-demo";
import { computeWithOldAlgorithm } from "./stats-legacy";
import { computeWithNewAlgorithm } from "./stats-modern";
import { runOnWorker } from "./stats-worker";

// Tối ưu gồm hai thay đổi. Mức 1 giữ thuật toán của bản chậm và chỉ đổi nơi chạy,
// để thấy riêng tác dụng của thread riêng.
const levels = [
  {
    label: "1. Chỉ đổi thread",
    compute: (json: string) => runOnWorker(computeWithOldAlgorithm, json),
  },
  {
    label: "2. Đổi thread + thuật toán",
    compute: (json: string) => runOnWorker(computeWithNewAlgorithm, json),
  },
];

export function RuntimeOptimized() {
  const [index, setIndex] = useState(levels.length - 1);

  return (
    <View style={styles.screen}>
      <Text style={styles.caption}>Mức tối ưu</Text>
      <View style={styles.options}>
        {levels.map(({ label }, position) => {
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
      <StatsDemo key={index} compute={levels[index].compute} />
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
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#9CA3AF",
    borderRadius: 8,
  },
  optionSelected: { borderColor: "#1D4ED8", backgroundColor: "#DBEAFE" },
  label: { fontSize: 14, fontWeight: "600", textAlign: "center", color: "#374151" },
  labelSelected: { color: "#1D4ED8" },
});
