import type { Order, Stats } from "./orders";

export function computeWithNewAlgorithm(json: string): Stats {
  "worklet";
  const start = performance.now();
  const orders: Order[] = JSON.parse(json);
  const parsed = performance.now();

  // Cộng dồn vào một Map duy nhất, không sao chép.
  const totals = new Map<string, number>();
  for (const order of orders) {
    totals.set(order.customer, (totals.get(order.customer) ?? 0) + order.total);
  }
  const grouped = performance.now();

  // Tạo Collator một lần rồi dùng lại cho mọi lần so sánh.
  const collator = new Intl.Collator("vi");
  const customers = Array.from(totals, ([customer, total]) => ({ customer, total })).sort((a, b) =>
    collator.compare(a.customer, b.customer),
  );
  const sorted = performance.now();

  return {
    customers,
    parseMs: parsed - start,
    groupMs: grouped - parsed,
    sortMs: sorted - grouped,
  };
}
