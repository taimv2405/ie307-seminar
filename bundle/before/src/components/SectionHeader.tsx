import { StyleSheet, Text, View } from "react-native";
import { formatPrice } from "../utils/price";

export function SectionHeader({ title, count, total }: { title: string; count: number; total: number }) {
  return (
    <View style={styles.header}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.sub}>
        {count} sản phẩm · {formatPrice(total)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4, backgroundColor: "#F2F4F7" },
  title: { fontSize: 18, fontWeight: "700" },
  sub: { fontSize: 12, color: "#666" },
});
