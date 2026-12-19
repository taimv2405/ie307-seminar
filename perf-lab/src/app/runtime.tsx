import { DemoScreen } from "@/components/demo-screen";
import { RuntimeOptimized } from "@/features/runtime/optimized";
import { RuntimeSlow } from "@/features/runtime/slow";

export default function RuntimeScreen() {
  return <DemoScreen Slow={RuntimeSlow} Optimized={RuntimeOptimized} />;
}
