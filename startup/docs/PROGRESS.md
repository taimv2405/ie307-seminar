# Tiến độ thực hiện đề tài (Progress Tracker)

| Giai đoạn | Trạng thái | Ghi chú |
| :--- | :--- | :--- |
| **Giai đoạn 1: Cơ sở lý thuyết và đo lường baseline** | Đã đo baseline | Phiên cold start 20261221_113544_437: 10/10 hợp lệ, median TTFR 289,5 ms, TTI 314 ms. Đã ghi MEASUREMENTS.md; thiết bị Samsung Galaxy S25 Ultra / Android 16 / RAM 12 GB; Bundle Size đã ghi theo báo cáo Claude; điều kiện lịch sử chưa biết. |
| **Giai đoạn 2: Xây kịch bản app nặng** | Đã hoàn thành | Scaffold heavy app: `_layout.tsx` có 13 side-effect imports + 500k loop; `index.tsx` FlatList 500 items + nested text; log `[PERF] TTFR`/`[PERF] TTI`. Type check pass; không thêm runtime dependency. |
| **Giai đoạn 3: Phân tích và tìm điểm nghẽn** | PASS — frozen | Before 3491d29, tag startup-baseline-v1; A1.0 analysis reviewed with corrections. |
| **Giai đoạn 4: Áp dụng kỹ thuật tối ưu** | A0 control measured | Commit 1192f99; TTFR 290 ms, TTI 312 ms; chưa tối ưu. |
| **Giai đoạn 5: Đánh giá, báo cáo và demo** | Chưa bắt đầu | |

## Quyết định đã chốt

- Chỉ số chính: cold start.
- Nền tảng: Android, thiết bị thật, release build.
- Mỗi kịch bản đo 10 lần, báo cáo trung vị kèm min–max.
- Mỗi kỹ thuật tối ưu đo riêng, trên một nhánh git riêng.
- Không dùng `React.memo`, `useMemo`, `useCallback` cho startup-time.

## Câu hỏi cho nhóm trưởng

1. **React Compiler** đã bật sẵn trong `app.json`. Mặc định tạm thời: giữ nguyên, coi là một phần của baseline. Chờ nhóm trưởng xác nhận. Nếu muốn so sánh với bản tắt thì cần sửa cấu hình.
2. **`inlineRequires` của Metro**: có được bật không, hay mỗi người chỉ làm `require` hoãn trong code?
3. **Release build**: cách sinh thư mục native (`expo prebuild` hoặc `expo run:android --variant release`) có làm thay đổi file dùng chung không? Có đưa `android/`, `ios/` vào repo không?
4. **Công cụ phân tích bottleneck**: ngoài log thủ công, nhóm trưởng có đề xuất công cụ nào không (không thêm package)?
5. **Nền tảng đo**: phần startup-time đo Android. Nhóm có muốn thống nhất một nền tảng chung cho cả nhóm không?
6. **Sản phẩm cuối**: mỗi người một phần riêng hay một báo cáo chung? Cần đối chiếu README, chưa xác nhận.
7. **ESLint**: manifest và lockfile đã thay đổi so với main do bổ sung ESLint và eslint-config-expo. Người dùng đã phê duyệt giữ hai package hiện có; không thêm package khác.

## Việc tiếp theo

1. Hoàn thiện metadata APK/ABI và điều kiện đo A0 nếu có bằng chứng.
2. Commit raw A0 và tài liệu; tạo nhánh A1 riêng từ control.
3. Thử một kỹ thuật deferred imports, giữ workload và kiểm tra readiness.

## Quy tắc về package

Xem `startup/CLAUDE.md`.

## Đồng bộ với main

- Đã tạo nhánh `feat/startup` từ `origin/main` và chuyển baseline vào `startup/before/`.
- Giữ `app.json` của main; manifest và lockfile có thay đổi ESLint cần duyệt. Tài liệu nằm trong `startup/docs/`.
- Chỉ tạo `startup/after/` sau khi build release và đo thử baseline. Đổi định danh ứng dụng theo README gốc.
- TypeScript pass tại `startup/before/`. ChatGPT đã chạy lại TypeScript và npm run lint, cả hai exit 0; Claude báo 4 lint warnings.
- Mốc TTI hiện dùng `setTimeout(..., 0)` sau effect, là mốc xấp xỉ đã kiểm chứng thứ tự trong phiên baseline. TTFR lấy từ `onLayout`, cũng là xấp xỉ.

## Build release trên Windows (lịch sử)

- Build baseline thất bại do Ninja báo `Filename longer than 260 characters` ở task `:app:buildCMakeRelWithDebInfo[arm64-v8a]`.
- Đã đặt thư mục staging của CMake thành `D:/cxx/before` và truyền `-DCMAKE_OBJECT_PATH_MAX=200` trong `startup/before/android/app/build.gradle`. Cần build lại để xác nhận hiệu quả. Thay đổi này nằm trong thư mục Android được sinh tự động, cần thiết lập lại nếu chạy prebuild clean.
- Kiểm tra Git hiện thấy `package.json` và lockfile đã thay đổi do có ESLint và `eslint-config-expo`. Cần xác nhận thay đổi dependency với nhóm trưởng.

## Cập nhật runbook đo trên Windows (2026-12-21, lịch sử)

- Chuyển RUNBOOK.md sang PowerShell, tự lấy package từ app.json, chọn serial ADB cụ thể; bỏ cú pháp Bash/background logcat và tránh prebuild --clean làm mất cấu hình CMake cục bộ.
- Run 0 để kiểm chứng, 10 run cold start chính thức; log và CSV tách theo phiên, dừng nếu thiếu/trùng mốc hoặc TTI trước TTFR. Công thức T0, TTFR, TTI giữ nguyên.
- Chưa chạy script trên điện thoại thật; cần xác minh log release, thứ tự hai mốc và thu dữ liệu baseline. Không đổi source app, package hoặc cấu hình build trong lượt sửa tài liệu này.

## Kiểm chứng Run 2 và sửa instrumentation (2026-12-21, lịch sử)

- Log `measurements_raw/before/20261221_015132_627/run_2.txt`: START=1797792717.456, TTFR=1797792717.766 (310 ms), TTI=1797792717.765 (309 ms). Script dừng đúng vì TTI trước TTFR. Giữ nguyên log cũ, không dùng làm baseline chính thức.
- Sửa `startup/before/src/app/index.tsx`: timer TTI chỉ được lên lịch sau khi cả mount effect và layout đầu tiên xảy ra; cleanup khi unmount. Giữ nguyên workload 500 item, cấu hình FlatList và dependency. Cả hai chỉ là proxy; không chứng minh paint hoặc khả năng xử lý thao tác thật.
- Cần build/cài lại APK release, chạy Run 0 và 10 lần cold start từ đầu, dùng chung instrumentation mới cho Before/After. Chưa xác minh APK mới trên thiết bị thật.
- TypeScript (`npx tsc --noEmit`) pass; ESLint (`npm run lint`) pass, 0 lỗi và 4 cảnh báo unused variables từ `_layout.tsx` (không sửa workload baseline).

## Kết quả baseline kiểm chứng (2026-12-21)

- Phiên `measurements_raw/before/20261221_113544_437`: 1 warm-up và 10 cold start. Toàn bộ 10 lần hợp lệ, PID mới, START ≤ TTFR ≤ TTI, đối chiếu CSV với logcat khớp 10/10.
- TTFR median **289,5 ms** (min–max 271–314), TTI median **314 ms** (301–335), TotalTime median 320 ms (tham khảo). Không loại outlier; Run 0 không tính.
- Đã cập nhật `startup/docs/MEASUREMENTS.md`. Thiết bị Samsung Galaxy S25 Ultra / Android 16 / RAM 12 GB (người đo cung cấp). Bundle đã ghi theo báo cáo Claude; điều kiện lịch sử chưa biết; không trộn log từ phiên instrumentation cũ. Chưa tạo bản after hoặc thay đổi code.

## Review cuối Before

- Thống kê PASS; phân tích tĩnh và giới hạn bằng chứng xem `BASELINE_CLOSURE.md`. Không bắt buộc profiling trước freeze.
- Người dùng đã phê duyệt giữ hai dev dependencies ESLint và tiếp tục freeze; chờ thực hiện commit/tag. Không stage `.ai-bridge/`, APK, keystore, cache hay build outputs; rà soát raw logs trước staging.

- Review handoff freeze: Claude dừng đúng do chưa duyệt ESLint, nhưng ghi Frozen trước commit/tag. ChatGPT sửa lại trạng thái; HEAD vẫn f447363, chưa có After.


## A0.2 review (2026-12-21)

- Before frozen at `3491d29` / `startup-baseline-v1`; After control committed at `1192f99`, independently confirmed by workspace Git status. Earlier pending statements are historical.
- A0 session `measurements_raw/after/control/20261221_145617_603`: 10/10 valid, median TTFR 290 ms (252–304), TTI 312 ms (274–348). Raw logs independently reviewed; no outlier removal. APK/ABI/thermal metadata pending. No optimization implemented at A0.

## A1.2 independent review (2026-12-21)

- Branch `feat/startup-a1-deferred-imports` at `ed987ab`; parent control and frozen Before tag unchanged. A1 implementation is uncommitted.
- ChatGPT corrected Claude's helper: only `expo-device` is requested, once per JS module lifetime, in a subsequent timer after the existing TTI log. One DONE or FAILED marker; false result on import failure. Other 12 imports, workload, splash, TTFR/TTI logic and FlatList unchanged. No package/config changes observed in Git status.
- Independent `npx tsc --noEmit`: exit 0; `npm run lint`: exit 0, 0 errors, 6 warnings (4 inherited plus 2 in unused `useEffectOnce.ts`). Unused `src/perf/index.ts` and `src/perf/useEffectOnce.ts` are untracked, not in the application import path; do not stage them. Removal requires explicit permission.
- Direct app source search finds no other expo-device import, but connector blocks node_modules inspection. Indirect eager evaluation is not independently established; do not infer actual deferred evaluation merely from DONE. Obtain installed dependency evidence before claiming A1 is a validated technique. No native code splitting claim.
- A1-specific measurement script `startup/docs/measure-a1.ps1` prepared, not run on PowerShell/device. Requires cold launch, matching newly started PID, exactly one DONE and no FAILED, same 8s/3s protocol, 1 validation + 10 measured runs. Captures local APK hash/size and battery snapshots; does not prove installed APK bytes match.
- Status: source corrected, static checks PASS with warnings; release/functional/benchmark validation remains pending.

## A1.2 dependency review follow-up

- Claude reported no alternate eager path, but supplied neither exact dependency source excerpts nor a traversal/search of installed dependencies. Searching `Device.` in application code and absence of `sideEffects` do not establish evaluation behavior. Public Expo source on main reads device constants at module scope, contradicting the blanket claim that native access occurs only when the consumer reads an API; exact installed SDK 58 version could not be independently fetched/read. Lockfile search for the exact dependency key `"expo-device"` yields only the root declaration at line 14 (useful but not proof of runtime graph).
- Independent decision: permit an exploratory A1 release build and cold-start measurement as the smallest scoped experiment. Record the dependency/evaluation uncertainty and do not label actual module evaluation as proven or interpret a small median difference causally. If local inspection finds an alternate eager path, mark A1 ineffective/blocked rather than treating import completion as deferred evaluation. No further source changes in this review.

## A1 measurement review — 2026-12-21

- Session `measurements_raw/after/a1-deferred-imports/20261221_160052_160`: all 11 launches cold/ok, fresh PIDs, correct marker order and exactly one DONE with no FAILED; all 10 measured CSV rows independently match raw timestamps.
- Median TTFR 284.5 ms (−1.90% vs A0), TTI 310 ms (−0.64%); mean TTFR 283.5 ms and TTI 312.4 ms are slightly higher than A0. DONE − TTI median 9 ms, range 4–19 ms. See MEASUREMENTS.md for all runs, limits and artifact details. Exploratory measurement complete, benefit inconclusive; no unconditional retention of A1 in final optimized app.
- Battery 100%, 34.8 °C at both endpoints, USB powered and full; original Samsung dumps retain private data locally, ignored by session .gitignore; only battery_summary.txt is intended for shared repository. Future scripts must collect only relevant fields. Preserve the original A1 script and logs as historical evidence; do not reuse full battery dump for future sessions.
- Next: archive A1 on its experiment branch without pushing or changing A0/Before. Stage only the reviewed A1 source, measurement script, docs and allowed session files; exclude unused perf/index.ts and perf/useEffectOnce.ts, .ai-bridge, full battery dumps and build outputs. Record actual commit. Start A2 independently from A0 (ed987ab), not A1; defer the same 500,000-iteration synchronous workload rather than remove it. Source/marker behavior to be reviewed before A2 measurement.
- A1 archive commit not yet made.
