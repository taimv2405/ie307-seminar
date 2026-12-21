# Tiến độ thực hiện đề tài (Progress Tracker)

| Giai đoạn | Trạng thái | Ghi chú |
| :--- | :--- | :--- |
| **Giai đoạn 1: Cơ sở lý thuyết và đo lường baseline** | Đã đo baseline | Phiên cold start 20261221_113544_437: 10/10 hợp lệ, median TTFR 289,5 ms, TTI 314 ms. Đã ghi MEASUREMENTS.md; thiết bị Samsung Galaxy S25 Ultra / Android 16 / RAM 12 GB; Bundle Size đã ghi theo báo cáo Claude; điều kiện lịch sử chưa biết. |
| **Giai đoạn 2: Xây kịch bản app nặng** | Đã hoàn thành | Scaffold heavy app: `_layout.tsx` có 13 side-effect imports + 500k loop; `index.tsx` FlatList 500 items + nested text; log `[PERF] TTFR`/`[PERF] TTI`. Type check pass; không thêm runtime dependency. |
| **Giai đoạn 3: Phân tích và tìm điểm nghẽn** | PASS — frozen | Before 3491d29, tag startup-baseline-v1; A1.0 analysis reviewed with corrections. |
| **Giai đoạn 4: Áp dụng kỹ thuật tối ưu** | A2 measured — archive pending | A0 control: 290/312 ms; A1: 284.5/310 ms (archived separately); A2: 278/300 ms, 10/10 valid. |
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

## A2 — deferred synchronous computation (2026-12-21)

- A1 archived independently at `5135489` on `feat/startup-a1-deferred-imports` (exploratory benefit inconclusive; median TTFR/TTI 284.5/310 ms). Do not merge A1 source into A2. Its raw logs and detailed statistics are on the A1 branch. Local private dumps and unused A1 helpers preserved under `.ai-bridge/local-hold/`; `graphify-out/` remains local/untracked.
- A2 branch `feat/startup-a2-deferred-computation` starts at A0 `ed987ab`. Claude was blocked by Auto Mode; ChatGPT implemented scoped changes directly through CodexPro2. The same 500,000-iteration Math.sqrt(i)*Math.sin(i) loop runs once via a subsequent timer after the existing TTI log. DONE logs the numeric result; FAILED logs errors. No A1 import deferral; all 13 original static imports and splash, initial data, list and marker definitions unchanged. No dependency/config or Before changes observed in Git diff.
- `npx tsc --noEmit`: exit 0. `npm run lint`: exit 0, 0 errors, 3 inherited unused variable warnings. Reviewed source diff. Static checks only; no APK build, install, device measurement or commit performed yet. A0 computation result was unused, possible optimizer effects unresolved; deferred work remains synchronous and can block JS after the TTI proxy.
- `startup/docs/measure-a2.ps1`: separate A2 raw path; 1 validation + 10 measured runs, COLD/new PID, correct START/TTFR/TTI/DONE order, exactly one DONE, no FAILED, result near 574.5875411371703 (tolerance 0.001; reference calculated independently in JS, not on Hermes), plus Android TotalTime. Same 8s/3s protocol. Battery field whitelist only. Local APK identity recorded, installed bytes not verified. Compare with A0, not A1.
- A2 session `measurements_raw/after/a2-deferred-computation/20261221_164418_777`: user completed release benchmark; independent review of 26 files confirms 10/10 valid cold starts plus excluded validation, distinct PIDs, ordered markers, correct sum and CSV match. Supersedes earlier pre-build/pre-measurement status above. Median TTFR 278 ms (257–312), TTI 300 ms (287–333), TotalTime 311.5 ms; each 12 ms lower than A0 medians. DONE median 338.5 ms, DONE − TTI median 39.5 ms. Results and limitations recorded in MEASUREMENTS.md. No real responsiveness or statistical significance claim.
- Next: archive A2 source/script/docs/raw evidence in its branch, without staging local bridge/graphify files; then create independent A3 branch from A0 `ed987ab`. Candidate technique: reduce FlatList initial render count only, with initial visible content and scrolling checks; retain original workload/markers and all other settings. Do not merge A1/A2 into A3. No A2 commit or A3 implementation yet.
