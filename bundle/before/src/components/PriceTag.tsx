import { StyleSheet, Text } from "react-native";
import { formatPrice } from "../utils/price";

export function PriceTag({ value }: { value: number }) {
  return <Text style={styles.price}>{formatPrice(value)}</Text>;
}

const styles = StyleSheet.create({
  price: { fontSize: 15, fontWeight: "700", color: "#208AEF" },
});
