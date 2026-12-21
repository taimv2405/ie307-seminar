// A1: request evaluation of expo-device once, after the existing TTI proxy.
let deferredImportsPromise: Promise<boolean> | undefined;

export function executeDeferredImports(): Promise<boolean> {
  if (!deferredImportsPromise) {
    deferredImportsPromise = new Promise<boolean>((resolve) => {
      setTimeout(() => {
        void (async () => {
          try {
            await import("expo-device");
            console.log("[PERF] DEFERRED_IMPORTS_DONE: expo-device");
            resolve(true);
          } catch (error) {
            console.warn("[PERF] DEFERRED_IMPORTS_FAILED: expo-device", error);
            resolve(false);
          }
        })();
      }, 0);
    });
  }
  return deferredImportsPromise;
}
