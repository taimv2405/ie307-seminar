import { StyleSheet, Text, View, type ListRenderItem } from "react-native";

import type { Product } from "./products";

export const CARD_HEIGHT = 104;

function ProductCard({ product }: { product: Product }) {
  return (
    <View style={styles.row}>
      <View style={styles.card}>
        <View style={[styles.image, { backgroundColor: product.color }]}>
          <Text style={styles.initial}>{product.name[0]}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {product.name}
          </Text>
          <Text style={styles.price}>{product.price.toLocaleString("vi")} đ</Text>
          <Text style={styles.detail}>
            ★ {product.rating} · Đã bán {product.sold}
          </Text>
        </View>
      </View>
    </View>
  );
}

export const renderProduct: ListRenderItem<Product> = ({ item }) => <ProductCard product={item} />;

export const productKey = (item: Product) => item.id;

const styles = StyleSheet.create({
  row: { height: CARD_HEIGHT, paddingHorizontal: 16, paddingBottom: 12 },
  card: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
  },
  image: { width: 64, height: 64, alignItems: "center", justifyContent: "center", borderRadius: 8 },
  initial: { fontSize: 24, fontWeight: "700", color: "#111827" },
  info: { flex: 1, gap: 2 },
  name: { fontSize: 16, fontWeight: "600", color: "#111827" },
  price: { fontSize: 15, color: "#B91C1C" },
  detail: { fontSize: 13, color: "#374151" },
});
