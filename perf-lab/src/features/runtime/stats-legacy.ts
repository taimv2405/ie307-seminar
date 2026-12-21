import type { Order, Stats } from "./orders";

// Thuật toán cũ. Có directive "worklet" để chạy được cả trên JS thread lẫn thread riêng.
export function computeWithOldAlgorithm(json: string): Stats {
  "worklet";
  const start = performance.now();
  const orders: Order[] = JSON.parse(json);
  const parsed = performance.now();

  // Reduce kiểu immutable: mỗi đơn hàng sao chép lại toàn bộ object đã gom.
  // https://biomejs.dev/linter/rules/no-accumulating-spread
  const totals = orders.reduce<Record<string, number>>(
    (acc, order) => ({ ...acc, [order.customer]: (acc[order.customer] ?? 0) + order.total }),
    {},
  );
  const grouped = performance.now();

  // localeCompare xử lý locale lại ở từng lần so sánh.
  // https://github.com/facebook/hermes/issues/867
  const customers = Object.entries(totals)
    .map(([customer, total]) => ({ customer, total }))
    .sort((a, b) => a.customer.localeCompare(b.customer, "vi"));
  const sorted = performance.now();

  return {
    customers,
    parseMs: parsed - start,
    groupMs: grouped - parsed,
    sortMs: sorted - grouped,
  };
}

// Tài liệu React Native khuyên bọc việc nặng trong requestAnimationFrame để nút kịp phản hồi.
// Việc nặng chỉ bị dời lại, sau đó vẫn chặn JS thread.
// https://reactnative.dev/docs/performance
export function runOnJsThread(json: string): Promise<Stats> {
  return new Promise((resolve, reject) => {
    requestAnimationFrame(() => {
      try {
        resolve(computeWithOldAlgorithm(json));
      } catch (error) {
        reject(error);
      }
    });
  });
}
