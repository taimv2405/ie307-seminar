# Bảng số liệu đo lường Startup-Time (Measurements)

Dùng để ghi lại kết quả Before / After cho báo cáo seminar.

| STT | Kịch bản / Màn hình | Kỹ thuật áp dụng | TTFR (ms) | TTI (ms) | Bundle Size (KiB) | Thiết bị / Môi trường | Ngày đo | Ghi chú |
| :---: | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | Baseline (App nặng), cold start | Chưa tối ưu (Gốc) | 289.5 | 314.0 | 3321.6 | Samsung Galaxy S25 Ultra / Android 16 / RAM 12 GB / Release | 2026-12-21 | 10/10 hợp lệ; TTFR 271–314 ms, TTI 301–335 ms |
| 2 | A0 After Control | Chưa tối ưu | 290 | 312 | Chưa xác minh | Cùng thiết bị theo protocol | 2026-12-21 | 10/10 hợp lệ; TTFR 252–304, TTI 274–348 |
| 3 | A2 After | Deferred synchronous computation | 278 | 300 | Chưa xác minh | Samsung Galaxy S25 Ultra / Android 16 / RAM 12 GB / Release | 2026-12-21 | 10/10 hợp lệ; TTFR 257–312, TTI 287–333; DONE − TTI median 39.5 ms |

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

## A2 — Deferred synchronous computation (2026-12-21)

- Independent branch `feat/startup-a2-deferred-computation` from A0 `ed987ab`. The original 500,000-iteration computation is scheduled once after the existing TTI marker; no import deferral or FlatList/config/dependency changes.
- Session [20261221_164418_777](measurements_raw/after/a2-deferred-computation/20261221_164418_777/), [results.csv](measurements_raw/after/a2-deferred-computation/20261221_164418_777/results.csv); all 26 files independently reviewed. Package `com.ie307.startup.after`; ADB serial `R5CY817B9HP`, Samsung Galaxy S25 Ultra / Android 16 / 12 GB RAM (device specifications supplied by user).
- Protocol: release cold start, 1 validation run excluded + 10 formal runs, 8 s wait / 3 s rest. All 11 launches COLD/ok with distinct new app PIDs; START ≤ process start ≤ TTFR ≤ TTI ≤ DONE; exactly one DONE, no FAILED. Recomputed epoch differences and TotalTime match all 10 CSV rows. All 11 sums = 574.5875411371776, matching independent reference 574.5875411371703 within 0.001. No outlier exclusion.
- Session metadata: local APK SHA-256 `48F1F03877FC6B3C5E804BDE56840B79959D267B2DB6A0775AF20E67B4E1F3A9`, 101,070,403 bytes. Installed package path recorded, but installed APK byte identity, source/build provenance, ABI and bundle size not independently verified.
- Battery: 100% / USB powered / status 5 (full) at both endpoints; battery temperature 32.9°C → 33.5°C (not SoC temperature). A0 environmental conditions remain unknown.

### Per-run results (ms)

| Run | TTFR | TTI | DONE from START | DONE − TTI | TotalTime |
|---:|---:|---:|---:|---:|---:|
| 0 (validation, excluded) | 284 | 306 | 345 | 39 | 311 |
| 1 | 288 | 310 | 334 | 24 | 316 |
| 2 | 257 | 287 | 340 | 53 | 273 |
| 3 | 312 | 332 | 373 | 41 | 341 |
| 4 | 273 | 295 | 337 | 42 | 299 |
| 5 | 312 | 333 | 364 | 31 | 339 |
| 6 | 269 | 291 | 336 | 45 | 298 |
| 7 | 264 | 295 | 340 | 45 | 321 |
| 8 | 286 | 308 | 346 | 38 | 314 |
| 9 | 277 | 299 | 320 | 21 | 304 |
| 10 | 279 | 301 | 337 | 36 | 309 |

### Statistics (Run 1–10, ms)

| Metric | Median | Mean | Min | Max |
|---|---:|---:|---:|---:|
| TTFR | 278 | 281.7 | 257 | 312 |
| TTI | 300 | 305.1 | 287 | 333 |
| TTI − TTFR | 22 | 23.4 | 20 | 31 |
| DONE from START | 338.5 | 342.7 | 320 | 373 |
| DONE − TTI | 39.5 | 37.6 | 21 | 53 |
| TotalTime (reference) | 311.5 | 311.4 | 273 | 341 |

### Comparison against A0 (descriptive)

| Metric | A0 median (ms) | A2 median (ms) | A2 − A0 (ms) | Relative change |
|---|---:|---:|---:|---:|
| TTFR | 290 | 278 | −12 | −4.14% |
| TTI | 312 | 300 | −12 | −3.85% |
| TotalTime (reference) | 323.5 | 311.5 | −12 | −3.71% |

A2 has the lowest observed TTFR/TTI medians among independent trials so far. A1 (archive commit `5135489` on `feat/startup-a1-deferred-imports`) had median TTFR/TTI 284.5/310 ms; its evidence is on that branch, not merged into A2. Compare each technique against A0, not sequentially with A1.

**Limitations:** A0/A2 ranges overlap; single sessions and unverified matching environmental conditions do not establish statistical significance or a causal speedup. A0 calculation result was unused (optimizer effects unresolved). A2 still blocks the JS thread while the deferred computation runs; DONE − TTI includes scheduling delay and is not pure compute duration or input latency. TTFR/TTI are unchanged layout/timer proxies; real input responsiveness, paint, and functional scrolling were not independently verified. A2 is an exploratory candidate, not a final selected or combined optimization.
