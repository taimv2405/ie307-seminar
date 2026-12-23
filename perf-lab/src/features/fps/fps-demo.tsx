import type { ComponentType } from "react";
import { Pressable, StyleSheet, Text, View, type FlatList } from "react-native";
import type { AnimatedRef, SharedValue } from "react-native-reanimated";

import type { Product } from "./products";
import { useScrollTest } from "./use-scroll-test";

export type ProductListProps = {
  listRef: AnimatedRef<FlatList<Product>>;
  headerOffset: SharedValue<number>;
};

export function FpsDemo({ ProductList }: { ProductList: ComponentType<ProductListProps> }) {
  const { listRef, headerOffset, running, results, start } = useScrollTest();
  const latest = results[0];

  return (
    <View style={styles.screen}>
      <View style={styles.panel}>
        <Pressable
          style={[styles.button, running && styles.buttonDisabled]}
          onPress={start}
          disabled={running}
          accessibilityRole="button"
        >
          <Text style={styles.buttonLabel}>{running ? "Đang đo…" : "Cuộn tự động 5 giây"}</Text>
        </Pressable>
        {latest ? (
          <View>
            <Text style={styles.metric}>
              Lần {latest.id}: header {latest.headerFps.toFixed(1)} FPS
            </Text>
            <Text style={styles.detail}>
              Danh sách {latest.listFps.toFixed(1)} FPS
            </Text>
          </View>
        ) : (
          <Text style={styles.detail}>Bấm nút để đo, hoặc tự vuốt danh sách để cảm nhận.</Text>
        )}
      </View>
      <View style={styles.demo}>
        <ProductList listRef={listRef} headerOffset={headerOffset} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  panel: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  button: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "#1D4ED8",
  },
  buttonDisabled: { backgroundColor: "#6B7280" },
  buttonLabel: { fontSize: 16, fontWeight: "600", color: "#FFFFFF" },
  metric: { fontSize: 16, color: "#111827", fontVariant: ["tabular-nums"] },
  detail: { fontSize: 14, color: "#374151", fontVariant: ["tabular-nums"] },
  demo: { flex: 1, overflow: "hidden" },
});
