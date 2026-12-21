# Chuẩn đo lường Startup-Time (Measurement Standard)

Chuẩn này dùng cho phần startup-time. Các thành viên khác tự bổ sung chỉ số của phần mình (rendering, memory, FPS...). Mục tiêu: số liệu so sánh được Before/After giữa các lần đo.

## 1. Định nghĩa chỉ số

| Chỉ số | Định nghĩa |
| :--- | :--- |
| **Cold Start** | Launch app khi process đã bị kill hoàn toàn. Đây là chỉ số chính của phần startup-time. |
| **Warm Start** | Process còn nhưng màn hình (activity) đã bị hủy; app khởi động lại từ nền. Không đo trong phần này. |
| **Hot Start** | App đang chạy nền, người dùng đưa về foreground. Thường không chạy lại JS bundle nên không phải mục tiêu của tối ưu startup. |
| **T0** | Mốc launch do hệ thống ghi nhận: dòng log `START u0 {... cmp=<package>/...}` trong logcat. |
| **TTFR** (Time to First Render) | Thời gian từ T0 đến khi UI của app (do JS vẽ) hiện khung hình đầu tiên. Vì tính từ T0, TTFR gồm cả native init, load bundle và render đầu tiên. Splash screen native hiện trước khi JS chạy và không phải mốc kết thúc của TTFR. Mốc `onLayout` đầu tiên chỉ xấp xỉ lúc khung hình thật sự hiện trên màn hình. |
| **TTI** (Time to Interactive) | Thời gian từ T0 đến khi màn hình chính đã mount và layout xong, và có thể phản hồi thao tác. Baseline dùng timer JS sau khi cả mount effect và onLayout đầu tiên đã xảy ra làm mốc xấp xỉ; không chứng minh khung hình đã hiển thị hay thao tác thật được xử lý. Không chờ thao tác tay của người dùng, vì thao tác tay làm số đo dao động. |
| **Bundle Size** | Dung lượng file bundle JS (Hermes bytecode) trong bản release. Bundle đã đóng gói sẵn trong APK/IPA nên không có bước download. |

## 2. Môi trường và thiết bị

- **Build**: release build. Không dùng Expo Go hoặc dev build vì overhead lớn làm lệch số liệu.
- **Thiết bị**: thiết bị Android thật. Ghi rõ model, phiên bản Android, RAM.
- **Nhất quán**: mọi lần đo của cùng một thành viên dùng cùng một thiết bị. Mỗi báo cáo chỉ đo một nền tảng, không trộn Android với iOS.
- **Thiết lập**: tắt thông báo, đóng app nền, cùng mức pin giữa các lần đo, tắt chế độ tiết kiệm pin. Tắt mạng nếu kịch bản không cần mạng.

## 3. Phương pháp đo

### 3.1 Đặt mốc trong code

Mỗi mốc chỉ log đúng một lần, trong màn hình chính của app.

Xem triển khai hiện tại tại `startup/before/src/app/index.tsx`. `[PERF] TTFR` được ghi ở `onLayout` đầu tiên, `[PERF] TTI` trong timer JS chỉ được lên lịch sau khi cả effect mount và `onLayout` đầu tiên xảy ra. Đã kiểm chứng 10/10 run phiên 20261221_113544_437; dùng cùng instrumentation cho Before/After. Log từ cách đo cũ không được trộn với kết quả mới.

### 3.2 Các bước cho mỗi lần đo

Làm đúng thứ tự sau. `<package>` là application id của app (xem `android.package` trong `app.json`).

1. Dừng app: `adb shell am force-stop <package>`
2. Xóa log cũ: `adb logcat -c`
3. Ở một cửa sổ terminal khác, bắt log (sẽ chạy cho đến khi dừng):
   `adb logcat -v epoch -s ActivityTaskManager:I ActivityManager:I ReactNativeJS:I > run_<n>.txt`
4. Khởi chạy app: `adb shell am start -W -n <package>/.MainActivity`
5. Chờ đến khi file log có cả hai dòng `[PERF]`, rồi dừng logcat (Ctrl+C).

### 3.3 Tính kết quả

- T0 là timestamp của dòng `START u0 {... cmp=<package>/...}` (chọn đúng dòng của package đang đo).
- TTFR = timestamp(`[PERF] TTFR`) − T0
- TTI = timestamp(`[PERF] TTI`) − T0
- Cả ba timestamp lấy từ cùng một file logcat nên cùng một đồng hồ. Không dùng `TotalTime` của `am start -W` làm TTFR: giá trị đó là chỉ số launch do Android báo cáo, không tương đương mốc JS onLayout. Có thể ghi kèm `TotalTime` như số tham khảo.

### 3.4 Kiểm chứng trên máy thật

Đã xác nhận START và hai mốc PERF xuất hiện trên thiết bị thật, nhưng cách đo cũ có TTI trước TTFR (Run 2). Sau khi sửa instrumentation, phiên 20261221_113544_437 đã PASS 10/10. Kiểm tra lại các điều kiện sau cho mỗi phiên mới:

1. Dòng `START u0 {... cmp=<package>/...}` có xuất hiện không. Tên tag và định dạng có thể khác theo phiên bản Android (ví dụ `ActivityManager` thay cho `ActivityTaskManager`).
2. Dòng `[PERF]` có xuất hiện trong release build không.

Nếu dòng `[PERF]` không xuất hiện, quay màn hình bằng `adb shell screenrecord` rồi xác định mốc bằng cách xem từng khung hình, và ghi rõ trong báo cáo đây là cách đo thay thế. Kết quả kiểm chứng ghi vào `startup/docs/PROGRESS.md`.

## 4. Quy trình đo

1. Chọn kịch bản (ví dụ: cold start, màn hình chính).
2. Bỏ lần chạy đầu tiên sau khi cài app (thường chậm bất thường).
3. Thực hiện 10 lần đo theo mục 3.2 cho mỗi kịch bản.
4. Báo cáo **trung vị** của 10 lần, kèm giá trị nhỏ nhất và lớn nhất. Không cắt bỏ giá trị cao hoặc thấp.
5. Lưu log thô từng lần vào `startup/docs/measurements_raw/before/` hoặc `startup/docs/measurements_raw/after/`.
6. Ghi kết quả tổng hợp vào `startup/docs/MEASUREMENTS.md`.
7. Mỗi kỹ thuật tối ưu được đo riêng, trên nhánh git riêng, cùng điều kiện với baseline.

## 5. Bảng ghi số liệu (mẫu)

| STT | Thành viên | Phần / Kịch bản | Kỹ thuật áp dụng | TTFR (ms) | TTI (ms) | Bundle Size (KiB) | Thiết bị / OS | Ngày đo | Ghi chú |
| :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | (ví dụ) | Cold start, màn hình chính | Baseline | - | - | - | | | Trung vị của 10 lần, kèm min–max |
| 2 | (ví dụ) | Cold start, màn hình chính | Kỹ thuật 1 | - | - | - | | | Đo riêng trên nhánh git tách |

## 6. Quy tắc freeze Before/After

- Giữ cùng thiết bị, release, lockfile, Hermes, React Compiler, New Architecture, cấu hình Metro và ABI thực tế; chỉ thay đổi kỹ thuật đang thử. Ghi lại hash APK, bundle bytes (KiB = bytes/1024), cấu hình và lệnh build cho từng phiên.
- 1 warm-up + 10 cold starts, không loại outlier tùy ý. Ghi pin, nhiệt, tiết kiệm pin, app nền và khoảng nghỉ; điều kiện lịch sử Before chưa biết.
- TTFR/TTI là proxy; nếu defer workload, ghi riêng thời điểm hoàn thành workload và kiểm tra thao tác cuộn/dữ liệu đầy đủ. Không coi giảm proxy TTI là bằng chứng tương tác thật nhanh hơn. Nếu cần thêm instrumentation, dùng phiên đối chứng riêng cho cả Before/After.
- Không trộn số đo từ profiling build với benchmark chính.
