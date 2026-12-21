import Star from "lucide-react-native/icons/star";
import { StyleSheet, Text, View } from "react-native";

export function RatingStars({ value }: { value: number }) {
  return (
    <View style={styles.row}>
      <Star size={14} color="#F5A524" fill="#F5A524" />
      <Text style={styles.text}>{value.toFixed(1)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 4 },
  text: { fontSize: 13, color: "#555" },
});
