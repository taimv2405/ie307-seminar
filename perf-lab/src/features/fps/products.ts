export type Product = { id: string; name: string; price: number; rating: string; sold: number; color: string };

export const PRODUCT_COUNT = 100;

const kinds = ["Áo thun", "Quần jean", "Giày chạy bộ", "Balo", "Tai nghe", "Bàn phím", "Đồng hồ", "Bình nước"];
const styles = ["cổ điển", "thể thao", "tối giản", "cao cấp", "mùa hè"];
const colors = ["#FCA5A5", "#FCD34D", "#86EFAC", "#93C5FD", "#C4B5FD", "#F9A8D4"];

// Seed cố định nên hai bản luôn hiển thị cùng một danh sách.
function createProducts(): Product[] {
  let seed = 307;
  const random = (max: number) => {
    seed = (seed * 48271) % 2147483647;
    return seed % max;
  };

  return Array.from({ length: PRODUCT_COUNT }, (_, index) => ({
    id: String(index + 1),
    name: `${kinds[random(kinds.length)]} ${styles[random(styles.length)]}`,
    price: (random(90) + 10) * 10_000,
    rating: (3.5 + random(16) / 10).toFixed(1),
    sold: random(2_000),
    color: colors[random(colors.length)],
  }));
}

export const products = createProducts();
