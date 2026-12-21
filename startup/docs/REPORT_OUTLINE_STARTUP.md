# Khung báo cáo phần Startup-Time (Seminar IE307)

> **Khung kế hoạch lịch sử:** sử dụng [FINAL_REPORT.md](FINAL_REPORT.md) làm nội dung báo cáo hiện hành và [DEMO.md](DEMO.md) để quay demo. Không dùng định nghĩa TTI, kỹ thuật dự kiến hoặc phương pháp thay thế trong khung cũ làm mô tả phép đo chính thức.

Theo yêu cầu trong README của môn IE307 (cần đối chiếu lại các đề mục với README). Mỗi thành viên viết một phần độc lập; phần dưới đây là mẫu cho startup-time, có thể làm mẫu cho các phần khác.

## 1. Giới thiệu đề tài

- Startup-time là gì? Vì sao quan trọng với ứng dụng di động?
- Các mốc thời gian trong một lần khởi động:
  - Native init (khởi tạo process, nạp native module)
  - Nạp bundle JS (Hermes bytecode) và thực thi
  - First render (TTFR): khung hình đầu tiên do UI của app (JS) vẽ ra, không phải splash screen native
  - Interactive (TTI): màn hình chính đã layout xong và các tác vụ đang chạy đã hoàn tất (mốc timer sau effect hiện tại cần kiểm chứng), không chờ thao tác tay
  - Splash screen hiển thị (để làm ngữ cảnh, không tính là mốc kết thúc của TTFR/TTI)
- Phân loại: chỉ đo **cold start** làm chỉ số chính, vì tối ưu ở tầng JS chủ yếu ảnh hưởng cold start. Hot start thường không chạy lại JS bundle nên không phải mục tiêu chính của tối ưu startup-time.

## 2. Hiện thực đề tài

### 2.1 Môi trường thực hiện

- Phiên bản đã cài (lấy từ `package-lock.json`): Expo SDK 58 (`expo@58.1.4`), React Native 0.88.2, React 19.3.0. **[Cần xác nhận lại bằng `npm ls expo react-native react --depth=0` hoặc đọc lockfile trước khi nộp.]**
- Thiết bị: ghi rõ model, phiên bản Android, RAM (theo `startup/docs/MEASUREMENT_STANDARD.md`).
- Công cụ đo: ADB, log `[PERF]` trong code JS và `adb logcat -v epoch` (phương pháp trong `startup/docs/MEASUREMENT_STANDARD.md`).
- Release build cần có thư mục native; cần hỏi nhóm trưởng cách sinh thư mục này (ví dụ `expo prebuild` hoặc `npx expo run:android --variant release`) có làm thay đổi file cấu hình dùng chung không.

### 2.2 Công nghệ sử dụng

- Expo Router (định tuyến theo file)
- `expo-splash-screen` (đã cấu hình trong `app.json`)
- **React Compiler**: đã bật sẵn trong `app.json` (mục experiments), nên là một phần của baseline chứ không phải kỹ thuật áp dụng thêm. Muốn so sánh với bản tắt compiler thì phải sửa cấu hình, cần hỏi nhóm trưởng.

### 2.3 Các bước cài đặt

- `npm ci` theo lockfile hiện có (không tự thêm hoặc nâng package).

### 2.4 Cấu hình

- `app.json`: nền và biểu tượng splash screen; `predictiveBackGestureEnabled: false`; bật `typedRoutes` và `reactCompiler`.
- Không sửa cấu hình metro/babel (theo ràng buộc của nhóm trưởng).
- Quy trình đo: ADB, log `[PERF]`, cold start, force-stop giữa các lần đo, 10 lần đo, báo cáo trung vị kèm min–max. Kiểm tra xem log `[PERF]` có xuất hiện trong release build không; nếu không thì dùng `screenrecord` và ghi rõ trong báo cáo.

### 2.5 Các bước triển khai

1. Dùng app Expo tại `startup/before/` (`src/app/index.tsx`, `_layout.tsx`).
2. Thiết kế kịch bản "nặng" đủ để baseline chậm (ví dụ: nhiều import trong root, render danh sách lớn ngay khi khởi động, xử lý đồng bộ nặng trước first render, font hoặc asset lớn).
3. Đo baseline: 10 lần, báo cáo trung vị kèm min–max, ghi vào `startup/docs/MEASUREMENTS.md`.
4. **Phân tích bottleneck**: xác định import nào nặng, tác vụ nào chặn JS thread, asset nào tải chậm. Dùng log thời gian đặt thủ công trong code (`console.log('[PERF] ...')`); nếu cần công cụ ngoài thì hỏi nhóm trưởng.
   - Chọn kỹ thuật tối ưu dựa trên bottleneck tìm được, không chọn trước khi phân tích.
5. Sau khi đo thử baseline trên release, tạo `startup/after/` theo README gốc (đổi định danh ứng dụng, bỏ qua thư mục generated), rồi áp dụng từng kỹ thuật một:
   - Giảm import module nặng ở `_layout.tsx` hoặc root component: viết `require` hoãn trong code (không cần sửa cấu hình metro). Bật tùy chọn `inlineRequires` của Metro thì cần hỏi nhóm trưởng.
   - Đẩy công việc đồng bộ nặng (fetch, xử lý dữ liệu) ra sau first render, trong `useEffect`.
   - Tách asset và font không cần thiết khỏi giai đoạn khởi tạo.
   - Giữ `expo-splash-screen` hiển thị hợp lý để tránh màn hình trắng.
   - Không dùng `React.memo`, `useMemo`, `useCallback` cho startup-time (ít ảnh hưởng và dễ chồng chéo với phần rendering của thành viên khác).
6. Đo lại ngay sau mỗi kỹ thuật, ghi số liệu Before/After.
7. Đo một lần kết hợp tất cả kỹ thuật đã áp dụng, để có mức cải thiện tổng thể.
8. Ghi nhận trade-off của từng kỹ thuật (ví dụ: lazy load làm màn hình chính mở nhanh hơn nhưng màn hình sau có thể chậm hơn ở lần truy cập đầu tiên).

### 2.6 Kết quả đầu ra

- Bảng số liệu Before/After (tham chiếu `startup/docs/MEASUREMENTS.md`)
- Biểu đồ so sánh TTFR và TTI trước và sau tối ưu
- Video demo khởi động app (trước và sau)

### 2.7 Minh họa các chức năng/thành phần chính

- Ảnh chụp hoặc video màn hình khởi động
- Ghi chú các mốc thời gian quan trọng trong video

### 2.8 Vấn đề gặp phải và cách xử lý

- Baseline quá nhanh do app đơn giản: thiết kế kịch bản nặng hơn.
- Không thể thêm package mới: dùng các kỹ thuật không cần đổi cấu hình.
- React Compiler đã bật sẵn: nếu muốn so sánh, phải hỏi nhóm trưởng về việc sửa cấu hình.
- Log `[PERF]` không xuất hiện trong release build: chuyển sang đo bằng `screenrecord` và ghi rõ trong báo cáo.

## 3. Kết luận và khuyến nghị

- Tổng kết mức cải thiện TTFR và TTI.
- Khuyến nghị áp dụng cho production (ví dụ: dùng release build để đo, lazy load, xử lý splash screen).
- Giới hạn của nghiên cứu: chỉ đo cold start trên một nền tảng, không có native module tùy chỉnh. Mốc TTFR lấy ở `onLayout` là xấp xỉ, vì `onLayout` có thể chạy trước lúc khung hình thật sự hiện trên màn hình.

## 4. Phụ lục: Bảng phân công công việc

| STT | Thành viên | Nhiệm vụ | Hoàn thành |
| :---: | :--- | :--- | :---: |
| 1 | (tên) | Startup-time | ... |
