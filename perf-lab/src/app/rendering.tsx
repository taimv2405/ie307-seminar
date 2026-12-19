import { DemoScreen } from "@/components/demo-screen";
import { RenderingOptimized } from "@/features/rendering/optimized";
import { RenderingSlow } from "@/features/rendering/slow";

export default function RenderingScreen() {
  return <DemoScreen Slow={RenderingSlow} Optimized={RenderingOptimized} />;
}
