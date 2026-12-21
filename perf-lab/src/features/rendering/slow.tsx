import { useEffect, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  CATEGORIES,
  createRenderTracker,
  formatVnd,
  ITEM_HEIGHT,
  PRODUCTS,
  type Category,
  type Product,
} from "./data";

const slowTracker = createRenderTracker();

type CardProps = {
  item: Product;
  favorites: string[]; // Lỗi thực tế: truyền cả mảng thay vì boolean
  onToggle: (id: string) => void;
};

function ProductCardSlow({ item, favorites, onToggle }: CardProps) {
  const isFavorite = favorites.includes(item.id);

  useEffect(() => {
    slowTracker.mounted += 1;
    return () => {
      slowTracker.mounted -= 1;
    };
  }, []);

  useEffect(() => {
    if (slowTracker.measuring) {
      slowTracker.commits += 1;
    }
  });

  return (
    <View style={styles.card}>
      <View style={[styles.thumb, { backgroundColor: item.accent }]}>
        <Text style={styles.thumbText}>{item.id.toUpperCase()}</Text>
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.badge}>{item.badge}</Text>
          <Text style={styles.meta} numberOfLines={1}>
            ★ {item.rating} · Đã bán {item.sold}
          </Text>
        </View>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatVnd(item.price)}</Text>
          <Text style={styles.discount}>-{item.discount}%</Text>
        </View>
      </View>

      <Pressable
        style={[styles.favBtn, isFavorite && styles.favBtnActive]}
        onPress={() => onToggle(item.id)}
        accessibilityRole="button"
      >
        <Text style={[styles.favText, isFavorite && styles.favTextActive]}>
          {isFavorite ? "Đã thích" : "Thích"}
        </Text>
      </Pressable>
    </View>
  );
}

export function RenderingSlow() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category>("Tất cả");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [stats, setStats] = useState({ mounted: 0, lastCards: 0, lastMs: 0 });
  const startTimeRef = useRef(0);

  // Cập nhật số thẻ đã mount sau lượt render đầu tiên
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setStats((prev) => ({ ...prev, mounted: slowTracker.mounted }));
    });
    return () => cancelAnimationFrame(id);
  }, [search, category]);

  // Đọc số thẻ vừa commit và thời gian cập nhật sau mỗi lần bấm Thích
  useEffect(() => {
    if (!slowTracker.measuring) return;
    const commits = slowTracker.commits;
    slowTracker.measuring = false;
    const start = startTimeRef.current;

    const frameId = requestAnimationFrame(() => {
      setStats({
        mounted: slowTracker.mounted,
        lastCards: commits,
        lastMs: Number((performance.now() - start).toFixed(1)),
      });
    });
    return () => cancelAnimationFrame(frameId);
  }, [favorites]);

  const handleToggle = (id: string) => {
    slowTracker.measuring = true;
    slowTracker.commits = 0;
    startTimeRef.current = performance.now();
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Lọc đồng bộ trực tiếp theo search
  const keyword = search.trim().toLowerCase();
  const filtered = PRODUCTS.filter((item) => {
    const matchCategory = category === "Tất cả" || item.category === category;
    const matchKeyword =
      keyword.length === 0 || item.name.toLowerCase().includes(keyword);
    return matchCategory && matchKeyword;
  });

  return (
    <View style={styles.container}>
      <View style={styles.statsBar}>
        <Text style={styles.statsText}>
          Mount: {stats.mounted}/{filtered.length} thẻ · Đã thích:{" "}
          {favorites.length}
        </Text>
        <Text style={styles.statsHighlight}>
          Lần bấm gần nhất: {stats.lastCards} thẻ render lại · {stats.lastMs} ms
        </Text>
      </View>

      <TextInput
        style={styles.searchInput}
        value={search}
        onChangeText={setSearch}
        placeholder="Tìm trong 400 sản phẩm..."
        placeholderTextColor="#64748B"
      />

      <View style={styles.filterWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContent}
        >
          {CATEGORIES.map((cat) => {
            const active = cat === category;
            return (
              <Pressable
                key={cat}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setCategory(cat)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Lỗi thực tế: ScrollView + .map() + key={index} */}
      <ScrollView contentContainerStyle={styles.listContent}>
        {filtered.map((item, index) => (
          <ProductCardSlow
            key={index}
            item={item}
            favorites={favorites}
            onToggle={handleToggle}
          />
        ))}
      </ScrollView>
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
  searchInput: {
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 12,
    height: 42,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    color: "#0F172A",
  },
  filterWrap: { marginBottom: 10 },
  filterContent: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    gap: 8,
    alignItems: "center",
  },
  chip: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 17,
    backgroundColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
  },
  chipActive: { backgroundColor: "#E11D48" },
  chipText: { fontSize: 13, fontWeight: "600", color: "#334155" },
  chipTextActive: { color: "#FFFFFF" },
  listContent: { paddingHorizontal: 16, paddingBottom: 24 },
  card: {
    height: ITEM_HEIGHT - 10,
    marginBottom: 10,
    padding: 10,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  thumb: {
    width: 62,
    height: 62,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  thumbText: { fontSize: 11, fontWeight: "700", color: "#1E293B" },
  info: { flex: 1, gap: 4 },
  name: { fontSize: 14, fontWeight: "700", color: "#0F172A" },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  badge: {
    fontSize: 11,
    fontWeight: "600",
    color: "#1D4ED8",
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  meta: { flexShrink: 1, fontSize: 12, color: "#64748B" },
  priceRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  price: { fontSize: 14, fontWeight: "700", color: "#0F172A" },
  discount: { fontSize: 11, fontWeight: "700", color: "#E11D48" },
  favBtn: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#F1F5F9",
    minWidth: 74,
    alignItems: "center",
  },
  favBtnActive: { backgroundColor: "#E11D48" },
  favText: { fontSize: 12, fontWeight: "700", color: "#334155" },
  favTextActive: { color: "#FFFFFF" },
});
