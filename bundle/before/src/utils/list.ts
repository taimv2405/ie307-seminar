import _ from "lodash";
import type { Product } from "../data/products";

export type Section = { title: string; total: number; data: Product[] };

// Nhóm theo danh mục, mỗi nhóm sắp theo giá giảm dần.
export function toSections(items: Product[]): Section[] {
  const groups = _.groupBy(items, "category");
  return _.sortBy(Object.keys(groups)).map((title) => ({
    title,
    total: _.sumBy(groups[title], "price"),
    data: _.orderBy(groups[title], ["price"], ["desc"]),
  }));
}
