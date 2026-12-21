// A2 technique: keep the full computation, but schedule it once after TTI.
let scheduled = false;

export function scheduleDeferredComputation() {
  if (scheduled) {
    return;
  }
  scheduled = true;
  setTimeout(() => {
    try {
      let sum = 0;
      for (let i = 0; i < 500000; i++) {
        sum += Math.sqrt(i) * Math.sin(i);
      }
      console.log(`[PERF] DEFERRED_COMPUTE_DONE: sum=${sum}`);
    } catch (error) {
      console.error("[PERF] DEFERRED_COMPUTE_FAILED:", error);
    }
  }, 0);
}
