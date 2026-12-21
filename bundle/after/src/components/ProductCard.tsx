import Heart from "lucide-react-native/icons/heart";
import ShoppingCart from "lucide-react-native/icons/shopping-cart";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Product } from "../data/products";
import { fromNow } from "../utils/date";
import { PriceTag } from "./PriceTag";
import { RatingStars } from "./RatingStars";

export function ProductCard({ product }: { product: Product }) {
  return (
    <View style={styles.card}>
      <View style={styles.info}>
        <Text style={styles.name}>{product.name}</Text>
        <PriceTag value={product.price} />
        <View style={styles.meta}>
          <RatingStars value={product.rating} />
          <Text style={styles.updated}>Cập nhật {fromNow(product.updatedAt)}</Text>
        </View>
      </View>
      <View style={styles.actions}>
        <Pressable accessibilityLabel="Yêu thích" hitSlop={8}>
          <Heart size={20} color="#E5484D" />
        </Pressable>
        <Pressable accessibilityLabel="Thêm vào giỏ" hitSlop={8}>
          <ShoppingCart size={20} color="#208AEF" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    backgroundColor: "#fff",
  },
  info: { flex: 1, gap: 4 },
  name: { fontSize: 16, fontWeight: "600" },
  meta: { flexDirection: "row", gap: 12, alignItems: "center" },
  updated: { fontSize: 12, color: "#888" },
  actions: { justifyContent: "space-between", alignItems: "center", paddingLeft: 12 },
});
