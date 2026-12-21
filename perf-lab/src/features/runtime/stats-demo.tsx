import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { createOrdersJson, ORDER_COUNT, type Stats } from "./orders";
import { startStallMonitor } from "./stall-monitor";
import { waitForWorker } from "./stats-worker";

type Run = { id: number; totalMs: number; stallMs: number; stats: Stats };

type Props = { compute: (json: string) => Promise<Stats> };

const ms = (value: number) => `${value.toFixed(1)} ms`;

// Đồng hồ chạy bằng JS: đứng lại nghĩa là JS thread đang bị chặn.
function JsClock() {
  const [ticks, setTicks] = useState(0);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setTicks((value) => value + 1), 100);
    return () => clearInterval(timer);
  }, [running]);

  const restart = () => {
    setTicks(0);
    setRunning(true);
  };

  return (
    <View style={styles.clockRow}>
      <Text style={styles.clock}>Đồng hồ JS: {(ticks / 10).toFixed(1)} s</Text>
      <View style={styles.clockActions}>
        <Pressable
          style={[styles.clockButton, styles.clockToggle]}
          onPress={() => setRunning((value) => !value)}
          accessibilityRole="button"
        >
          <Text style={styles.clockButtonLabel}>{running ? "Dừng" : "Tiếp tục"}</Text>
        </Pressable>
        <Pressable style={styles.clockButton} onPress={restart} accessibilityRole="button">
          <Text style={styles.clockButtonLabel}>Chạy từ đầu</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function StatsDemo({ compute }: Props) {
  const [json] = useState(createOrdersJson);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [runs, setRuns] = useState<Run[]>([]);

  const handlePress = async () => {
    setRunning(true);
    setError(null);
    await waitForWorker();
    const stopMonitor = startStallMonitor();
    const start = performance.now();
    try {
      const stats = await compute(json);
      const totalMs = performance.now() - start;
      const stallMs = stopMonitor();
      setRuns((previous) => [{ id: previous.length + 1, totalMs, stallMs, stats }, ...previous]);
    } catch (cause) {
      stopMonitor();
      setError(cause instanceof Error ? cause.message : String(cause));
    }
    setRunning(false);
  };

  const latest = runs[0];

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <JsClock />
      <Pressable
        style={[styles.button, running && styles.buttonDisabled]}
        onPress={handlePress}
        disabled={running}
        accessibilityRole="button"
      >
        <Text style={styles.buttonLabel}>
          {running ? "Đang xử lý…" : `Thống kê ${ORDER_COUNT.toLocaleString("vi")} đơn hàng`}
        </Text>
      </Pressable>
      {error !== null && <Text style={styles.error}>Lỗi: {error}</Text>}

      {latest && (
        <View style={styles.card}>
          <Text style={styles.heading}>Lần {latest.id}</Text>
          <Text style={styles.metric}>Tổng thời gian: {ms(latest.totalMs)}</Text>
          <Text style={styles.metric}>JS bị chặn lâu nhất: {ms(latest.stallMs)}</Text>
          <Text style={styles.detail}>
            Parse {ms(latest.stats.parseMs)} · Gom nhóm {ms(latest.stats.groupMs)} · Sắp xếp{" "}
            {ms(latest.stats.sortMs)}
          </Text>
        </View>
      )}

      {latest && (
        <View style={styles.card}>
          <Text style={styles.heading}>
            {latest.stats.customers.length} khách, tổng{" "}
            {latest.stats.customers.reduce((sum, item) => sum + item.total, 0).toLocaleString("vi")} đ
          </Text>
          {latest.stats.customers.slice(0, 5).map((item) => (
            <Text key={item.customer} style={styles.detail}>
              {item.customer}: {item.total.toLocaleString("vi")} đ
            </Text>
          ))}
        </View>
      )}

      {runs.length > 1 && (
        <View style={styles.card}>
          <Text style={styles.heading}>Các lần chạy (tổng / JS bị chặn)</Text>
          {runs.map((run) => (
            <Text key={run.id} style={styles.detail}>
              Lần {run.id}: {ms(run.totalMs)} / {ms(run.stallMs)}
            </Text>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12 },
  clock: { fontSize: 20, fontWeight: "600", color: "#111827", fontVariant: ["tabular-nums"] },
  clockRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  clockActions: { flexDirection: "row", gap: 8 },
  clockButton: {
    minHeight: 44,
    paddingHorizontal: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#9CA3AF",
    borderRadius: 8,
  },
  clockToggle: { minWidth: 76 },
  clockButtonLabel: { fontSize: 14, fontWeight: "600", color: "#374151" },
  button: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "#1D4ED8",
  },
  buttonDisabled: { backgroundColor: "#6B7280" },
  buttonLabel: { fontSize: 16, fontWeight: "600", color: "#FFFFFF" },
  error: { fontSize: 16, color: "#B91C1C" },
  card: { padding: 16, gap: 4, borderRadius: 12, backgroundColor: "#F3F4F6" },
  heading: { fontSize: 16, fontWeight: "600", color: "#111827" },
  metric: { fontSize: 16, color: "#111827", fontVariant: ["tabular-nums"] },
  detail: { fontSize: 14, color: "#374151", fontVariant: ["tabular-nums"] },
});
