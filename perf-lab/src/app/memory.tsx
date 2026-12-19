import { DemoScreen } from "@/components/demo-screen";
import { MemoryOptimized } from "@/features/memory/optimized";
import { MemorySlow } from "@/features/memory/slow";

export default function MemoryScreen() {
  return <DemoScreen Slow={MemorySlow} Optimized={MemoryOptimized} />;
}
