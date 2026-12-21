# Bảng số liệu đo lường Startup-Time (Measurements)

Dùng để ghi lại kết quả Before / After cho báo cáo seminar.

| STT | Kịch bản / Màn hình | Kỹ thuật áp dụng | TTFR (ms) | TTI (ms) | Bundle Size (KiB) | Thiết bị / Môi trường | Ngày đo | Ghi chú |
| :---: | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | Baseline (App nặng), cold start | Chưa tối ưu (Gốc) | 289.5 | 314.0 | 3321.6 | Samsung Galaxy S25 Ultra / Android 16 / RAM 12 GB / Release | 2026-12-21 | 10/10 hợp lệ; TTFR 271–314 ms, TTI 301–335 ms |
| 2 | A0 After Control | Chưa tối ưu | 290 | 312 | Chưa xác minh | Cùng thiết bị theo protocol | 2026-12-21 | 10/10 hợp lệ; TTFR 252–304, TTI 274–348 |
| 3 | A1 Deferred import (expo-device) | Yêu cầu import sau TTI | 284.5 | 310 | Chưa xác minh | Galaxy S25 Ultra / Android 16 / RAM 12 GB / Release | 2026-12-21 | 10/10 hợp lệ; TTFR 266–316, TTI 304–339; hiệu quả chưa rõ |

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

## A1 — Deferred import of expo-device (2026-12-21)

- Session: [20261221_160052_160](measurements_raw/after/a1-deferred-imports/20261221_160052_160/). Source branch `feat/startup-a1-deferred-imports` based on `ed987ab`; source implementation was uncommitted during measurement.
- All 11 launches (including Run 0 validation) report COLD/ok with distinct new app PIDs. START ≤ process start ≤ TTFR ≤ TTI ≤ DONE, exactly one matching expo-device DONE per launch and no FAILED marker. Independently recomputed all 10 rows from epoch logs; CSV matches 10/10. No runs dropped.
- Validation Run 0: TTFR 309 ms, TTI 339 ms, DONE 356 ms, after-TTI 17 ms, TotalTime 323 ms. Excluded from statistics.
- Local APK SHA-256: `706AC8C03ED87416A9DF6DFD72DBFF27DCD06851A8AEA149AB96AF6545FF2EDA`; 101,073,339 bytes. Installed package path recorded, not installed APK hash; ABI, Hermes/bundle size and exact APK-to-source provenance not independently established.
- Battery snapshots: 100%, 34.8 °C, USB connected/full at start and end. See [minimal battery summary](measurements_raw/after/a1-deferred-imports/20261221_160052_160/battery_summary.txt); full Samsung dumps contain unrelated private data, retained locally and ignored by Git. Battery temperature is not SoC temperature; A0 conditions remain unknown.

| Run | TTFR (ms) | TTI (ms) | DONE from START (ms) | DONE − TTI (ms) | TotalTime (ms) |
|---|---:|---:|---:|---:|---:|
| 1 | 289 | 312 | 320 | 8 | 318 |
| 2 | 273 | 314 | 333 | 19 | 285 |
| 3 | 266 | 310 | 315 | 5 | 317 |
| 4 | 286 | 308 | 315 | 7 | 312 |
| 5 | 267 | 311 | 315 | 4 | 317 |
| 6 | 285 | 307 | 319 | 12 | 312 |
| 7 | 316 | 339 | 349 | 10 | 345 |
| 8 | 282 | 304 | 316 | 12 | 313 |
| 9 | 287 | 309 | 313 | 4 | 316 |
| 10 | 284 | 310 | 320 | 10 | 314 |

| Metric | Median | Mean | Min | Max |
|---|---:|---:|---:|---:|
| TTFR | 284.5 | 283.5 | 266 | 316 |
| TTI | 310 | 312.4 | 304 | 339 |
| DONE from START | 317.5 | 321.5 | 313 | 349 |
| DONE − TTI | 9 | 9.1 | 4 | 19 |
| TTI − TTFR | 23 | 28.9 | 22 | 44 |
| TotalTime | 315 | 314.9 | 285 | 345 |

Compared with A0: TTFR median −5.5 ms (−1.90%), TTI median −2 ms (−0.64%), TotalTime median −8.5 ms (−2.63%). TTFR mean +1 ms, TTI mean +2 ms. Ranges overlap substantially, conditions at A0 not known and only one session per arm. Descriptive result only; no claim of statistical significance or causal benefit. DONE establishes completion of the requested import after the TTI proxy, not absence of alternate earlier evaluation or proof of actual UI interactivity. **Conclusion: exploratory experiment complete; startup benefit inconclusive. Do not automatically retain A1 in combined optimization.** Functional scroll smoke test not independently observed.
