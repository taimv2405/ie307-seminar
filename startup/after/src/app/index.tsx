import { useEffect, useRef, useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { executeDeferredImports } from "../perf/deferredImports";

const ITEM_COUNT = 500;
const ROW_HEIGHT = 60;

const generateHeavyData = () => {
  const data = [];
  for (let i = 0; i < ITEM_COUNT; i++) {
    data.push({
      id: i,
      title: `Item ${i}`,
      subtitle: `Heavy item ${i} with some long text to make rendering slower and measure layout`,
      value: Math.random() * 1000,
      nested: Array.from({ length: 10 }, (_, j) => `nested-${i}-${j}`),
    });
  }
  return data;
};

const HEAVY_DATA = generateHeavyData();

function HeavyItem({ item }: { item: typeof HEAVY_DATA[0] }) {
  return (
    <View style={styles.itemContainer}>
      <View style={styles.itemLeft}>
        <Text style={styles.itemTitle}>{item.title}</Text>
        <Text style={styles.itemSubtitle}>{item.subtitle}</Text>
        <View style={styles.nestedContainer}>
          {item.nested.map((n, idx) => (
            <Text key={idx} style={styles.nestedText}>
              {n}
            </Text>
          ))}
        </View>
      </View>
      <View style={styles.itemRight}>
        <Text style={styles.itemValue}>{item.value.toFixed(2)}</Text>
      </View>
    </View>
  );
}

export default function Index() {
  const loggedFirstLayout = useRef(false);
  const loggedTTI = useRef(false);
  const scheduleTTI = useRef<(() => void) | null>(null);
  const [data] = useState(HEAVY_DATA);

  useEffect(() => {
    let handle: ReturnType<typeof setTimeout> | undefined;

    // TTI proxy: the mount effect and first layout must both have occurred,
    // then a JS timer must run. This does not prove actual UI interactivity.
    const schedule = () => {
      if (!loggedFirstLayout.current || loggedTTI.current || handle !== undefined) {
        return;
      }

      handle = setTimeout(() => {
        handle = undefined;
        if (!loggedTTI.current) {
          loggedTTI.current = true;
          console.log("[PERF] TTI");
          // Execute deferred imports after TTI marker
          void executeDeferredImports();
        }
      }, 0);
    };

    scheduleTTI.current = schedule;
    schedule(); // Handles layout arriving before this effect.

    return () => {
      scheduleTTI.current = null;
      if (handle !== undefined) {
        clearTimeout(handle);
      }
    };
  }, []);

  return (
    <View style={styles.container} onLayout={() => {
      if (!loggedFirstLayout.current) {
        loggedFirstLayout.current = true;
        console.log("[PERF] TTFR");
        scheduleTTI.current?.(); // Handles layout arriving after the effect.
      }
    }}>
      <FlatList
        data={data}
        renderItem={({ item }) => <HeavyItem item={item} />}
        keyExtractor={(item) => String(item.id)}
        getItemLayout={(_, index) => ({
          length: ROW_HEIGHT,
          offset: ROW_HEIGHT * index,
          index,
        })}
        initialNumToRender={50}
        maxToRenderPerBatch={20}
        windowSize={10}
        removeClippedSubviews={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  itemContainer: {
    flexDirection: "row",
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    alignItems: "center",
  },
  itemLeft: {
    flex: 1,
  },
  itemRight: {
    paddingLeft: 16,
    alignItems: "flex-end",
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111",
  },
  itemSubtitle: {
    fontSize: 13,
    color: "#666",
    marginTop: 2,
  },
  itemValue: {
    fontSize: 14,
    fontWeight: "500",
    color: "#208AEF",
  },
  nestedContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 4,
    gap: 4,
  },
  nestedText: {
    fontSize: 11,
    color: "#999",
    backgroundColor: "#f5f5f5",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
});
