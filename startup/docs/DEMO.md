# Demo Startup Before vs After (A4)

Mục đích: minh họa hai app release chạy trên cùng thiết bị và kiểm tra hành vi. Số liệu thời gian lấy từ Final Validation đã lưu, không đo benchmark trong lúc record.

## 1. Chuẩn bị

- Samsung Galaxy S25 Ultra, bật USB debugging, mở khóa, tắt thông báo để tránh lộ dữ liệu cá nhân. Không mở app ngoài phạm vi demo.
- Giữ APK Before và A4 đã đo, hai package khác nhau. Không cần Expo/Metro hoặc rebuild nếu hai app còn cài và đúng phiên bản.
- PowerShell:

```powershell
adb devices
$DEVICE = "R5CY817B9HP"
adb -s $DEVICE get-state
adb -s $DEVICE shell pm path com.ie307.startup.before
adb -s $DEVICE shell pm path com.ie307.startup.after
```

Nếu unauthorized, mở khóa và chấp nhận USB debugging. Nếu APK không còn cài, dùng APK release đã đo trong android/app/build/outputs/apk/release/app-release.apk của từng app; đối chiếu hash trong MEASUREMENTS.md trước khi cài. Không thay thế bằng một build mới rồi gắn số liệu cũ.

## 2. Quay demo

Cách đơn giản: dùng trình quay màn hình có sẵn trên máy hoặc camera ngoài; bắt đầu quay ở màn hình chính, force-stop và launch bằng PowerShell. Quay Before rồi A4, cùng bố cục và thao tác. Có thể record bằng ADB nếu muốn (hai terminal).

Terminal 1 (giữ nguyên cửa sổ cho tới khi dừng bằng Ctrl+C hoặc hết 30 giây):

```powershell
$DEVICE = "R5CY817B9HP"
$STAMP = Get-Date -Format "yyyyMMdd_HHmmss_fff"
adb -s $DEVICE shell screenrecord --time-limit 30 "/sdcard/startup_before_$STAMP.mp4"
```

Terminal 2 ngay sau khi recorder bắt đầu:

```powershell
$DEVICE = "R5CY817B9HP"
adb -s $DEVICE shell am force-stop com.ie307.startup.before
adb -s $DEVICE shell am force-stop com.ie307.startup.after
adb -s $DEVICE shell am start -W -n com.ie307.startup.before/.MainActivity
```

Kiểm tra Status: ok, nếu LaunchState có thì mong đợi COLD. Quan sát nội dung đầu tiên, cuộn xuống vài màn hình, cuộn lại đầu. Dừng quay. Terminal 1:

```powershell
$DEST = Join-Path $env:USERPROFILE "Videos\IE307-startup-demo"
New-Item -ItemType Directory -Force -Path $DEST | Out-Null
adb -s $DEVICE pull "/sdcard/startup_before_$STAMP.mp4" $DEST
```

Lặp lại riêng cho After/A4. Terminal 1:

```powershell
$STAMP = Get-Date -Format "yyyyMMdd_HHmmss_fff"
adb -s $DEVICE shell screenrecord --time-limit 30 "/sdcard/startup_after_$STAMP.mp4"
```

Terminal 2:

```powershell
adb -s $DEVICE shell am force-stop com.ie307.startup.before
adb -s $DEVICE shell am force-stop com.ie307.startup.after
adb -s $DEVICE shell am start -W -n com.ie307.startup.after/.MainActivity
```

Thực hiện cùng thao tác kiểm tra, dừng recorder, rồi trong terminal 1:

```powershell
adb -s $DEVICE pull "/sdcard/startup_after_$STAMP.mp4" $DEST
```

Xem lại hai clip, bảo đảm hình ảnh/scroll đúng; nếu phát hiện lỗi thì ghi nhận, không giấu regression. Không xóa file trên thiết bị tự động.

## 3. Kịch bản trình bày 60–90 giây

1. Giới thiệu bài toán cold start, thiết bị thật và hai app release riêng.
2. Nêu workload Before: 500 item, 50 item cấu hình initial render và vòng lặp đồng bộ 500.000 lần.
3. Minh họa mở Before và cuộn; tiếp theo mở A4 cùng thao tác.
4. Chỉ hai thay đổi A4: 50 → 15 initialNumToRender, đưa phép tính sang timer sau marker TTI; giữ 500 item và đủ vòng lặp.
5. Hiện bảng số liệu benchmark độc lập (10 cặp): TTFR 292.5 → 227 ms (−22.39%), TTI 320 → 259.5 ms (−18.91%), TotalTime 322.5 → 244.5 ms (−24.19%).
6. Nêu giới hạn: TTFR/TTI là proxy, DONE sau TTI median 50.5 ms; không kết luận độ trễ thao tác hay độ mượt từ video.

Nếu ghép side-by-side, ghi rõ Before/A4, dùng tốc độ thật, không cắt bỏ khoảng chờ của một bên để tạo lợi thế. Chênh lệch trung vị vài chục ms khó nhìn bằng mắt; bảng benchmark là minh chứng định lượng. Không ghi thời gian trong clip là giá trị đo trực tiếp nếu chỉ chèn số liệu từ phiên Final Validation.

## 4. Bàn giao

- [ ] Hai clip đã quay và xem lại, không chứa thông báo hoặc dữ liệu cá nhân.
- [ ] Ghép clip/slide số liệu nếu cần; video và timestamp minh họa không thay dữ liệu raw.
- [ ] Upload video lên Drive (nếu lớn), cấp quyền theo README nhóm, gửi link cho nhóm trưởng và đưa link vào báo cáo.
- [ ] Không stage APK, video, node_modules, android/ios generated, keystore, .ai-bridge hay graphify-out.
