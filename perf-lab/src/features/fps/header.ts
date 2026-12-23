import { StyleSheet } from "react-native";

import { CARD_HEIGHT } from "./product-card";
import { PRODUCT_COUNT } from "./products";

export const HEADER_MAX = 160;
export const HEADER_MIN = 64;
export const COLLAPSE = HEADER_MAX - HEADER_MIN;

export const LIST_HEIGHT = PRODUCT_COUNT * CARD_HEIGHT;

export const TITLE_MAX = 30;
export const TITLE_MIN = 20;

export const headerStyles = StyleSheet.create({
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: HEADER_MAX,
    overflow: "hidden",
    justifyContent: "flex-end",
    backgroundColor: "#1E3A8A",
  },
  title: { margin: 16, fontSize: TITLE_MAX, fontWeight: "700", color: "#FFFFFF" },
  subtitle: { position: "absolute", top: 20, left: 16, fontSize: 15, color: "#DBEAFE" },
  progress: { position: "absolute", left: 0, bottom: 0, height: 4, backgroundColor: "#FBBF24" },
  list: { paddingTop: HEADER_MAX + 12 },
});
