import { useEffect, useMemo } from "react";
import { SectionList, StyleSheet } from "react-native";
import { ProductCard } from "../components/ProductCard";
import { SectionHeader } from "../components/SectionHeader";
import { products } from "../data/products";
import { toSections } from "../utils/list";

export default function Index() {
  const sections = useMemo(() => toSections(products), []);

  useEffect(() => {
    // Mốc đo thời gian khởi động: màn hình đầu đã render xong.
    // Script đo đọc dòng này trong logcat (tag ReactNativeJS).
    console.log("TTI_MARK");
  }, []);

  return (
    <SectionList
      style={styles.list}
      sections={sections}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <ProductCard product={item} />}
      renderSectionHeader={({ section }) => (
        <SectionHeader title={section.title} count={section.data.length} total={section.total} />
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: "#F2F4F7" },
});
