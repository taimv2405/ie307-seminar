import RefreshCw from "lucide-react-native/icons/refresh-cw";
import TriangleAlert from "lucide-react-native/icons/triangle-alert";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { shortDate } from "../utils/date";

// Có trong barrel nhưng màn hình hiện tại không dùng tới.
export function ErrorState({ at, onRetry }: { at: string; onRetry: () => void }) {
  return (
    <View style={styles.box}>
      <TriangleAlert size={40} color="#E5484D" />
      <Text style={styles.text}>Lỗi lúc {shortDate(at)}</Text>
      <Pressable onPress={onRetry} style={styles.retry}>
        <RefreshCw size={16} color="#fff" />
        <Text style={styles.retryText}>Thử lại</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: "center", padding: 32, gap: 8 },
  text: { color: "#666" },
  retry: { flexDirection: "row", gap: 6, padding: 10, borderRadius: 8, backgroundColor: "#208AEF" },
  retryText: { color: "#fff", fontWeight: "600" },
});
