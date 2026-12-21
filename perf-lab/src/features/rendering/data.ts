export type Category = "Tất cả" | "Điện thoại" | "Laptop" | "Phụ kiện" | "Âm thanh";

export type Product = {
  id: string;
  name: string;
  category: Exclude<Category, "Tất cả">;
  price: number;
  rating: string;
  sold: number;
  discount: number;
  badge: string;
  accent: string;
};

export type RenderTracker = {
  mounted: number;
  measuring: boolean;
  commits: number;
};

export const CATEGORIES: Category[] = [
  "Tất cả",
  "Điện thoại",
  "Laptop",
  "Phụ kiện",
  "Âm thanh",
];

// Chiều cao cố định mỗi dòng = 98 (card) + 10 (marginBottom) = 108px
export const ITEM_HEIGHT = 108;

const PRODUCT_CATEGORIES: Exclude<Category, "Tất cả">[] = [
  "Điện thoại",
  "Laptop",
  "Phụ kiện",
  "Âm thanh",
];

const BRANDS = ["Nova", "Apex", "Velo", "Kite", "Luma", "Zen", "Orbit", "Pulse"];
const MODELS = ["Pro", "Air", "Ultra", "Lite", "Max", "Neo", "Mini", "Studio"];
const BADGES = ["Freeship", "Bán chạy", "Chính hãng", "Mới về"];
const ACCENTS = ["#DBEAFE", "#E0E7FF", "#CCFBF1", "#EDE9FE"];

export const PRODUCTS: Product[] = Array.from({ length: 400 }, (_, index) => {
  const num = index + 1;
  const cat = PRODUCT_CATEGORIES[index % PRODUCT_CATEGORIES.length];
  const brand = BRANDS[index % BRANDS.length];
  const model = MODELS[Math.floor(index / BRANDS.length) % MODELS.length];

  return {
    id: `sp-${num}`,
    name: `${cat} ${brand} ${model} #${num}`,
    category: cat,
    price: 490_000 + (index % 30) * 350_000,
    rating: (4.2 + (index % 8) * 0.1).toFixed(1),
    sold: 50 + (index * 17) % 900,
    discount: 5 + (index % 5) * 5,
    badge: BADGES[index % BADGES.length],
    accent: ACCENTS[index % ACCENTS.length],
  };
});

export function formatVnd(price: number): string {
  return `${price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")} đ`;
}

export function createRenderTracker(): RenderTracker {
  return { mounted: 0, measuring: false, commits: 0 };
}