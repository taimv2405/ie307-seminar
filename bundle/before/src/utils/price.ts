// 1990000 -> "1.990.000 đ"
export function formatPrice(value: number): string {
  return `${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} đ`;
}
