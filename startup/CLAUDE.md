**Đầu phiên, đọc `startup/docs/PROGRESS.md`**
# Đề tài Seminar IE307: Startup-Time Optimization
- **Phạm vi:** Chỉ tập trung đo lường và tối ưu hóa thời gian khởi động (Cold/Warm start, TTFR, TTI).
- **Lệnh thiết yếu (chạy từ `startup/before/` hoặc `startup/after/`):**
  - Cài đặt: `npm ci` (chỉ dùng `npm ci` theo lockfile; KHÔNG chạy `npm install <pkg>`, `npm update`, `npx expo install --fix`)
  - Chạy dev: `npx expo start`
  - Kiểm tra type: `npx tsc --noEmit`
  - Kiểm tra lint: `npx expo lint` (chỉ chạy khi ESLint đã có cấu hình; nếu thiếu thì báo tôi, KHÔNG tự cài)
- **Ràng buộc package (bắt buộc):** Không thêm/xóa/nâng/hạ phiên bản bất kỳ package nào; không chạy lệnh tự cài; không sửa metro/babel config (Inline Requires, React Compiler…) nếu cần → ghi vào "Cần hỏi nhóm trưởng" rồi dùng kỹ thuật khác. Sau mỗi lượt chạy `git diff --stat package.json package-lock.json` và báo nếu có thay đổi.
- **Quy tắc đo lường:** Đo trên release build, mỗi kịch bản đo 10 lần lấy trung vị, ghi rõ thiết bị.
- **Quy tắc tối ưu:** Đo baseline trước $\rightarrow$ áp dụng ĐÚNG MỘT kỹ thuật $\rightarrow$ đo lại ngay $\rightarrow$ ghi số liệu Before/After.
- **Điều cấm:** Không tự ý thêm dependency mới, không sửa cấu hình build/Metro, không xóa file khi chưa hỏi.
- **Quy trình kết thúc phiên:** Cập nhật `startup/docs/PROGRESS.md`.


- **Cấu trúc:** phát triển trên `feat/startup`, giữ baseline ở `startup/before/`. Sau khi build release và đo thử baseline, tạo `startup/after/` theo README gốc, đổi định danh ứng dụng và không copy `node_modules`, `android`, `ios`.
