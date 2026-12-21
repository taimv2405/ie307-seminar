# Baseline Closure Report — Startup-Time (IE307 Seminar)

Date: 2026-12-21
Scope: `startup/before`
Status: **FROZEN — Git tag verified; artifact provenance limitations remain**

## 1. Artifact Provenance
- **File:** `startup/before/android/app/build/outputs/apk/release/app-release.apk`
- **SHA256:** `1fa9c16ff47252c4f575682acf2f31696c42ca03b00baed37883ef5092fafb17`
- **Identity:** Claude reported a matching installed APK hash via `sha256sum`; command output was not retained for independent verification. Historical benchmark APK identity: UNKNOWN.
- **APK Size:** 101,069,919 bytes (96.3878 MiB), reported by Claude.
- **Bundle Size:** 3,401,312 bytes (3321.6 KiB)
- **Bundle Format:** Hermes bytecode (partial magic `0xC61FBC03`), Stored (uncompressed), as reported by Claude; full header not independently verified. Entry: `assets/index.android.bundle`.

## 2. Measurement Verification
Independently recomputed from raw logs `run_1.txt` to `run_10.txt`:
- **TTFR:** Median 289.5 ms, Mean 292.0 ms, Min 271.0 ms, Max 314.0 ms.
- **TTI:** Median 314.0 ms, Mean 317.6 ms, Min 301.0 ms, Max 335.0 ms.
- **Diff (TTI-TTFR):** Median 22.0 ms, Mean 25.6 ms, Min 21.0 ms, Max 46.0 ms.
- **TotalTime:** Median 320.0 ms, Mean 321.4 ms, Min 281 ms, Max 346 ms.
- **Runs:** 10/10 cold starts (Run 1–10). Warm-up (Run 0) excluded.

## 3. Bottleneck Analysis (Hypotheses vs. Evidence)
- **Static Side-Effect Imports:** `_layout.tsx` contains 13 static `import` statements (e.g., `react-native-reanimated`, `expo-image`). These are *initialization candidates* whose evaluation timing depends on bundler configuration; actual cost is unmeasured.
- **Synchronous JS Workload:** `heavyComputationResult` (500,000 iterations) executes synchronously on the JS thread during bundle initialization, blocking execution.
- **Initial Render Complexity:** `index.tsx` generates 500 items at module level via `generateHeavyData()` (10 nested strings per item and random values). FlatList virtualizes the 500-item dataset, not all items rendered initially. Configuration: `initialNumToRender=50`, `maxToRenderPerBatch=20`, `windowSize=10`. 
- **Splash Screen Lifecycle:** `SplashScreen.preventAutoHideAsync()` is used with manual `hideAsync()` in `useEffect`.

**Profiling Recommendation:**
- Implement `Perfetto` tracing for detailed native/JS execution analysis.
- Use explicit manual `console.time` / `console.timeEnd` instrumentation if needed, ensuring consistency across branches. Do *not* modify baseline code.

## 4. Experimental Protocol (Frozen)
- **Environment:** Physical Samsung Galaxy S25 Ultra, Android 16, 12GB RAM.
- **Configuration:** Expo SDK ~58.1.4, React Native 0.88.2, Hermes enabled, React Compiler enabled (experimental).
- **Control:** Same release configuration, functional workload, and instrumentation across all branches.
- **Conditions:** Historical thermal/battery/background state UNKNOWN; record and control these for future sessions. No outlier removal.
- **Tracking:** Monitor deferred workload and functional readiness to avoid "fake" TTI improvement.

## 5. Summary
Statistics independently recomputed and PASS. Artifact sizes and identity are reported by Claude, not independently verified from APK bytes. Static bottleneck hypotheses are not profiling results. Conditional acceptance for seminar scope, user approved continuation with existing limitations; Git freeze subsequently verified at 3491d29. No source, configuration, dependency or raw log edits in this documentation review.

## 6. Configuration snapshot and freeze gate

Current files inspected (not proof of historical build): Expo manifest ~58.1.4, RN 0.88.2, React 19.3.0, Expo Router ~58.1.1; Hermes and New Architecture enabled; React Compiler enabled; release R8 minification enabled, resource shrinking default false, debug signing for local testing, Expo export:embed, bundle compression default false. Gradle properties list four ABIs; actual APK ABI set and CLI overrides UNKNOWN. Exact resolved Hermes/Metro versions and historical build command not verified. Preserve lockfile and current settings; record actual versions and ABI for next build. Current generated build.gradle no longer contains earlier CMake staging override; do not assume historical native configuration matches current files.

Git HEAD f447363; existing source and ESLint manifest/lockfile changes predate this review. ChatGPT independently reran npx tsc --noEmit and npm run lint in the preceding review; both exit 0. Review and stage only intended startup source/config/docs and relevant raw evidence after approval; exclude .ai-bridge, build outputs, APK and keystore. At the time of that review no commit/tag existed. Subsequent workspace verification confirmed 3491d29 and startup-baseline-v1.

User explicitly approved retaining eslint ^9.0.0 and eslint-config-expo ~58.0.4 and proceeding with freeze. No other dependency changes authorized.
