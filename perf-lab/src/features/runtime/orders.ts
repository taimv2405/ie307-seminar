export type Order = { id: number; customer: string; total: number };

export type CustomerTotal = { customer: string; total: number };

export type Stats = {
  customers: CustomerTotal[];
  parseMs: number;
  groupMs: number;
  sortMs: number;
};

export const ORDER_COUNT = 5_000;

const lastNames = ["Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Đặng", "Bùi", "Đỗ", "Võ", "Ân"];
const middleNames = ["Văn", "Thị", "Minh", "Đức", "Ánh"];
const firstNames = ["An", "Bình", "Châu", "Dũng", "Đạt", "Hà", "Khánh", "Linh", "Phúc", "Yến"];

// Giả lập nội dung API trả về. Seed cố định nên hai bản luôn nhận cùng dữ liệu.
export function createOrdersJson(): string {
  let seed = 307;
  const random = (max: number) => {
    seed = (seed * 48271) % 2147483647;
    return seed % max;
  };

  const orders: Order[] = [];
  for (let id = 1; id <= ORDER_COUNT; id++) {
    const customer = `${lastNames[random(10)]} ${middleNames[random(5)]} ${firstNames[random(10)]}`;
    orders.push({ id, customer, total: (random(500) + 1) * 1000 });
  }
  return JSON.stringify(orders);
}
