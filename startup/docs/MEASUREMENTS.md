# Bảng số liệu đo lường Startup-Time (Measurements)

Dùng để ghi lại kết quả Before / After cho báo cáo seminar.

**Kết quả báo cáo chính:** phiên Final Validation Before vs A4 bên cuối tài liệu (10 cặp xen kẽ), TTFR 292.5 → 227 ms (−22.39%), TTI 320 → 259.5 ms (−18.91%), TotalTime 322.5 → 244.5 ms (−24.19%). Bảng dưới là kết quả exploratory từng phiên, không trộn với phiên cuối.

| STT | Kịch bản / Màn hình | Kỹ thuật áp dụng | TTFR (ms) | TTI (ms) | Bundle Size (KiB) | Thiết bị / Môi trường | Ngày đo | Ghi chú |
| :---: | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | Baseline (App nặng), cold start | Chưa tối ưu (Gốc) | 289.5 | 314.0 | 3321.6 | Samsung Galaxy S25 Ultra / Android 16 / RAM 12 GB / Release | 2026-12-21 | 10/10 hợp lệ; TTFR 271–314 ms, TTI 301–335 ms |
| 2 | A0 After Control | Chưa tối ưu | 290 | 312 | Chưa xác minh | Cùng thiết bị theo protocol | 2026-12-21 | 10/10 hợp lệ; TTFR 252–304, TTI 274–348 |
| 3 | A3 After | FlatList initial render (50 → 15) | 245.5 | 285 | Chưa xác minh | Samsung Galaxy S25 Ultra / Android 16 / RAM 12 GB / Release | 2026-12-21 | 10/10 hợp lệ; TTFR 236–272, TTI 266–299; nguồn chi tiết bên dưới |
| 4 | A4 After | A3 + deferred computation | 218 | 258.5 | Chưa xác minh | Samsung Galaxy S25 Ultra / Android 16 / RAM 12 GB / Release | 2026-12-21 | 10/10 hợp lệ; TTFR 202–258, TTI 229–296; DONE − TTI median 40 ms |

## Baseline — Cold start (2026-12-21)

- **Phiên đo:** [20261221_113544_437](measurements_raw/before/20261221_113544_437/)
- **Nguồn:** [results.csv](measurements_raw/before/20261221_113544_437/results.csv), đối chiếu trực tiếp `run_0.txt`–`run_10.txt` và `launch_0.txt`–`launch_10.txt`.
- **App:** `com.ie307.startup.before`; release build, Android thật, ADB serial `R5CY817B9HP`. Thiết bị: Samsung Galaxy S25 Ultra, Android 16, RAM 12 GB (người đo cung cấp). Nhiệt độ, pin, chế độ tiết kiệm pin và app nền tại phiên đo chưa được ghi; không thể hồi tố.
- **Artifact:** `startup/before/android/app/build/outputs/apk/release/app-release.apk`
  - SHA256: `1fa9c16ff47252c4f575682acf2f31696c42ca03b00baed37883ef5092fafb17`
  - APK Size: 101,069,919 bytes (~96.4 MiB)
  - Bundle: `assets/index.android.bundle` (Hermes bytecode `c61fbc03`), 3,401,312 bytes (~3.2 MiB), uncompressed in APK (theo báo cáo Claude Code). Hash APK đang cài được Claude báo trùng với APK local; chưa có output lệnh để kiểm chứng độc lập, và chưa có hash tại thời điểm benchmark.
- **Protocol:** 1 warm-up (Run 0, không tính) + 10 cold start; không loại outlier.
- **Mốc đo:** TTFR = first onLayout − START; TTI = timer JS sau mount effect và first layout − START. Đây là proxy, không phải phép đo trực tiếp paint hoặc thao tác thật.

### Chi tiết từng lần đo

| Run | TTFR (ms) | TTI (ms) | TTI − TTFR (ms) | Android TotalTime (ms, tham khảo) | Trạng thái |
|---:|---:|---:|---:|---:|---|
| 0 (warm-up) | 324 | 347 | 23 | 352 | PASS; không tính |
| 1 | 278 | 301 | 23 | 308 | PASS |
| 2 | 312 | 334 | 22 | 346 | PASS |
| 3 | 289 | 310 | 21 | 315 | PASS |
| 4 | 314 | 335 | 21 | 340 | PASS |
| 5 | 271 | 308 | 37 | 281 | PASS |
| 6 | 306 | 327 | 21 | 334 | PASS |
| 7 | 290 | 312 | 22 | 316 | PASS |
| 8 | 282 | 304 | 22 | 309 | PASS |
| 9 | 295 | 316 | 21 | 324 | PASS |
| 10 | 283 | 329 | 46 | 341 | PASS |

### Thống kê Run 1–10

| Chỉ số | Median (ms) | Mean (ms) | Min (ms) | Max (ms) |
|---|---:|---:|---:|---:|
| TTFR | 289.5 | 292 | 271 | 314 |
| TTI | 314 | 317.6 | 301 | 335 |
| TTI − TTFR | 22 | 25.6 | 21 | 46 |
| Android TotalTime (tham khảo) | 320 | 321.4 | 281 | 346 |

### Kiểm chứng và lưu ý

- 10/10 run chính thức có `Status: ok`, `LaunchState: COLD`; mỗi run có một START đúng package và một cặp TTFR/TTI từ PID tiến trình app mới.
- 10/10 run có START ≤ TTFR ≤ TTI; giá trị tính lại từ timestamp epoch khớp CSV. Run 0 cũng hợp lệ (324/347 ms) nhưng không đưa vào thống kê.
- Chênh lệch TTI − TTFR dao động 21–46 ms; giữ cả Run 5 và Run 10, không tự loại vì chậm hơn.
- Android TotalTime là chỉ số tham khảo độc lập, không thay thế TTFR/TTI.
- Bundle Size được báo cáo từ APK hiện có: 3321.59375 KiB; APK 96.3878 MiB. Nguồn gốc lịch sử chưa xác minh. Ghi điều kiện đo cho After và dùng cùng instrumentation; không khẳng định điều kiện lịch sử giống nhau.


## A0.2 — After Control (2026-12-21)

- Source commit `1192f99`; session [20261221_145617_603](measurements_raw/after/control/20261221_145617_603/). Package `com.ie307.startup.after`. 23 files inspected; all 11 launches COLD/ok, distinct PIDs, correct marker order; CSV matches raw timestamps for 10 formal runs. Warm-up 336/359 ms, TotalTime 366 ms excluded.
- APK hash, actual ABI, bundle size, installed artifact identity and battery/thermal conditions not yet verified. Same device intended; no claim of statistical equivalence or measured optimization.

| Run | TTFR (ms) | TTI (ms) | TotalTime (ms) |
|---:|---:|---:|---:|
| 1 | 263 | 292 | 271 |
| 2 | 286 | 309 | 318 |
| 3 | 301 | 327 | 334 |
| 4 | 252 | 274 | 302 |
| 5 | 267 | 300 | 330 |
| 6 | 303 | 325 | 333 |
| 7 | 295 | 317 | 322 |
| 8 | 260 | 297 | 325 |
| 9 | 294 | 315 | 322 |
| 10 | 304 | 348 | 356 |

| Metric | Median | Mean | Min | Max |
|---|---:|---:|---:|---:|
| TTFR | 290 | 282.5 | 252 | 304 |
| TTI | 312 | 310.4 | 274 | 348 |
| TotalTime | 323.5 | 321.3 | 271 | 356 |
| TTI − TTFR | 24.5 | 27.9 | 21 | 44 |

TTFR median +0.5 ms, TTI −2 ms versus Before; descriptive only. A0 is the comparison reference for independent optimization branches. TTFR/TTI remain proxies.

## A3 — FlatList initial render (2026-12-21)

- Independent branch `feat/startup-a3-initial-render` from A0 `ed987ab`. Only runtime change: `initialNumToRender` 50 → 15. All 500 items, nested content, original computation/imports, marker definitions and other list/config settings retained.
- Session [20261221_171348_167](measurements_raw/after/a3-initial-render/20261221_171348_167/), [results.csv](measurements_raw/after/a3-initial-render/20261221_171348_167/results.csv); all 26 files independently reviewed in prior session. Package `com.ie307.startup.after`, ADB serial `R5CY817B9HP`, Samsung Galaxy S25 Ultra / Android 16 / 12 GB RAM (user-provided specifications).
- All 11 launches COLD/ok with distinct new app PIDs and ordered START ≤ process start ≤ TTFR ≤ TTI; one of each marker, marker PIDs match app PID, no deferred-work markers. All 10 measured rows match independently recalculated epoch timestamps and launch TotalTime. Run 0 excluded; no outlier removal. Same 8 s wait / 3 s rest protocol.
- Session reports local and installed APK SHA-256 identical: `4E20D7F024BA0967FF71533A66F64550E03D3910709B95BFA4058F59EB7F4907`; local size 101,069,919 bytes. Hash equality verified in session record, not independently rehashed on device; exact source/build provenance, ABI and bundle size not independently verified. Operator reported first viewport, fast scroll and return-to-top smoke check passed; no independent video/paint/input-latency evidence.
- Battery 100%, USB powered and status 5 (full) at both endpoints; battery temperature 34.0°C → 34.3°C (not SoC temperature). A0 environmental conditions unknown; A2 battery temperature 32.9°C → 33.5°C in its separate trial.

### Per-run results (ms)

| Run | TTFR | TTI | TTI − TTFR | TotalTime |
|---:|---:|---:|---:|---:|
| 0 (validation, excluded) | 234 | 261 | 27 | 254 |
| 1 | 246 | 285 | 39 | 262 |
| 2 | 254 | 285 | 31 | 275 |
| 3 | 245 | 286 | 41 | 264 |
| 4 | 246 | 285 | 39 | 263 |
| 5 | 245 | 272 | 27 | 262 |
| 6 | 242 | 270 | 28 | 260 |
| 7 | 272 | 299 | 27 | 291 |
| 8 | 239 | 266 | 27 | 257 |
| 9 | 249 | 289 | 40 | 265 |
| 10 | 236 | 266 | 30 | 253 |

### Statistics (Run 1–10, ms)

| Metric | Median | Mean | Min | Max |
|---|---:|---:|---:|---:|
| TTFR | 245.5 | 247.4 | 236 | 272 |
| TTI | 285 | 280.3 | 266 | 299 |
| TTI − TTFR | 30.5 | 32.9 | 27 | 41 |
| TotalTime (reference) | 262.5 | 265.2 | 253 | 291 |

### Comparison against A0 (descriptive)

| Metric | A0 median (ms) | A3 median (ms) | A3 − A0 (ms) | Relative change |
|---|---:|---:|---:|---:|
| TTFR | 290 | 245.5 | −44.5 | −15.34% |
| TTI | 312 | 285 | −27 | −8.65% |
| TotalTime (reference) | 323.5 | 262.5 | −61 | −18.86% |

### Independent trial overview

| Trial | TTFR median (ms) | TTI median (ms) |
|---|---:|---:|
| A0 | 290 | 312 |
| A1 deferred imports (separate branch `5135489`) | 284.5 | 310 |
| A2 deferred computation (separate branch) | 278 | 300 |
| A3 initial render | 245.5 | 285 |

A3 has the strongest observed reduction across independent trials, including means (A0 282.5/310.4 ms vs A3 247.4/280.3 ms). Median TTI − TTFR gap increases from 24.5 to 30.5 ms, so earlier first layout does not imply identical improvement in subsequent JS readiness. Single sessions with overlapping ranges and incomplete matched environmental metadata do not establish statistical significance or causal effect. A3 reduces configured initial render count by 70%, not total list size; no quantitative full-viewport, paint, actual input response or scrolling performance measurement. Existing potentially inaccurate ROW_HEIGHT=60 is inherited; no change in A3. A3 is the strongest candidate for final validation, not yet a final selected configuration; do not add percentage improvements from different trials.

## A4 — Combined initial render + deferred computation (2026-12-21)

- Branch `feat/startup-a4-combined` from archived A3 `ffed596`; retains initialNumToRender=15 and adds A2-style deferral of the same 500,000-iteration loop after TTI. No import deferral or changes to total items, other FlatList settings, TTFR/TTI instrumentation, dependencies or config.
- Session [20261221_183804_201](measurements_raw/after/a4-combined/20261221_183804_201/), [results.csv](measurements_raw/after/a4-combined/20261221_183804_201/results.csv). All 26 files independently reviewed in previous turn. Package `com.ie307.startup.after`, ADB serial `R5CY817B9HP`, Samsung Galaxy S25 Ultra / Android 16 / 12 GB RAM (user-reported).
- All 11 launches COLD/ok, distinct app PIDs, one START/process/TTFR/TTI/DONE, matching app PID and valid order START ≤ process ≤ TTFR ≤ TTI ≤ DONE; no FAILED or import-deferral marker. All 11 computation sums 574.5875411371776 (within 0.001 of reference 574.5875411371703). All 10 formal CSV rows match independently recomputed epoch timestamps, sums and TotalTime; Run 0 excluded; no outliers dropped. Protocol 8s wait/3s rest.
- Session records identical local and installed APK SHA-256 `B3F70794F8A1A0FCD7A9114F8CF8C8624849152A23CF07C31B5F95FBB8E6FE7B` (distinct from A2/A3), local size 101,070,435 bytes. Session hash agreement checked, not independently rehashed on device; exact source/build provenance, ABI and bundle size not independently verified. UI smoke pass operator-reported, not independently visually verified.
- Battery 100%, USB powered, status 5 (full), 37.7°C → 36.9°C (battery, not SoC). Warmer than A3 (34.0→34.3°C); A0 conditions unknown. Conditions not fully matched.

### Per-run results (ms)

| Run | TTFR | TTI | DONE from START | DONE − TTI | TotalTime |
|---:|---:|---:|---:|---:|---:|
| 0 (validation, excluded) | 219 | 257 | 302 | 45 | 232 |
| 1 | 218 | 259 | 304 | 45 | 233 |
| 2 | 258 | 286 | 322 | 36 | 274 |
| 3 | 218 | 258 | 292 | 34 | 233 |
| 4 | 217 | 257 | 302 | 45 | 232 |
| 5 | 202 | 229 | 282 | 53 | 219 |
| 6 | 234 | 267 | 300 | 33 | 252 |
| 7 | 217 | 247 | 281 | 34 | 232 |
| 8 | 256 | 296 | 341 | 45 | 272 |
| 9 | 234 | 279 | 312 | 33 | 253 |
| 10 | 217 | 244 | 288 | 44 | 236 |

### Statistics (Run 1–10, ms)

| Metric | Median | Mean | Min | Max |
|---|---:|---:|---:|---:|
| TTFR | 218 | 227.1 | 202 | 258 |
| TTI | 258.5 | 262.2 | 229 | 296 |
| TTI − TTFR | 36.5 | 35.1 | 27 | 45 |
| DONE from START | 301 | 302.4 | 281 | 341 |
| DONE − TTI | 40 | 40.2 | 33 | 53 |
| TotalTime (reference) | 234.5 | 243.6 | 219 | 274 |

### Comparisons (median, descriptive; negative = faster)

| Metric | A0 (ms) | A3 (ms) | A4 (ms) | A4 vs A0 | A4 vs A3 | A4 vs Before |
|---|---:|---:|---:|---:|---:|---:|
| TTFR | 290 | 245.5 | 218 | −72 ms (−24.83%) | −27.5 ms (−11.20%) | −71.5 ms (−24.70%) |
| TTI | 312 | 285 | 258.5 | −53.5 ms (−17.15%) | −26.5 ms (−9.30%) | −55.5 ms (−17.68%) |
| TotalTime | 323.5 | 262.5 | 234.5 | −89 ms (−27.51%) | −28 ms (−10.67%) | −85.5 ms (−26.72%) |

A4 has the lowest observed median and mean TTFR/TTI/TotalTime. But DONE median 301 ms is later than the A3 TTI median 285 ms; TTI−TTFR median rises from A3 30.5 to 36.5 ms. The synchronous deferred computation still runs on JS after the TTI proxy. DONE−TTI includes scheduling delay, not pure computation time or measured input latency. A0/A3/A4 single-session ranges overlap and thermal/environmental conditions are not matched; descriptive improvement only, not causal or significance proof. A0 unused computation may be optimizer-sensitive. A4 is the leading candidate for final validation, not yet proven superior in user-perceived interactivity. Retain A3 as simpler fallback and do not include inconclusive A1. Recommended: repeat matched-condition A0/A3/A4 release sessions and check real initial viewport/early scrolling, without changing existing markers or baseline. Report Before vs final only with clear protocol and limitations.

## Final validation — paired Before vs selected A4 (2026-12-21)

- Session [20261221_191431_975](measurements_raw/final-validation/20261221_191431_975/), [results.csv](measurements_raw/final-validation/20261221_191431_975/results.csv). Branch `feat/startup-final-validation`, HEAD/source reference `41e1f13`. Before frozen source `3491d29`, After A4 `41e1f13`. No additional runtime optimization.
- Samsung Galaxy S25 Ultra / Android 16 / 12 GB RAM, ADB serial R5CY817B9HP (device specifications supplied by operator). Release builds, both distinct packages installed. Ten formal pairs with alternating AB/BA (5 each), one excluded validation pair. 8s log wait / 3s rest per launch, both apps force-stopped, no app-data clearing. Start timestamps confirm the exact alternating order.
- Independent verification: 22/22 COLD/ok, 22 distinct app PIDs, exactly one package START/process/TTFR/TTI with matched marker PIDs and valid order; A4 has exactly one DONE and no FAILED/import deferral, Before has no deferred marker. All 11 A4 sums 574.5875411371776 within reference tolerance 0.001. All 20 formal CSV rows and TotalTime match recomputed raw log timestamps/launch files. Relevant lines checked via targeted searches across all 44 run/launch logs; previous turn read 30 full files including battery snapshots and part of raw logs. No excluded formal run.
- APK metadata: [apk_begin.csv](measurements_raw/final-validation/20261221_191431_975/apk_begin.csv) and [apk_end.csv](measurements_raw/final-validation/20261221_191431_975/apk_end.csv) identical. Recorded local and installed SHA-256 match expected hashes at both endpoints: Before `1FA9C16FF47252C4F575682ACF2F31696C42CA03B00BAED37883EF5092FAFB17` (101,069,919 bytes), A4 `B3F70794F8A1A0FCD7A9114F8CF8C8624849152A23CF07C31B5F95FBB8E6FE7B` (101,070,435 bytes). Hash records verified; not independently rehashed on device. ABI/bundle size and exact historical build provenance not independently verified.
- Battery 99% / USB powered / status 5 at endpoints; 35.8°C → 35.9°C, range 35.8–36.2°C across snapshots. Battery temperature, not SoC temperature. Operator attested both apps passed initial viewport, immediate/fast scroll and return-to-top smoke checks; no independent visual or input-latency test.

### Per-pair results (ms)

| Pair | Before TTFR | A4 TTFR | Before TTI | A4 TTI | Before TotalTime | A4 TotalTime | A4 DONE | A4 DONE−TTI |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 (excluded) | 356 | 225 | 386 | 265 | 369 | 240 | 303 | 38 |
| 1 | 302 | 222 | 324 | 249 | 333 | 239 | 306 | 57 |
| 2 | 283 | 234 | 306 | 261 | 311 | 250 | 306 | 45 |
| 3 | 288 | 227 | 311 | 258 | 317 | 248 | 301 | 43 |
| 4 | 314 | 253 | 338 | 279 | 344 | 272 | 330 | 51 |
| 5 | 303 | 218 | 326 | 249 | 330 | 233 | 280 | 31 |
| 6 | 333 | 229 | 355 | 273 | 370 | 245 | 311 | 38 |
| 7 | 292 | 245 | 331 | 272 | 307 | 264 | 323 | 51 |
| 8 | 293 | 220 | 316 | 261 | 328 | 237 | 314 | 53 |
| 9 | 289 | 203 | 312 | 235 | 317 | 211 | 295 | 60 |
| 10 | 288 | 227 | 310 | 254 | 315 | 244 | 304 | 50 |

### Statistics, formal pairs only (ms)

| Metric | Before median | Before mean | Before min–max | A4 median | A4 mean | A4 min–max |
|---|---:|---:|---:|---:|---:|---:|
| TTFR | 292.5 | 298.5 | 283–333 | 227 | 227.8 | 203–253 |
| TTI | 320 | 322.9 | 306–355 | 259.5 | 259.1 | 235–279 |
| TotalTime (reference) | 322.5 | 327.2 | 307–370 | 244.5 | 244.3 | 211–272 |
| Deferred DONE | N/A | N/A | N/A | 306 | 307 | 280–330 |
| DONE−TTI | N/A | N/A | N/A | 50.5 | 47.9 | 31–60 |

### Primary final comparison (lower is better)

| Metric | Difference of medians (Before−A4) | Median reduction | Median paired reduction | Paired min–max | Wins/losses/ties |
|---|---:|---:|---:|---:|---:|
| TTFR | 65.5 ms | 22.39% | 67 ms | 47–104 ms | 10/0/0 |
| TTI | 60.5 ms | 18.91% | 59 ms | 45–82 ms | 10/0/0 |
| TotalTime | 78 ms | 24.19% | 81.5 ms | 43–125 ms | 10/0/0 |

**Decision: PASS by predeclared practical criteria; select A4 as the final After configuration for the seminar.** Both startup-proxy medians lower, each wins 10/10 matched pairs, all launches valid, operator smoke pass. Use these paired-session values as primary Before/After results; earlier A0–A4 numbers remain exploratory and separate. No claim of statistical significance or universal causal effect. Single physical device and session; background load and SoC temperature not fully controlled; this does not revalidate A4 versus A3 under matched conditions. TTFR/TTI are layout/timer proxies, not direct paint/input latency; synchronous deferred work completes median 50.5 ms after TTI and could still affect immediate responsiveness. Do not conflate DONE with TTI or claim the computation was eliminated. Final Validation archived at `8ae7aee`; demo and team integration remain pending.
