import { useEffect } from "react";
import { Animated, FlatList, useAnimatedValue, View } from "react-native";

import { FpsDemo, type ProductListProps } from "./fps-demo";
import { COLLAPSE, HEADER_MAX, HEADER_MIN, headerStyles, LIST_HEIGHT, TITLE_MAX, TITLE_MIN } from "./header";
import { productKey, renderProduct } from "./product-card";
import { products } from "./products";

// Cách cũ: Animated đổi height, fontSize, width. Đây là các thuộc tính layout nên không dùng được
// native driver, vì vậy mỗi lần cuộn JS thread phải tính lại header.
function ProductList({ listRef, headerOffset }: ProductListProps) {
  const scrollY = useAnimatedValue(0);

  useEffect(() => {
    const id = scrollY.addListener(({ value }) => headerOffset.set(value));
    return () => scrollY.removeListener(id);
  }, [scrollY, headerOffset]);

  const onScroll = Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
    useNativeDriver: false,
  });

  const collapse = (from: number, to: number) =>
    scrollY.interpolate({ inputRange: [0, COLLAPSE], outputRange: [from, to], extrapolate: "clamp" });
  const progress = scrollY.interpolate({
    inputRange: [0, LIST_HEIGHT],
    outputRange: ["0%", "100%"],
    extrapolate: "clamp",
  });

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        ref={listRef}
        data={products}
        renderItem={renderProduct}
        keyExtractor={productKey}
        contentContainerStyle={headerStyles.list}
        onScroll={onScroll}
        scrollEventThrottle={16}
      />
      <Animated.View
        style={[headerStyles.header, { height: collapse(HEADER_MAX, HEADER_MIN) }]}
        pointerEvents="none"
      >
        <Animated.Text style={[headerStyles.subtitle, { opacity: collapse(1, 0) }]}>
          {products.length} sản phẩm
        </Animated.Text>
        <Animated.Text style={[headerStyles.title, { fontSize: collapse(TITLE_MAX, TITLE_MIN) }]}>
          Cửa hàng
        </Animated.Text>
        <Animated.View style={[headerStyles.progress, { width: progress }]} />
      </Animated.View>
    </View>
  );
}

export function FpsSlow() {
  return <FpsDemo ProductList={ProductList} />;
}
