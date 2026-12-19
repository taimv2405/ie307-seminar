# IE307 - SEMINAR

## ĐỀ TÀI

Giám sát/Tối ưu hóa hiệu suất ứng dụng (startup time, rendering, memory, FPS, bundle/runtime optimization, …) 

## HƯỚNG DẪN THỰC HIỆN SEMINAR

Seminar không chỉ là giới thiệu một công nghệ/chủ đề, mà phải chứng minh sinh viên đã hiểu và có thể triển khai/minh họa chủ đề đó.

Báo cáo bao gồm các nội dung sau (Ngoài các phần cơ bản đã có trong template LaTex):

1. Giới thiệu đề tài
2. Hiện thực đề tài (Tùy đề tài mà đặt lại tên cho phù hợp)

   - Môi trường thực hiện.
   - Các công cụ/công nghệ sử dụng.
   - Các bước cài đặt.
   - Cấu hình.
   - Các bước triển khai/thực thi.
   - Kết quả đầu ra.
   - Minh họa các chức năng/thành phần chính.
   - Nếu có thể, trình bày các vấn đề gặp phải và cách xử lý.
   - Video demo.

3. Kết luận và khuyến nghị

4. Trong phụ lục trình bày Bảng phân công công việc.

Nộp file: PDF, PPTX, MÃ NGUỒN CODE+LATEX, DEMO

Nén tất cả lại thành file .ZIP rồi nộp, những file hoặc video có dung lượng lớn thì upload lên drive và đưa link vào file báo cáo (chia sẻ quyền truy cập cho mail duypn@uit.edu.vn)

Đặt tên file: IE307.R11_Seminar_NhomX.ZIP

## CẤU TRÚC MÃ NGUỒN

| Thư mục | Nội dung |
| --- | --- |
| `perf-lab/` | Một app, menu 4 màn hình: rendering, fps, memory, runtime. Mỗi màn có nút Chậm / Tối ưu |
| `startup/before/` | App khởi động chậm. Bản tối ưu nằm ở `startup/after/`, tạo sau |
| `bundle/before/` | App có dung lượng lớn. Bản tối ưu nằm ở `bundle/after/`, tạo sau |

Mỗi app có `package.json` riêng, cài và chạy riêng:

```bash
cd perf-lab        # hoặc startup/before, bundle/before
npm install
npx expo start
```

### Quy trình làm việc

1. Pull `main` rồi tạo nhánh `feat/<tên phần>`, ví dụ `feat/rendering`.
2. Làm phần của mình, không sửa code phần của người khác.
   - Màn hình trong `perf-lab`: code nằm ở `perf-lab/src/features/<tên phần>/`, `slow.tsx` là bản chậm, `optimized.tsx` là bản tối ưu.
   - Startup và bundle: làm xong `before`, build release và đo thử, rồi mới copy sang `after`.
3. Làm xong thì build release từ nhánh, tự đo và quay video.
4. Merge vào `main`.
5. Khi `main` đủ 4 màn hình, một người build release `perf-lab` và bấm qua từng màn. Màn nào phải sửa code thì đo lại màn đó.

### Tạo bản `after` cho startup và bundle

- Không copy `node_modules`, `android`, `ios`.
- Trong `app.json` của `after`, đổi `name`, `slug`, `scheme`, `package`, `bundleIdentifier`. Nếu không, app sau sẽ cài đè app trước.

### Đo hiệu suất

- Lúc code `perf-lab` cứ đo trên bản dev cho nhanh, khi cần thì build release; riêng số liệu đưa vào báo cáo phải đo trên bản release: `npx expo run:android --variant release`.
- Đo hai bản cần so sánh trên cùng một điện thoại, ghi tên máy vào báo cáo. Với `perf-lab`, hai bản phải nằm trong cùng một bản build.
- Đo nhiều lần rồi lấy trung vị.
- Startup: tắt hẳn app trước mỗi lần đo.
- Memory: đo xong một bản thì tắt hẳn app, mở lại rồi bấm thẳng bản kia.
