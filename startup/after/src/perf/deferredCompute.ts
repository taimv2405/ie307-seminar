// A2: defer the unchanged synchronous workload until after the TTI proxy.
let scheduled = false;

export function scheduleDeferredCompute(): void {
  if (scheduled) return;
  scheduled = true;

  setTimeout(() => {
    try {
      let sum = 0;
      for (let i = 0; i < 500000; i++) {
        sum += Math.sqrt(i) * Math.sin(i);
      }
      // Observe the result so completion is not merely an empty timer marker.
      console.log(`[PERF] DEFERRED_COMPUTE_DONE: sum=${sum}`);
    } catch (error) {
      console.warn("[PERF] DEFERRED_COMPUTE_FAILED", error);
    }
  }, 0);
}
