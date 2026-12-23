import { View } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
} from "react-native-reanimated";

import { FpsDemo, type ProductListProps } from "./fps-demo";
import { COLLAPSE, headerStyles, LIST_HEIGHT, TITLE_MAX, TITLE_MIN } from "./header";
import { productKey, renderProduct } from "./product-card";
import { products } from "./products";

// Cách mới: Reanimated xử lý sự kiện cuộn ngay trên UI thread, chỉ đổi transform và opacity
// nên không phải tính lại layout.
function ProductList({ listRef, headerOffset }: ProductListProps) {
  const onScroll = useAnimatedScrollHandler((event) => {
    headerOffset.set(event.contentOffset.y);
  });

  const headerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(headerOffset.get(), [0, COLLAPSE], [0, -COLLAPSE], Extrapolation.CLAMP) },
    ],
  }));
  const subtitleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(headerOffset.get(), [0, COLLAPSE], [1, 0], Extrapolation.CLAMP),
  }));
  const titleStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: interpolate(headerOffset.get(), [0, COLLAPSE], [1, TITLE_MIN / TITLE_MAX], Extrapolation.CLAMP),
      },
    ],
  }));
  const progressStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: interpolate(headerOffset.get(), [0, LIST_HEIGHT], [0, 1], Extrapolation.CLAMP) }],
  }));

  return (
    <View style={{ flex: 1 }}>
      <Animated.FlatList
        ref={listRef}
        data={products}
        renderItem={renderProduct}
        keyExtractor={productKey}
        contentContainerStyle={headerStyles.list}
        onScroll={onScroll}
        scrollEventThrottle={16}
      />
      <Animated.View style={[headerStyles.header, headerStyle]} pointerEvents="none">
        <Animated.Text style={[headerStyles.subtitle, subtitleStyle]}>{products.length} sản phẩm</Animated.Text>
        <Animated.Text style={[headerStyles.title, { transformOrigin: "left bottom" }, titleStyle]}>
          Cửa hàng
        </Animated.Text>
        <Animated.View style={[headerStyles.progress, { width: "100%", transformOrigin: "left" }, progressStyle]} />
      </Animated.View>
    </View>
  );
}

export function FpsOptimized() {
  return <FpsDemo ProductList={ProductList} />;
}
