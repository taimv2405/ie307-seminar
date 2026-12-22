import { Image } from "expo-image";
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import {
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
  type ScaledSize,
} from "react-native";

import {
  MEMORY_ITEM_HEIGHT,
  PAGE_SIZE,
  PHOTO_POSTS,
  type PhotoPost,
} from "./data";

type CacheMeta = {
  id: string;
  title: string;
  viewedAt: number;
};

// Tối ưu 1: Bounded Cache giới hạn tối đa 10 mục metadata gọn nhẹ
const MAX_CACHE_SIZE = 10;
const boundedHistoryCache = new Map<string, CacheMeta>();
let activeSubscriptions = 0;

function recordBoundedHistory(post: PhotoPost) {
  if (boundedHistoryCache.has(post.id)) {
    boundedHistoryCache.delete(post.id);
  } else if (boundedHistoryCache.size >= MAX_CACHE_SIZE) {
    const oldestKey = boundedHistoryCache.keys().next().value;
    if (oldestKey !== undefined) {
      boundedHistoryCache.delete(oldestKey);
    }
  }
  boundedHistoryCache.set(post.id, {
    id: post.id,
    title: post.title,
    viewedAt: Date.now(),
  });
}

type CardProps = {
  item: PhotoPost;
  onPress: (post: PhotoPost) => void;
};

const PhotoCardOptimized = memo(function PhotoCardOptimized({
  item,
  onPress,
}: CardProps) {
  return (
    <Pressable
      style={styles.card}
      onPress={() => onPress(item)}
      accessibilityRole="button"
    >
      <Image
        source={{ uri: item.thumbImageUrl }}
        style={styles.thumb}
        contentFit="cover"
        cachePolicy="memory-disk"
        recyclingKey={item.id}
        transition={150}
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
  );
});

type ModalProps = {
  post: PhotoPost;
  onClose: () => void;
  onMetricsUpdate: () => void;
};

function OptimizedDetailModal({ post, onClose, onMetricsUpdate }: ModalProps) {
  const [elapsedSec, setElapsedSec] = useState(0);
  const [screenWidth, setScreenWidth] = useState(() =>
    Math.round(Dimensions.get("window").width),
  );

  useEffect(() => {
    activeSubscriptions += 2;
    const mountFrame = requestAnimationFrame(onMetricsUpdate);

    const timerId = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);

    const subscription = Dimensions.addEventListener(
      "change",
      ({ window }: { window: ScaledSize }) => {
        setScreenWidth(Math.round(window.width));
      },
    );

    // Tối ưu 2: Dọn dẹp đầy đủ timer & listener khi unmount
    return () => {
      cancelAnimationFrame(mountFrame);
      clearInterval(timerId);
      subscription.remove();
      activeSubscriptions = Math.max(0, activeSubscriptions - 2);
      requestAnimationFrame(onMetricsUpdate);
    };
  }, [post.id, onMetricsUpdate]);

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <Image
            source={{ uri: post.thumbImageUrl }}
            style={styles.modalImage}
            contentFit="cover"
            cachePolicy="memory-disk"
            recyclingKey={`modal-${post.id}`}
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

const keyExtractor = (item: PhotoPost) => item.id;

const getItemLayout = (
  _data: ArrayLike<PhotoPost> | null | undefined,
  index: number,
) => ({
  length: MEMORY_ITEM_HEIGHT,
  offset: MEMORY_ITEM_HEIGHT * index,
  index,
});

export function MemoryOptimized() {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedPost, setSelectedPost] = useState<PhotoPost | null>(null);
  const [openCount, setOpenCount] = useState(0);
  const [metrics, setMetrics] = useState({
    active: activeSubscriptions,
    cacheSize: boundedHistoryCache.size,
  });

  // Tối ưu 3: Lazy Loading dữ liệu từng trang (15 → 30 → 45 → 60)
  const visiblePosts = useMemo(
    () => PHOTO_POSTS.slice(0, visibleCount),
    [visibleCount],
  );

  const handleLoadMore = useCallback(() => {
    setVisibleCount((prev) =>
      prev < PHOTO_POSTS.length
        ? Math.min(prev + PAGE_SIZE, PHOTO_POSTS.length)
        : prev,
    );
  }, []);

  const syncMetrics = useCallback(() => {
    setMetrics({
      active: activeSubscriptions,
      cacheSize: boundedHistoryCache.size,
    });
  }, []);

  const handleOpenPost = useCallback((post: PhotoPost) => {
    recordBoundedHistory(post);
    setOpenCount((prev) => prev + 1);
    setSelectedPost(post);
    setMetrics({
      active: activeSubscriptions,
      cacheSize: boundedHistoryCache.size,
    });
  }, []);

  const handleClosePost = useCallback(() => {
    setSelectedPost(null);
  }, []);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<PhotoPost>) => (
      <PhotoCardOptimized item={item} onPress={handleOpenPost} />
    ),
    [handleOpenPost],
  );

  return (
    <View style={styles.container}>
      <View style={styles.statsBar}>
        <Text style={styles.statsText}>
          Đã nạp: {visiblePosts.length}/{PHOTO_POSTS.length} bài (Lazy) · Đã mở:{" "}
          {openCount} lần
        </Text>
        <Text style={styles.statsHighlight}>
          Timer/Listener còn sống: {metrics.active} · Bounded Cache:{" "}
          {metrics.cacheSize}/{MAX_CACHE_SIZE}
        </Text>
      </View>

      <FlatList
        data={visiblePosts}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={3}
        removeClippedSubviews
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
        ListFooterComponent={
          <Text style={styles.footerHint}>
            {visiblePosts.length < PHOTO_POSTS.length
              ? `Cuộn tiếp để tải thêm (+${PAGE_SIZE} bài)...`
              : `Đã tải đủ ${PHOTO_POSTS.length}/${PHOTO_POSTS.length} bài`}
          </Text>
        }
        contentContainerStyle={styles.listContent}
      />

      {/* Lazy Mount: chỉ khởi tạo Modal khi người dùng bấm mở bài viết */}
      {selectedPost !== null && (
        <OptimizedDetailModal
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
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#6EE7B7",
  },
  statsText: { fontSize: 12, fontWeight: "600", color: "#065F46" },
  statsHighlight: { fontSize: 12, fontWeight: "700", color: "#059669", marginTop: 2 },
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
    backgroundColor: "#D1FAE5",
  },
  info: { flex: 1, gap: 4 },
  title: { fontSize: 14, fontWeight: "700", color: "#0F172A" },
  author: { fontSize: 12, color: "#64748B" },
  cta: { fontSize: 12, fontWeight: "600", color: "#059669", marginTop: 2 },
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
    backgroundColor: "#D1FAE5",
  },
  modalTitle: { fontSize: 16, fontWeight: "700", color: "#0F172A" },
  modalSummary: { fontSize: 13, color: "#334155", lineHeight: 19 },
  modalMeta: { fontSize: 12, fontWeight: "600", color: "#047857" },
  closeBtn: {
    marginTop: 4,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: "#059669",
    alignItems: "center",
  },
  closeBtnText: { fontSize: 14, fontWeight: "700", color: "#FFFFFF" },
  footerHint: {
    textAlign: "center",
    paddingVertical: 12,
    fontSize: 12,
    fontWeight: "600",
    color: "#047857",
  },
});