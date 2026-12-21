import groupBy from "lodash/groupBy";
import orderBy from "lodash/orderBy";
import sortBy from "lodash/sortBy";
import sumBy from "lodash/sumBy";
import type { Product } from "../data/products";

export type Section = { title: string; total: number; data: Product[] };

// Nhóm theo danh mục, mỗi nhóm sắp theo giá giảm dần.
export function toSections(items: Product[]): Section[] {
  const groups = groupBy(items, "category");
  return sortBy(Object.keys(groups)).map((title) => ({
    title,
    total: sumBy(groups[title], "price"),
    data: orderBy(groups[title], ["price"], ["desc"]),
  }));
}
