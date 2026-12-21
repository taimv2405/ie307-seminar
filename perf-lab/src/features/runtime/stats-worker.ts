import { createWorkletRuntime, runOnRuntimeAsync, type WorkletRuntime } from "react-native-worklets";

import type { Stats } from "./orders";

let runtime: WorkletRuntime | null = null;

// Chạy một worklet ở thread riêng. Gửi chuỗi JSON thay vì mảng object vì dữ liệu phải serialize
// trên JS thread trước khi sang worker: chuỗi là một giá trị, mảng là hàng nghìn object.
export function runOnWorker(compute: (json: string) => Stats, json: string): Promise<Stats> {
  runtime ??= createWorkletRuntime({ name: "runtime-stats" });
  return runOnRuntimeAsync(runtime, compute, json);
}
