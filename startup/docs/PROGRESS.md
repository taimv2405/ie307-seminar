# Tiến độ thực hiện đề tài (Progress Tracker)

| Giai đoạn | Trạng thái | Ghi chú |
| :--- | :--- | :--- |
| **Giai đoạn 1: Cơ sở lý thuyết và đo lường baseline** | Đã đo baseline | Phiên cold start 20261221_113544_437: 10/10 hợp lệ, median TTFR 289,5 ms, TTI 314 ms. Đã ghi MEASUREMENTS.md; thiết bị Samsung Galaxy S25 Ultra / Android 16 / RAM 12 GB; Bundle Size đã ghi theo báo cáo Claude; điều kiện lịch sử chưa biết. |
| **Giai đoạn 2: Xây kịch bản app nặng** | Đã hoàn thành | Scaffold heavy app: `_layout.tsx` có 13 side-effect imports + 500k loop; `index.tsx` FlatList 500 items + nested text; log `[PERF] TTFR`/`[PERF] TTI`. Type check pass; không thêm runtime dependency. |
| **Giai đoạn 3: Phân tích và tìm điểm nghẽn** | PASS — frozen | Before 3491d29, tag startup-baseline-v1; A1.0 analysis reviewed with corrections. |
| **Giai đoạn 4: Áp dụng kỹ thuật tối ưu** | Final validation PASS | A4 selected; paired Before → A4 TTFR 292.5 → 227 ms; TTI 320 → 259.5 ms; 10/10 pairs. |
| **Giai đoạn 5: Đánh giá, báo cáo và demo** | Đang thực hiện | Final Validation đã commit `8ae7aee`; đã có FINAL_REPORT.md và DEMO.md; chờ video thực tế và tích hợp nhóm. |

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

1. Quay và kiểm tra video Before/A4 ngoài benchmark theo DEMO.md.
2. Bàn giao FINAL_REPORT.md và số liệu chính thức để tích hợp PDF/LaTeX và PPTX.
3. Commit tài liệu bàn giao sau review; phối hợp merge theo quy trình nhóm, không tự merge/push khi chưa xác nhận.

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
- A0 session `measurements_raw/after/control/20261221_145617_603`: 10/10 valid, median TTFR 290 ms (252–304), TTI 312 ms (274–348). Raw logs independently reviewed; no outlier removal. APK/ABI/thermal metadata pending. No optimization implemented yet (A0 history).

## A3 — FlatList initial render count (2026-12-21)

- Branch `feat/startup-a3-initial-render`, HEAD verified at A0 `ed987ab`; tracked tree initially clean. A1 and A2 were independent trials; A2 measured 278/300 ms and was documented on its own branch in the previous session, exact archive commit not reverified here.
- Only runtime source change in `startup/after/src/app/index.tsx`: `initialNumToRender={50}` → `15`. Conservative test value, not established optimum. All 500 items, nested contents, 13 static imports, original 500k synchronous computation, splash, TTFR/TTI, other FlatList settings, configs and dependencies unchanged. Keep existing potentially inaccurate fixed ROW_HEIGHT=60 assumption unchanged to avoid confounding.
- References checked: Expo SDK 58 (https://docs.expo.dev/versions/v58.0.0/) and docs index, React Native 0.88 (https://reactnative.dev/docs/0.88/optimizing-flatlist-configuration). Reduced initial batch may reduce startup rendering work but must still fill viewport; 70% fewer configured initial items does not imply 70% latency reduction.
- `npx tsc --noEmit`: exit 0. `npm run lint`: exit 0, 4 inherited unused-variable warnings, 0 errors.
- `startup/docs/measure-a3.ps1`: A3-specific session, operator-attested visual smoke check, local/installed APK hashes when accessible, filtered battery data, COLD/new PID/ordered TTFR/TTI markers, 1 validation + 10 measured runs, 8s/3s, TotalTime. Script static review only; PowerShell execution, fresh release build/install and device measurement still pending.
- A3 session `measurements_raw/after/a3-initial-render/20261221_171348_167`: user completed benchmark; previous independent review of all 26 files found 11 COLD/ok launches, distinct new app PIDs, ordered markers, 10/10 CSV agreement. Run 0 excluded. Session records matching local and installed APK hashes, operator-attested UI smoke pass; not independently rehashed or visually verified. Supersedes earlier pre-measurement status above.
- A3 median TTFR 245.5 ms (236–272), TTI 285 ms (266–299), Android TotalTime 262.5 ms (253–291); changes vs A0 −15.34%, −8.65%, −18.86%. Median TTI − TTFR 30.5 ms vs A0 24.5 ms. Battery 34.0→34.3°C, 100% USB powered. Results/limitations recorded in MEASUREMENTS.md. Single-session comparisons descriptive, not proof of statistical significance or actual input responsiveness.
- A3 archive subsequently verified at `ffed596` on `feat/startup-a3-initial-render`; A4 branch created from that commit.

## A4 — Combined follow-up (A3 + A2)

- Branch `feat/startup-a4-combined` from A3 `ffed596`, original A3 archive and A0/Before unchanged. A4 adds one technique (A2-style computation deferral) relative to A3; combined experiment after independent single-technique trials, not a substitute for them.
- Keep `initialNumToRender=15` and all 500 items, nested text, other FlatList settings, 13 original imports, splash and TTFR/TTI instrumentation. Move the same 500,000-iteration loop from module scope to a once-per-process timer after TTI. Emits DEFERRED_COMPUTE_DONE with numeric sum or FAILED; A2 semantics reconstructed (not a byte-for-byte checkout of A2). No A1 import deferral, dependency or config changes.
- `npx tsc --noEmit`: exit 0. `npm run lint`: exit 0, 3 inherited unused-variable warnings, no errors.
- A4 script `startup/docs/measure-a4.ps1` derived from successful A3 script; same cold-start protocol, source/branch guard, known A2/A3 APK hash rejection, installed/local APK hash check where accessible, one DONE/no FAILED, PID/order, sum tolerance 0.001, DONE from START and DONE−TTI. Retains operator-reported visual smoke check. Script statically reviewed only, not executed on device.
- A4 session `measurements_raw/after/a4-combined/20261221_183804_201`: 26 files independently reviewed, 11 COLD/ok distinct PIDs, all markers and sums valid, CSV matches 10/10 formal runs. Warm-up excluded. Session-recorded matching APK hashes and operator-attested UI smoke pass; no independent device rehash or visual verification. Supersedes earlier pre-measurement status.
- A4 median TTFR 218 ms (202–258), TTI 258.5 ms (229–296), TotalTime 234.5 ms (219–274); relative to A0 −24.83%, −17.15%, −27.51%; relative to A3 −11.20%, −9.30%, −10.67%. DONE median 301 ms; DONE−TTI 40 ms. Battery 37.7→36.9°C, USB powered at 100%. Full evidence/statistics and limitations in MEASUREMENTS.md.
- A4 archive confirmed at `41e1f13` on `feat/startup-a4-combined`.

## Final validation — Before vs A4

- Branch `feat/startup-final-validation` created from archived A4 `41e1f13`. No runtime source or dependency/config changes. A4 remains provisional.
- Practical final validation repeats archived Before and A4 in a single paired session using the two already installed, separately identified APKs (strict SHA256 checks at start/end). Ten measured pairs, alternating AB/BA equally (five each), one excluded warm-up pair, 8s wait/3s rest per launch; force-stop both test packages, keep app data intact. Record filtered battery snapshots after each pair. Same device/display settings and no other interaction during benchmark.
- Script `startup/docs/measure-final.ps1` prepared, static inspection only; not run on PowerShell/device. If expected historical Before or A4 hash cannot be verified, stop and resolve provenance; do not bypass hash checks.
- Decision rule before results: both TTFR and TTI medians lower for A4, majority of within-pair comparisons lower for both metrics (ties not wins), all valid runs and operator-reported viewport/scroll smoke pass. Report actual paired differences and counts incl. losses/ties, ranges and battery variation; no statistical significance assertion. If not met or visible regression, revisit A3 or retest conditions. A3 and A0 not included in this pragmatic paired repeat because their After APKs share package and may need rebuilds; their prior independent sessions remain descriptive, so this cannot confirm A4's incremental advantage over A3 under matched conditions. No proof of actual input latency; DONE remains separate measure.
- Final validation session `measurements_raw/final-validation/20261221_191431_975`: independent marker/launch audit confirms all 22 COLD/ok launches with distinct PIDs, valid marker order, alternating sequence and 20/20 CSV match; all 11 A4 sums correct. APK identity records match at both endpoints; 99% battery USB and 35.8–36.2°C. Operator smoke pass; no independent visual/input-latency verification.
- Final paired medians Before → A4: TTFR 292.5 → 227 ms (−22.39%), TTI 320 → 259.5 ms (−18.91%), TotalTime 322.5 → 244.5 ms (−24.19%); each 10 wins, 0 losses, 0 ties. A4 DONE median 306 ms, DONE−TTI 50.5 ms. PASS by predeclared practical criteria; A4 selected for seminar. Earlier exploratory values remain separate; no statistical significance or genuine input-latency claim. Final validation data and limitations recorded in MEASUREMENTS.md.
- Final Validation archive independently confirmed at `8ae7aee` on `feat/startup-final-validation`; tracked tree clean at start of report session. `.ai-bridge/` and `graphify-out/` remain untracked.
- Phase 5: prepared FINAL_REPORT.md and DEMO.md using the paired results, verified Expo/React/RN lockfile versions and current A4 source; clarified proxies and historical limitations. No runtime source, dependencies, build configuration or raw measurement changes; no fresh build/benchmark. Actual recording, group PDF/LaTeX/PPTX and team integration remain pending. No merge/push performed.
- Integration preflight: report/demo commit `32974a1` confirmed. User-provided Git branch output records A1 `5135489` and A2 `ce01bb5`. Fetch advanced `origin/main` from `f447363` to `ca5070e`; no merge or rebase performed. Fixed one trailing whitespace in `BASELINE_CLOSURE.md` and recorded A2 archive ref in FINAL_REPORT.md. Pending: full path scope check, Before tag target and source integrity, trial evidence inventory, upstream overlap review, demo and team-approved PR. No source/dependency/build/raw changes.
