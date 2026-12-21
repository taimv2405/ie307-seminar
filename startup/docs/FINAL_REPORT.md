# Tối ưu hóa thời gian khởi động ứng dụng React Native — Seminar IE307

Bản nội dung bàn giao cho báo cáo chung. Phạm vi: Android cold start. Số liệu chính thức lấy từ phiên Final Validation ngày 2026-12-21, không lấy từ các phiên thử nghiệm riêng lẻ.

## 1. Giới thiệu

Thời gian khởi động ảnh hưởng đến thời điểm người dùng nhìn thấy nội dung và có thể bắt đầu sử dụng ứng dụng. Cold start phải khởi tạo tiến trình mới, nạp môi trường runtime và dựng giao diện. Công việc đồng bộ trên JS thread và việc dựng quá nhiều phần tử ban đầu có thể kéo dài đường khởi động. Đề tài dùng một ứng dụng Expo/React Native mô phỏng các chi phí này, thử từng kỹ thuật rồi kiểm chứng bản kết hợp.

## 2. Hiện thực

### 2.1. Môi trường và công cụ

- Máy đo: Samsung Galaxy S25 Ultra, Android 16, RAM 12 GB (thông tin người đo cung cấp).
- Máy phát triển: Windows, PowerShell, Android SDK/ADB, Gradle, CMake/Ninja; hai APK release cài đồng thời trên thiết bị thật.
- Expo 58.1.4, React Native 0.88.2, React 19.3.0 (phiên bản khai báo trong lockfile After đã kiểm tra); Expo Router, expo-splash-screen, FlatList.
- ADB logcat với timestamp epoch, marker JS và am start -W. Không cần Metro khi chạy APK release đã đo.
- React Compiler đã bật từ baseline, giữ nguyên; không thêm runtime dependency, không áp dụng cấu hình Metro/Babel mới. Hai dev dependencies ESLint và eslint-config-expo được duyệt giữ lại.

### 2.2. Cài đặt và cấu hình

Từ root repo, thực hiện riêng với startup/before và startup/after; chạy npm ci theo lockfile, npx tsc --noEmit và npm run lint (config đã có); build bằng npx expo run:android --variant release. Xem [RUNBOOK.md](RUNBOOK.md) để xử lý Android native build, ADB và đo. Không sao chép node_modules/android/ios khi tạo After. Không cần rebuild hai APK đã xác nhận chỉ để quay demo.

Before có package com.ie307.startup.before, After com.ie307.startup.after; name, slug, scheme và iOS bundleIdentifier khác nhau. Hai app có cùng danh sách 500 item, mỗi item có 10 nested text (giá trị số ngẫu nhiên mỗi process), các import gốc, tài nguyên splash và các tham số FlatList khác giữ nguyên.

### 2.3. Thiết kế baseline và kỹ thuật

- Before: 13 side-effect imports ở root layout; vòng lặp đồng bộ 500.000 lần tính tổng sqrt(i) * sin(i) ở module scope, kết quả không được UI sử dụng; FlatList dựng 50 item ban đầu. Đây là các điểm nghẽn tiềm năng từ phân tích mã và thử nghiệm, không phải phân rã thời gian bằng profiler.
- A0: After control xuất phát từ Before, đổi định danh để cùng cài được; không tối ưu workload.
- A1: thử hoãn import trên nhánh độc lập; mức cải thiện quan sát nhỏ, không chọn vào bản cuối.
- A2: hoãn cùng phép tính đến sau marker TTI, dùng timer và guard một lần mỗi process; không chuyển sang background thread, không loại bỏ phép tính.
- A3: giảm initialNumToRender từ 50 xuống 15; 500 item vẫn tồn tại. Giảm số item cấu hình ban đầu 70%, không đồng nghĩa giảm 70% latency.
- A4: giữ A3 rồi tích hợp kỹ thuật A2. _layout.tsx bỏ vòng lặp tại module scope, index.tsx gọi scheduleDeferredComputation sau log TTI, src/perf/deferredCompute.ts chạy vòng lặp và ghi DONE hoặc FAILED. A4 không chứa kỹ thuật A1. Sau khi cả mount effect và root onLayout xảy ra, timer ghi TTI và lên lịch tác vụ hoãn bằng timer tiếp theo; marker DONE kiểm chứng tác vụ đã thực hiện.

### 2.4. Phương pháp đo

T0 là timestamp ActivityTaskManager START của package đích. TTFR = timestamp marker [PERF] TTFR (root onLayout đầu tiên) trừ T0; TTI = timestamp [PERF] TTI (timer JS sau mount effect và first layout) trừ T0; nhân 1000 để ra ms khi timestamp tính bằng giây. Đây là các proxy, không phải thời điểm pixel thực sự xuất hiện hay phép đo thao tác thực tế. Android TotalTime từ am start -W là chỉ số tham khảo độc lập.

Với từng trial, build release, force-stop trước mỗi lần chạy, một validation không tính và 10 lượt đo chính thức; báo cáo trung vị và min–max. Với bản cuối, chạy một cặp validation và 10 cặp Before/A4, 5 cặp AB và 5 cặp BA xen kẽ. Force-stop cả hai package, không xóa app data; chờ log 8 giây và nghỉ 3 giây mỗi lượt. Không quay màn hình khi benchmark, không loại outlier. Kiểm tra COLD/ok, PID mới, thứ tự START/process/TTFR/TTI; A4 phải có đúng một DONE với sum gần giá trị tham chiếu, không FAILED. Kiểm tra hash APK đầu/cuối và ghi snapshot pin.

### 2.5. Thử nghiệm thăm dò

| Cấu hình | TTFR median (ms) | TTI median (ms) |
|---|---:|---:|
| Before (baseline ban đầu) | 289.5 | 314 |
| A0 control | 290 | 312 |
| A1 deferred imports | 284.5 | 310 |
| A2 deferred computation | 278 | 300 |
| A3 initial render | 245.5 | 285 |
| A4 kết hợp | 218 | 258.5 |

A0–A3 là các thử nghiệm riêng, A4 kết hợp A3 + A2 sau khi thử riêng. Các phiên đo khác thời điểm, điều kiện chưa đồng nhất hoàn toàn; bảng dùng mô tả xu hướng, không chứng minh ý nghĩa thống kê hoặc đóng góp cộng dồn. Chọn A4 để kiểm chứng trực tiếp với Before.

### 2.6. Kết quả chính thức — Final Validation

Session [20261221_191431_975](measurements_raw/final-validation/20261221_191431_975/), [results.csv](measurements_raw/final-validation/20261221_191431_975/results.csv). Toàn bộ 22 launch COLD/ok (2 validation, 20 chính thức), 20/20 dòng CSV khớp log; 10 cặp hợp lệ. Pin 99% tại hai đầu, USB powered, nhiệt độ pin 35.8–36.2°C.

| Chỉ số (ms) | Before median (min–max) | A4 median (min–max) | Giảm tuyệt đối (chênh median) | Giảm tương đối | Số cặp A4 nhanh hơn |
|---|---:|---:|---:|---:|---:|
| TTFR | 292.5 (283–333) | 227 (203–253) | 65.5 | 22.39% | 10/10 |
| TTI | 320 (306–355) | 259.5 (235–279) | 60.5 | 18.91% | 10/10 |
| Android TotalTime (tham khảo) | 322.5 (307–370) | 244.5 (211–272) | 78 | 24.19% | 10/10 |

Mức giảm = (median Before − median After) / median Before × 100%. Trung vị chênh lệch theo từng cặp TTFR/TTI/TotalTime lần lượt 67/59/81.5 ms, khác với chênh lệch hai trung vị. A4 DONE median 306 ms, DONE−TTI median 50.5 ms (31–60); 11/11 tổng tính toán cùng giá trị 574.5875411371776, trong ngưỡng sai số 0.001. DONE−TTI gồm độ trễ lập lịch, không phải thời gian tính toán thuần.

Kết luận thực nghiệm: PASS theo tiêu chí định trước (hai median proxy thấp hơn, đa số cặp nhanh hơn, dữ liệu hợp lệ, smoke test do người đo xác nhận). Lựa chọn A4. Dùng bảng này trong báo cáo và slide, không trộn với mức giảm từ A0.

Gợi ý biểu đồ: cột nhóm Before/A4 cho TTFR, TTI, TotalTime, trục Y từ 0, đơn vị ms; ghi 22.39%, 18.91%, 24.19% và n=10 cặp. Bảng min–max hoặc error bars min–max (không ghi là confidence interval).

### 2.7. Minh họa

Minh họa sơ đồ Before: START → init imports và tính toán đồng bộ → dựng UI (50 item ban đầu) → TTFR proxy → TTI proxy. A4: START → init imports → dựng UI (15 item ban đầu) → TTFR proxy → TTI proxy → tác vụ tính toán → DONE. Sơ đồ là minh họa đường thực thi, không phải trace phân rã thời gian.

Quay hai app release trên cùng thiết bị, force-stop trước mỗi launch, kiểm tra viewport đầu tiên và scroll xuống/trở về đầu. Hướng dẫn [DEMO.md](DEMO.md). Video chưa được cung cấp, không dùng video để tính lại các giá trị benchmark.

### 2.8. Khó khăn và cách xử lý

- Windows Ninja báo đường dẫn vượt 260 ký tự; dùng Ninja cập nhật và đường dẫn build staging ngắn trong thư mục Android sinh cục bộ. Chi tiết lịch sử trong PROGRESS.md; không đóng gói cache/native build output.
- PowerShell không hiểu cú pháp vòng lặp/background Bash; chuyển đo sang PowerShell, logcat -d thay vì tiến trình nền.
- ADB nhiều thiết bị hoặc unauthorized/mất kết nối: chỉ định serial cụ thể, cấp quyền USB debugging, kiểm tra thiết bị và cài lại APK hiện có nếu cần.
- TTI trước TTFR trong phiên cũ: instrumentation được sửa để chỉ schedule TTI sau cả effect và layout; phiên lỗi giữ làm lịch sử, không đưa vào thống kê chính.

## 3. Kết luận và khuyến nghị

Trên thiết bị và kịch bản kiểm thử, A4 giảm trung vị TTFR 22.39%, TTI 18.91% và Android TotalTime 24.19% so với Before. Có thể giảm lượng render khởi đầu và chuyển công việc không thiết yếu ra khỏi đường khởi động, nhưng phải kiểm tra đầy đủ viewport và khả năng thao tác thật. A4 vẫn chạy đồng bộ trên JS sau TTI; nếu gây khựng ngay sau startup, xem A3 là phương án dự phòng và đo input latency hoặc chia nhỏ workload trong nghiên cứu tiếp theo.

Giới hạn: ứng dụng mô phỏng, một thiết bị/một phiên đối chứng, không kiểm soát hoàn toàn background load/SoC temperature, không đo warm/hot start, không có timeline paint/input trực tiếp, không chứng minh hiệu quả trên production hay significance. Giá trị random từng process và ROW_HEIGHT=60 có thể không phản ánh kích thước hàng thực; giữ nguyên để so sánh. A4 chưa đối chứng lại với A0/A3 trong cùng phiên. APK local/installed hash theo metadata khớp ở cả hai đầu nhưng chưa rehash độc lập trên thiết bị hoặc xác nhận toàn bộ provenance/ABI/bundle. Không kết luận giảm bundle size, FPS hoặc memory từ dữ liệu này.

## 4. Phụ lục và nguồn minh chứng

- Source Before frozen: 3491d29 (startup-baseline-v1); A0: 1192f99, archive ed987ab; A1: 5135489 trên nhánh thử riêng; A2: nhánh feat/startup-a2-deferred-computation (hash archive cần xác minh trước khi bàn giao nhánh); A3: ffed596; A4: 41e1f13; Final Validation: 8ae7aee.
- Chi tiết [MEASUREMENTS.md](MEASUREMENTS.md), [PROGRESS.md](PROGRESS.md), [RUNBOOK.md](RUNBOOK.md), [measure-final.ps1](measure-final.ps1).
- Phân công: thành viên phụ trách startup-time — thiết kế Before, đo baseline, thử nghiệm tối ưu, kiểm chứng, báo cáo và demo. Nhóm trưởng điền tên/MSSV, tỷ lệ đóng góp và xác nhận tiến độ.
- Nộp PDF, PPTX, code + LaTeX, demo theo README gốc. File video lớn đưa lên Drive, cấp quyền cho giảng viên theo README; chèn link thật vào báo cáo sau khi quay. Chưa merge/push hoặc tạo bản nộp tổng hợp.
