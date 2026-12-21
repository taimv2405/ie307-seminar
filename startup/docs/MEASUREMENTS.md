# Bảng số liệu đo lường Startup-Time (Measurements)

Dùng để ghi lại kết quả Before / After cho báo cáo seminar.

| STT | Kịch bản / Màn hình | Kỹ thuật áp dụng | TTFR (ms) | TTI (ms) | Bundle Size (KiB) | Thiết bị / Môi trường | Ngày đo | Ghi chú |
| :---: | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | Baseline (App nặng), cold start | Chưa tối ưu (Gốc) | 289.5 | 314.0 | 3321.6 | Samsung Galaxy S25 Ultra / Android 16 / RAM 12 GB / Release | 2026-12-21 | 10/10 hợp lệ; TTFR 271–314 ms, TTI 301–335 ms |
| 2 | A0 After Control | Chưa tối ưu | 290 | 312 | Chưa xác minh | Cùng thiết bị theo protocol | 2026-12-21 | 10/10 hợp lệ; TTFR 252–304, TTI 274–348 |
| 3 | A3 After | FlatList initial render (50 → 15) | 245.5 | 285 | Chưa xác minh | Samsung Galaxy S25 Ultra / Android 16 / RAM 12 GB / Release | 2026-12-21 | 10/10 hợp lệ; TTFR 236–272, TTI 266–299; nguồn chi tiết bên dưới |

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
