import { useEffect, useState } from "react";
import type { FlatList } from "react-native";
import { scrollTo, useAnimatedRef, useFrameCallback, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import type { Product } from "./products";

const SPEED = 2_400; // dp mỗi giây, gần bằng một cú vuốt nhanh
const DURATION = 5_000; // ms, nửa đầu cuộn xuống, nửa sau cuộn lên

export type ScrollResult = {
  id: number;
  listFps: number; // số khung hình UI thread chạy được mỗi giây
  headerFps: number; // số lần header nhận vị trí cuộn mới mỗi giây
};

const emptySample = { frames: 0, headerFrames: 0, header: 0, done: false };

// Cuộn danh sách từ UI thread với tốc độ cố định, nên hai bản nhận cùng một thao tác.
export function useScrollTest() {
  const listRef = useAnimatedRef<FlatList<Product>>();
  // Vị trí cuộn mà header nhận được. Mỗi bản tự cập nhật giá trị này.
  const headerOffset = useSharedValue(0);
  const sample = useSharedValue(emptySample);
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<ScrollResult[]>([]);

  const finish = (frames: number, headerFrames: number, elapsed: number) => {
    const seconds = elapsed / 1000;
    setResults((previous) => [
      {
        id: previous.length + 1,
        listFps: frames / seconds,
        headerFps: headerFrames / seconds,
      },
      ...previous,
    ]);
    setRunning(false);
  };

  const scroller = useFrameCallback(({ timeSinceFirstFrame: time }) => {
    const current = { ...sample.get() };
    if (current.done) return;

    if (time > 0) {
      const header = headerOffset.get();
      current.frames += 1;
      if (header !== current.header) current.headerFrames += 1;
      current.header = header;
    }

    if (time >= DURATION) {
      current.done = true;
      scheduleOnRN(finish, current.frames, current.headerFrames, time);
    } else {
      scrollTo(listRef, 0, (SPEED * Math.min(time, DURATION - time)) / 1000, false);
    }
    sample.set(current);
  }, false);

  useEffect(() => {
    if (!running) return;
    scroller.setActive(true);
    return () => scroller.setActive(false);
  }, [running, scroller]);

  const start = () => {
    sample.set(emptySample);
    setRunning(true);
  };

  return { listRef, headerOffset, running, results, start };
}
