import { DemoScreen } from "@/components/demo-screen";
import { FpsOptimized } from "@/features/fps/optimized";
import { FpsSlow } from "@/features/fps/slow";

export default function FpsScreen() {
  return <DemoScreen Slow={FpsSlow} Optimized={FpsOptimized} />;
}
