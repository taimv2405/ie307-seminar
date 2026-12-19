import { useState, type ComponentType } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Mode = "slow" | "optimized";

const modes: { value: Mode; label: string }[] = [
  { value: "slow", label: "Chậm" },
  { value: "optimized", label: "Tối ưu" },
];

type Props = {
  Slow: ComponentType;
  Optimized: ComponentType;
};

export function DemoScreen({ Slow, Optimized }: Props) {
  const [mode, setMode] = useState<Mode | null>(null);

  return (
    <View style={styles.screen}>
      <View style={styles.toggle}>
        {modes.map(({ value, label }) => {
          const selected = mode === value;
          return (
            <Pressable
              key={value}
              style={[styles.option, selected && styles.optionSelected]}
              onPress={() => setMode(value)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
            >
              <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.body}>
        {mode === null && <Text style={styles.hint}>Chọn một bản để chạy</Text>}
        {mode === "slow" && <Slow />}
        {mode === "optimized" && <Optimized />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF" },
  toggle: {
    flexDirection: "row",
    margin: 16,
    padding: 4,
    borderRadius: 10,
    backgroundColor: "#E5E7EB",
  },
  option: { flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center", borderRadius: 8 },
  optionSelected: { backgroundColor: "#1D4ED8" },
  label: { fontSize: 16, fontWeight: "600", color: "#374151" },
  labelSelected: { color: "#FFFFFF" },
  body: { flex: 1 },
  hint: { padding: 16, fontSize: 16, textAlign: "center", color: "#4B5563" },
});
