# Quyền trình làm việc & Hướng dẫn triển khai đề tài: Startup-Time Optimization (React Native / Expo)

Tài liệu này mô tả chi tiết lộ trình và các bước thực hiện cho đề tài seminar môn IE307 về **Tối ưu hóa thời gian khởi động (Startup-time) cho ứng dụng di động**.

---

## 📅 Tổng quan lộ trình thực hiện

1. **Giai đoạn 1: Cơ sở lý thuyết & Đo lường ban đầu (Baseline)**
2. **Giai đoạn 2: Phát triển & Giả lập kịch bản ứng dụng nặng**
3. **Giai đoạn 3: Phân tích & Phát hiện Bottleneck**
4. **Giai đoạn 4: Áp dụng các giải pháp tối ưu hóa (Optimization)**
5. **Giai đoạn 5: Đánh giá kết quả, Báo cáo & Demo**

---

## 📋 Chi tiết các bước thực hiện

### Giai đoạn 1: Cơ sở lý thuyết & Đo lường ban đầu (Baseline)
- **Nội dung:**
  - Định nghĩa khái niệm Startup-time (Cold start, Warm start, Hot start).
  - Xác định các chỉ số đo lường chính: Time to First Render (TTFR), Time to Interactive (TTI).
  - Thiết lập môi trường đo lường chuẩn (Development build / Release build).
- **Công cụ:** React Native Performance Monitor, Expo DevTools, Perf Monitor.

### Giai đoạn 2: Phát triển ứng dụng giả lập (Scenario Setup)
- **Nội dung:**
  - Mở rộng ứng dụng mẫu hiện tại để mô phỏng một ứng dụng thực tế (thêm nhiều màn hình, danh sách dữ liệu lớn, xử lý đồng bộ nặng khi khởi động).
  - Tích hợp thư viện điều hướng (Expo Router), fetch dữ liệu khởi tạo, load font chữ, và assets.

### Giai đoạn 3: Phân tích & Tìm điểm nghẽn (Profiling & Bottleneck Identification)
- **Nội dung:**
  - Phân tích kích thước bundle (`react-native-bundle-visualizer`).
  - Kiểm tra các import không cần thiết, vòng lặp khởi tạo, blocking synchronous tasks trên JS Thread.
  - Đo thời gian render của SplashScreen.

### Giai đoạn 4: Áp dụng kỹ thuật tối ưu hóa (Optimization Techniques)
Sau khi build release và đo thử `startup/before/`, tạo `startup/after/` theo README gốc (đổi định danh, bỏ qua thư mục generated). Áp dụng và đo từng kỹ thuật riêng:
1. **Lazy Loading & Code Splitting:** Chỉ tải màn hình/component khi người dùng truy cập.
2. **Inline Requires:** Trì hoãn việc import module đến khi thực sự cần thiết để giảm thời gian parse JS ban đầu.
3. **Optimize Splash Screen:** Giữ Splash screen hiển thị hợp lý trong lúc ứng dụng tải tài nguyên ngầm, tránh màn hình trắng (White screen).
4. **React Compiler:** giữ cấu hình hiện tại để nhất quán với main. Memoization thuộc phạm vi rendering.
5. **Tối ưu Assets & Fonts:** Preload các asset quan trọng hoặc nén hình ảnh.

### Giai đoạn 5: Đánh giá, Báo cáo & Làm Slide
- **Nội dung:**
  - So sánh hiệu suất (Before vs After optimization) qua biểu đồ và số liệu thực tế.
  - Quay video demo quá trình app khởi động.
  - Hoàn thiện tài liệu báo cáo PDF (Latex) và Slide PowerPoint theo đúng yêu cầu môn học.
  - Đóng gói file nộp theo cấu trúc: `IE307.R11_Seminar_NhomX.ZIP`.

---

## 🛠️ Các lệnh thực thi nhanh (Quick Commands)

```bash
# Cài đặt thư viện
cd startup/before
npm ci

# Khởi động app (Development)
npx expo start

# Kiểm tra lỗi type
npx tsc --noEmit

# Chỉ lint khi đã có ESLint và cấu hình
npx expo lint
```
