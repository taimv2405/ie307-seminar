import { createWorkletRuntime, runOnRuntimeAsync, type WorkletRuntime } from "react-native-worklets";

import type { Stats } from "./orders";

let runtime: WorkletRuntime | null = null;
let lastJob: Promise<unknown> = Promise.resolve();

// Chạy một worklet ở thread riêng. Gửi chuỗi JSON thay vì mảng object vì dữ liệu phải serialize
// trên JS thread trước khi sang worker: chuỗi là một giá trị, mảng là hàng nghìn object.
export function runOnWorker(compute: (json: string) => Stats, json: string): Promise<Stats> {
  runtime ??= createWorkletRuntime({ name: "runtime-stats" });
  const job = runOnRuntimeAsync(runtime, compute, json);
  lastJob = job.catch(() => undefined);
  return job;
}

// Các việc gửi sang worker chạy lần lượt. Đổi chế độ giữa chừng thì việc cũ vẫn chạy nốt,
// nên phải chờ nó xong rồi mới bắt đầu đo.
export function waitForWorker(): Promise<unknown> {
  return lastJob;
}
