import { useEffect, useState } from "react";
import {
  Dimensions,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScaledSize,
} from "react-native";

import { MEMORY_ITEM_HEIGHT, PHOTO_POSTS, type PhotoPost } from "./data";

type HistoryRecord = {
  openedAt: number;
  post: PhotoPost;
  sessionNotes: string[];
};

// Lỗi thực tế 1: Cache toàn cục không giới hạn kích thước
const unboundedHistoryCache: HistoryRecord[] = [];
let leakedSubscriptions = 0;

type ModalProps = {
  post: PhotoPost;
  onClose: () => void;
  onMetricsUpdate: () => void;
};

function SlowDetailModal({ post, onClose, onMetricsUpdate }: ModalProps) {
  const [elapsedSec, setElapsedSec] = useState(0);
  const [screenWidth, setScreenWidth] = useState(() =>
    Math.round(Dimensions.get("window").width)
  );

  useEffect(() => {
    // Tạo bản ghi lịch sử giữ tham chiếu dữ liệu phiên xem
    const sessionNotes: string[] = Array.from(
      { length: 200 },
      (_, idx) => `${post.id}-${post.title}-note-${idx}-${post.summary}`
    );
    unboundedHistoryCache.push({
      openedAt: Date.now(),
      post: { ...post },
      sessionNotes,
    });

    // Lỗi thực tế 2: Mở timer & listener nhưng QUÊN return () => cleanup!
    // Lưu ý: ESLint không hề báo lỗi cho thiếu sót này.
    leakedSubscriptions += 2;
    const frameId = requestAnimationFrame(onMetricsUpdate);

    setInterval(() => {
      sessionNotes.push(`tick-${Date.now()}-${post.location}`);
      setElapsedSec((prev) => prev + 1);
    }, 1000);

    Dimensions.addEventListener("change", ({ window }: { window: ScaledSize }) => {
      setScreenWidth(Math.round(window.width));
    });

    return () => {
      cancelAnimationFrame(frameId);
      // Cố tình thiếu clearInterval(...) và subscription.remove()
      // để tái hiện đúng lỗi Memory Leak thường gặp.
    };
  }, [post, onMetricsUpdate]);

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <Image
            source={{ uri: post.fullImageUrl }}
            style={styles.modalImage}
            resizeMode="cover"
          />
          <Text style={styles.modalTitle}>{post.title}</Text>
          <Text style={styles.modalSummary}>{post.summary}</Text>
          <Text style={styles.modalMeta}>
            Đang xem: {elapsedSec}s · Chiều rộng màn: {screenWidth}dp
          </Text>
          <Pressable style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeBtnText}>Đóng chi tiết</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

export function MemorySlow() {
  const [selectedPost, setSelectedPost] = useState<PhotoPost | null>(null);
  const [openCount, setOpenCount] = useState(0);
  const [metrics, setMetrics] = useState({
    leaked: leakedSubscriptions,
    cacheSize: unboundedHistoryCache.length,
  });

  const syncMetrics = () => {
    setMetrics({
      leaked: leakedSubscriptions,
      cacheSize: unboundedHistoryCache.length,
    });
  };

  const handleOpenPost = (post: PhotoPost) => {
    setOpenCount((prev) => prev + 1);
    setSelectedPost(post);
  };

  const handleClosePost = () => {
    setSelectedPost(null);
    requestAnimationFrame(syncMetrics);
  };

  return (
    <View style={styles.container}>
      <View style={styles.statsBar}>
        <Text style={styles.statsText}>
          Đã mở chi tiết: {openCount} lần · Ảnh: 60 tấm gốc 1600×1200
          (ScrollView)
        </Text>
        <Text style={styles.statsHighlight}>
          Timer/Listener còn sống: {metrics.leaked} · Cache global:{" "}
          {metrics.cacheSize} bản sao
        </Text>
      </View>

      {/* Lỗi thực tế 3: ScrollView + .map() + Core <Image> tải 60 ảnh gốc */}
      <ScrollView contentContainerStyle={styles.listContent}>
        {PHOTO_POSTS.map((item) => (
          <Pressable
            key={item.id}
            style={styles.card}
            onPress={() => handleOpenPost(item)}
            accessibilityRole="button"
          >
            <Image
              source={{ uri: item.fullImageUrl }}
              style={styles.thumb}
              resizeMode="cover"
            />
            <View style={styles.info}>
              <Text style={styles.title} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.author}>
                {item.location} · {item.author}
              </Text>
              <Text style={styles.cta}>Chạm để xem chi tiết →</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>

      {selectedPost !== null && (
        <SlowDetailModal
          post={selectedPost}
          onClose={handleClosePost}
          onMetricsUpdate={syncMetrics}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  statsBar: {
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#FFF1F2",
    borderWidth: 1,
    borderColor: "#FDA4AF",
  },
  statsText: { fontSize: 12, fontWeight: "600", color: "#881337" },
  statsHighlight: {
    fontSize: 12,
    fontWeight: "700",
    color: "#E11D48",
    marginTop: 2,
  },
  listContent: { paddingHorizontal: 16, paddingBottom: 24 },
  card: {
    height: MEMORY_ITEM_HEIGHT - 10,
    marginBottom: 10,
    padding: 8,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  thumb: {
    width: 112,
    height: 84,
    borderRadius: 8,
    backgroundColor: "#E2E8F0",
  },
  info: { flex: 1, gap: 4 },
  title: { fontSize: 14, fontWeight: "700", color: "#0F172A" },
  author: { fontSize: 12, color: "#64748B" },
  cta: { fontSize: 12, fontWeight: "600", color: "#E11D48", marginTop: 2 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    padding: 14,
    gap: 10,
  },
  modalImage: {
    width: "100%",
    height: 190,
    borderRadius: 10,
    backgroundColor: "#E2E8F0",
  },
  modalTitle: { fontSize: 16, fontWeight: "700", color: "#0F172A" },
  modalSummary: { fontSize: 13, color: "#334155", lineHeight: 19 },
  modalMeta: { fontSize: 12, fontWeight: "600", color: "#BE123C" },
  closeBtn: {
    marginTop: 4,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: "#E11D48",
    alignItems: "center",
  },
  closeBtnText: { fontSize: 14, fontWeight: "700", color: "#FFFFFF" },
});
