export type Product = {
  id: string;
  name: string;
  category: "Điện thoại" | "Laptop" | "Phụ kiện" | "Tai nghe";
  price: number;
  rating: number;
  updatedAt: string;
};

const categories: Product["category"][] = ["Điện thoại", "Laptop", "Phụ kiện", "Tai nghe"];

// 40 sản phẩm giả, tạo cố định để mọi bước đo dùng cùng dữ liệu.
export const products: Product[] = Array.from({ length: 40 }, (_, i) => ({
  id: `p${i + 1}`,
  name: `Sản phẩm ${i + 1}`,
  category: categories[i % categories.length],
  price: 199000 + ((i * 7919) % 30) * 150000,
  rating: 3 + ((i * 37) % 20) / 10,
  updatedAt: new Date(Date.UTC(2026, 11, 1 + (i % 20), 8, i)).toISOString(),
}));
