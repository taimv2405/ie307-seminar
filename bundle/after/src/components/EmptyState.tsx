import PackageOpen from "lucide-react-native/icons/package-open";
import { StyleSheet, Text, View } from "react-native";

// Có trong barrel nhưng màn hình hiện tại không dùng tới.
export function EmptyState({ message }: { message: string }) {
  return (
    <View style={styles.box}>
      <PackageOpen size={40} color="#999" />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: "center", padding: 32, gap: 8 },
  text: { color: "#666" },
});
