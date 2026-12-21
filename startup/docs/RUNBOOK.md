# Runbook: Startup-Time Measurement

> **Working directory mặc định:** `startup/before/` (tính từ root repository).
>
> Chạy lệnh từ thư mục chứa `package.json` của bản đang đo. Với baseline, từ root chạy `cd startup/before`. Sau khi có bản after, chạy từ `startup/after` và đổi package tương ứng.

Runbook ưu tiên Windows PowerShell. Tài liệu tham khảo nhanh các lệnh build, chạy, đo. Cập nhật thường xuyên khi quy trình thay đổi.

---

## 1. Cài đặt (chỉ chạy 1 lần / khi pull code mới)

```powershell
# Từ root project:
cd startup/before
npm ci
```

> **Quy tắc:** Chỉ dùng `npm ci` theo lockfile. KHÔNG chạy `npm install`, `npm update`, `npx expo install --fix`.

---

## 2. Chạy dev (debug, hot reload)

```powershell
# Đã ở thư mục startup/before/
npx expo start
```

- Mở Expo Go trên điện thoại quét QR, hoặc `a` để mở Android emulator.
- Dùng để verify UI/logic trước khi build release.

---

## 3. Type check & Lint

```powershell
npx tsc --noEmit
# Chỉ chạy khi đã có ESLint và cấu hình tương ứng.
npx expo lint
```

---

## 4. Build Release APK (đo baseline)

### Cách 1: expo run:android --variant release (khuyên dùng, không cần prebuild trước)

```powershell
npx expo run:android --variant release
```

- Sinh thư mục `android/` nếu chưa có, build APK, cài vào thiết bị ADB được chọn.
- **Lưu ý:** Lần đầu sẽ mất 5-10 phút. Lần sau nhanh hơn (incremental).

### Cách 2: expo prebuild + Gradle (nếu cần tùy biến native)

```powershell
# Chi prebuild neu chua co android/; khong dung --clean.
if (!(Test-Path android)) { npx expo prebuild --platform android }
Push-Location android
.\gradlew.bat app:assembleRelease
Pop-Location
```

- APK output: `android/app/build/outputs/apk/release/app-release.apk`
- Cài thủ công: `adb -s R5CY817B9HP install -r android/app/build/outputs/apk/release/app-release.apk` (đổi serial nếu cần)

---

## 5. Đo Cold Start (10 lần, baseline)

> Kiểm chứng mốc TTFR và TTI trên release trước khi thu số liệu. Tạo thư mục log riêng cho từng bản để giữ số liệu baseline.

### Chuẩn bị
- Thiết bị Android thật, kết nối ADB (`adb devices` thấy device)
- Tắt thông báo, đóng app nền, tắt tiết kiệm pin, cùng mức pin
- **Package name:** xem `android.package` trong `app.json` (mặc định: `com.ie307.startup.before`)

```powershell
# Xác nhận package name
node -p "require('./app.json').expo.android.package"
```

### Script đo Cold Start — Windows PowerShell

Chạy toàn bộ block từ thư mục startup/before/ trong **PowerShell** (không phải Git Bash). APK release phải được cài sẵn và điện thoại mở khóa. Dùng serial điện thoại thật từ adb devices để tránh lỗi more than one device/emulator.

Run 0 là lần chạy thử/kiểm chứng, không tính vào thống kê. Run 1–10 là dữ liệu đo chính thức. Mỗi phiên có thư mục riêng để bảo toàn log cũ.

```powershell
$DEVICE = "R5CY817B9HP" # Doi serial neu dung dien thoai khac.
$PACKAGE = node -p "require('./app.json').expo.android.package"
if ($LASTEXITCODE -ne 0 -or !$PACKAGE) { throw "Cannot read app package" }
$PACKAGE = $PACKAGE.Trim()
$PHASE = "before" # Doi thanh after khi do ban toi uu.

adb -s $DEVICE get-state
if ($LASTEXITCODE -ne 0) { throw "ADB device unavailable" }
$installed = adb -s $DEVICE shell pm path $PACKAGE
if ($LASTEXITCODE -ne 0 -or !($installed -match '^package:')) {
    throw "APK not installed: $PACKAGE"
}

$OUTDIR = Join-Path "../docs/measurements_raw/$PHASE" (Get-Date -Format "yyyyMMdd_HHmmss_fff")
New-Item -ItemType Directory -Path $OUTDIR -ErrorAction Stop | Out-Null
$OUTDIR = (Resolve-Path $OUTDIR).Path
Write-Host "Logs: $OUTDIR"

function Get-StartupMarkers {
    param([string[]]$Lines, [string]$PackageName)
    $component = [regex]::Escape("cmp=$PackageName/")
    $starts = @($Lines | Where-Object { $_ -match '\bSTART\s+u\d+\b' -and $_ -match $component })
    $firsts = @($Lines | Where-Object { $_ -match 'ReactNativeJS\s*:\s*.*\[PERF\]\s+TTFR\b' })
    $interactive = @($Lines | Where-Object { $_ -match 'ReactNativeJS\s*:\s*.*\[PERF\]\s+TTI\b' })
    if ($starts.Count -ne 1 -or $firsts.Count -ne 1 -or $interactive.Count -ne 1) {
        throw "Expected one START, TTFR, TTI; found $($starts.Count)/$($firsts.Count)/$($interactive.Count)"
    }
    $ts = @(foreach ($line in @($starts[0], $firsts[0], $interactive[0])) {
        if ($line -notmatch '^\s*(\d+\.\d+)\s') { throw "Invalid epoch timestamp" }
        [decimal]::Parse($Matches[1], [cultureinfo]::InvariantCulture)
    })
    if ($ts[1] -lt $ts[0] -or $ts[2] -lt $ts[1]) {
        throw "Invalid marker order: expected START <= TTFR <= TTI"
    }
    [pscustomobject]@{
        TTFR = [math]::Round(($ts[1] - $ts[0]) * 1000, 3)
        TTI  = [math]::Round(($ts[2] - $ts[0]) * 1000, 3)
    }
}

$results = $null
$results = @(foreach ($i in 0..10) {
    if ($i -eq 0) { Write-Host "=== Warm-up / validation ===" }
    else { Write-Host "=== Run $i / 10 ===" }

    adb -s $DEVICE shell am force-stop $PACKAGE
    if ($LASTEXITCODE -ne 0) { throw "force-stop failed: run $i" }
    adb -s $DEVICE logcat -c
    if ($LASTEXITCODE -ne 0) { throw "logcat clear failed: run $i" }

    $launch = adb -s $DEVICE shell am start -W -n "$PACKAGE/.MainActivity"
    $launchExit = $LASTEXITCODE
    $launch | Set-Content -Path (Join-Path $OUTDIR "launch_$i.txt") -Encoding UTF8 -ErrorAction Stop
    $launch | Out-Host
    Start-Sleep -Seconds 8

    # Dump buffer after launch; no background process or kill needed.
    $logFile = Join-Path $OUTDIR "run_$i.txt"
    $lines = adb -s $DEVICE logcat -d -v epoch -s ActivityTaskManager:I ActivityManager:I ReactNativeJS:I
    $logExit = $LASTEXITCODE
    $lines | Set-Content -Path $logFile -Encoding UTF8 -ErrorAction Stop
    if ($launchExit -ne 0 -or !($launch -match '^Status:\s+ok\s*$') -or $logExit -ne 0) {
        throw "ADB launch/log failed: $logFile"
    }

    try { $markers = Get-StartupMarkers -Lines $lines -PackageName $PACKAGE }
    catch { throw "Run $($i): $_. Inspect $logFile" }

    Write-Host "TTFR=$($markers.TTFR) ms; TTI=$($markers.TTI) ms"
    if ($i -gt 0) {
        [pscustomobject]@{Run=$i; TTFR=$markers.TTFR; TTI=$markers.TTI}
    }
    Start-Sleep -Seconds 3
})

if ($results.Count -ne 10) { throw "Expected 10 measured runs" }
$results | Select-Object Run, @{Name='TTFR';Expression={$_.TTFR.ToString([cultureinfo]::InvariantCulture)}}, @{Name='TTI';Expression={$_.TTI.ToString([cultureinfo]::InvariantCulture)}} |
    Export-Csv (Join-Path $OUTDIR "results.csv") -NoTypeInformation -Encoding UTF8
$results | Format-Table -AutoSize
Write-Host "Completed. Results: $OUTDIR"
```

Logcat -d đọc lại buffer log sau launch, vẫn giữ timestamp epoch gốc. Nếu thiếu mốc, trùng mốc, sai thứ tự hoặc buffer bị ghi đè thì dừng phiên và giữ log để kiểm tra. Không tự bỏ run có giá trị cao/thấp. Giữ cùng thời gian đợi và điều kiện Before/After.

**Lưu ý:** TTFR lấy từ onLayout đầu tiên; TTI lấy từ timer JS chỉ lên lịch sau khi cả mount effect và onLayout đầu tiên đã xảy ra. Hai mốc là xấp xỉ, chưa chứng minh UI đã hiển thị hoặc tương tác được. Phải build và cài lại APK release sau khi sửa instrumentation; đo đủ một phiên mới, không trộn log cũ và mới. Nếu TTI xuất hiện trước TTFR, dừng phiên và kiểm tra APK đang cài.

---

### Đo riêng A3 — FlatList initial render

Từ `startup/after` trên nhánh `feat/startup-a3-initial-render`, build và cài APK release mới cùng cấu hình A0. Không dùng APK A2 còn lưu. Giữ nguyên display/font scale, thiết bị và điều kiện đo nếu có thể.

Trước benchmark, mở app kiểm tra viewport đầu tiên có nội dung đầy đủ (không có vùng trắng bất thường hoặc item bị mất); cuộn nhanh xuống nhiều trang rồi trở lại đầu, kiểm tra danh sách/nested text. Nếu được, quay video smoke test riêng, **không quay video trong phiên benchmark**. Nếu phát hiện lỗi hiển thị, dừng, ghi nhận và không tuyên bố tối ưu thành công. Kiểm tra này là định tính, không chứng minh tại đúng thời điểm TTFR/TTI màn hình đã paint đầy đủ.

```powershell
& ..\docs\measure-a3.ps1 -UiSmokePassed
```

Chỉ truyền `-UiSmokePassed` sau khi kiểm tra thực tế. Script giữ 1 validation + 10 cold start, 8s chờ/3s nghỉ, kiểm tra COLD, PID mới, START/process/TTFR/TTI, TotalTime; ghi hash/size APK local, thử đối chiếu SHA256 APK đang cài nếu đọc được và lọc thông tin pin. Nếu hash khác thì dừng; nếu không đọc được thì ghi UNVERIFIED. Dữ liệu riêng tại `measurements_raw/after/a3-initial-render/<session>/`. Không thêm marker trong app để giữ phép so sánh với A0; TTFR/TTI không chứng minh full viewport hay tương tác thật. Đã chạy thành công trên Windows/thiết bị tại phiên `20261221_171348_167` (10/10 run chính thức hợp lệ; session ghi hash APK local và installed trùng nhau). Không stage `.ai-bridge/` hoặc `graphify-out/`.

---

### Đo riêng A4 — Combined (A3 + A2)

Từ `startup/after` trên nhánh `feat/startup-a4-combined`, build/cài APK release mới cùng thiết lập A3/A0. Kiểm tra viewport đầy đủ, cuộn ngay sau mở app, cuộn nhanh và trở lại đầu; không quay video trong benchmark. Chỉ tiếp tục nếu smoke test đạt.

```powershell
& ..\docs\measure-a4.ps1 -UiSmokePassed
```

Script giữ 1 validation + 10 cold start, 8s/3s, COLD/new PID, START/process/TTFR/TTI/DONE, đúng một DONE/không FAILED, sum gần 574.5875411371703 (tolerance 0.001), DONE từ START, DONE − TTI, TotalTime và pin. Từ chối hash local A2/A3 đã ghi; kiểm tra hash APK đang cài nếu có thể đọc. Lưu riêng trong `measurements_raw/after/a4-combined/<session>/`. Đã chạy thành công tại phiên `20261221_183804_201` (10/10 run hợp lệ, hash local/installed khớp theo session). So sánh A4 với A3 và A0; không coi DONE − TTI là thời gian tính toán thuần túy hoặc độ trễ thao tác. Nếu có lỗi, giữ log, không loại outlier, không stage bridge/graphify.

---

### Final Validation — Before và A4 xen kẽ

Trên nhánh `feat/startup-final-validation`, giữ nguyên APK Before và A4 đã đo (hai package khác nhau). Không build lại nếu hash APK đang cài đúng; script bắt buộc khớp SHA256 đã ghi trong lịch sử, kiểm tra lại cuối phiên. Nếu không khớp hoặc không đọc được, dừng để xác minh, không bỏ kiểm tra. Mở cả hai app, xem viewport, cuộn ngay sau startup, cuộn nhanh và trở về đầu; chỉ tiếp tục nếu cả hai hoạt động đúng. Giữ cùng mức pin, USB, độ sáng/font scale, màn hình mở khóa, chế độ điện năng và app nền; nghỉ cho máy ổn định, không tương tác hoặc quay video trong phiên.

```powershell
# Chạy từ root repository (thư mục chứa README.md).
& .\startup\docs\measure-final.ps1 -UiSmokePassed
```

Một cặp validation không tính + mười cặp đo chính thức, 5 cặp Before→A4 và 5 cặp A4→Before xen kẽ; 22 cold launches tổng cộng. 8s/3s; kiểm tra COLD, PID, marker, sum/DONE cho A4, không DONE ở Before. Lưu hash đầu/cuối và pin từng cặp, 20 dòng CSV tại `measurements_raw/final-validation/<session>/`; không sửa benchmark gốc. Đã chạy thành công tại phiên `20261221_191431_975`: 10 cặp hợp lệ, 2 lượt validation, hash đầu/cuối trùng theo metadata, 20/20 CSV khớp marker. Nếu lỗi ở các phiên sau phải lưu phiên thất bại, không bỏ run. Đánh giá median và chênh lệch theo cặp, yêu cầu hai median TTFR/TTI A4 thấp hơn và đa số cặp nhanh hơn cho từng metric, smoke pass. Đây là kiểm chứng thực dụng Before/A4, không thay thế đối chứng A3/A0 đồng điều kiện và không đo trực tiếp input latency. Quay demo sau benchmark.

---

## 6. Tính kết quả từ log (PowerShell)

Block dưới chỉ dành cho phiên đo đơn có 10 dòng CSV (không dùng cho Final Validation 20 dòng; xem bảng theo cặp trong MEASUREMENTS.md). Sau khi chạy đủ 10 lần ở mục 5, chạy block sau trong cùng terminal. Nếu dùng terminal mới, gán $OUTDIR bằng đường dẫn phiên đo in ở mục 5.

```powershell
$results = @(Import-Csv (Join-Path $OUTDIR "results.csv"))
if ($results.Count -ne 10) { throw "Incomplete measurement session" }
foreach ($metric in 'TTFR','TTI') {
    $values = @($results | ForEach-Object {
        [decimal]::Parse($_.$metric, [cultureinfo]::InvariantCulture)
    } | Sort-Object)
    $median = ($values[4] + $values[5]) / 2
    Write-Host "$metric median=$median ms, min=$($values[0]), max=$($values[-1])"
}
```

Kiểm tra trực tiếp mốc từ file log:

```powershell
Select-String -Path (Join-Path $OUTDIR "run_1.txt") -Pattern 'START\s+u\d+', '\[PERF\]'
```

```text
TTFR (ms) = (TTFR_ts - T0) * 1000
TTI  (ms) = (TTI_ts  - T0) * 1000
```

Không dùng `run_0.txt` trong thống kê. Không dùng TotalTime của `am start -W` thay cho TTFR/TTI. File `launch_*.txt` chỉ để tham khảo.

---

## 7. Ghi kết quả vào startup/docs/MEASUREMENTS.md

Ví dụ minh họa cách ghi bảng (số liệu giả định).

```markdown
| STT | Kỹ thuật | TTFR (ms) | TTI (ms) | Bundle Size (KB) | Thiết bị | Ngày | Ghi chú |
|-----|----------|-----------|----------|------------------|----------|------|---------|
| 1   | Baseline | 1234      | 1567     | 2450             | Pixel 7 / Android 14 | 2026-12-19 | Trung vị 10 lần, min-max: 1100-1400 / 1400-1700 |
```

---

## 8. Quy trình áp dụng 1 kỹ thuật tối ưu

Thực hiện sau khi baseline đã được đo và lưu trên `feat/startup`.

```powershell
# 1. Tạo nhánh mới
git switch -c feat/startup-lazy-load-modules

# 2. Sau khi đo baseline, tạo startup/after theo README gốc.
# Chuyển vào startup/after và áp dụng một kỹ thuật tối ưu.

# 3. Type check
npx tsc --noEmit

# 4. Build release
npx expo run:android --variant release

# 5. Đo lại 10 lần (mục 5, đổi package và thư mục log sang after)

# 6. Ghi Before/After vào MEASUREMENTS.md

# 7. Commit & push nhánh
# Quay về root repository trước khi git add.
git add -- startup/after startup/docs
git commit -m "opt: lazy load heavy modules in _layout.tsx"
git push -u origin feat/startup-lazy-load-modules
```

---

## 9. Kiểm tra thay đổi package (bắt buộc sau mỗi lần làm việc)

```powershell
git diff --stat package.json package-lock.json
# Phải ra empty output (không thay đổi)
```

---

## 10. Troubleshooting

| Vấn đề | Giải pháp |
|--------|-----------|
| `[PERF]` không xuất hiện trong release build | Dừng benchmark để xác minh instrumentation và APK; screenrecord chỉ dùng minh họa hoặc phép đo khác có phương pháp riêng, không thay thế marker TTFR/TTI. |
| Dòng `START` không tìm thấy | Thử tag `ActivityManager:I` thay vì `ActivityTaskManager:I`. Xem `adb logcat -v epoch` thô để tìm tag đúng. |
| Build fail `expo run:android` | Chạy kiểm tra lỗi cụ thể; tránh prebuild --clean vì sẽ mất cấu hình native cục bộ. |
| ADB không thấy device | chạy `adb kill-server`, sau đó `adb start-server`; kiểm tra USB debugging. |
| ADB báo `more than one device/emulator` | Dùng `adb -s R5CY817B9HP ...` (chọn đúng serial). |
| PowerShell báo `Missing opening '(' after keyword 'for'` | Đang chạy cú pháp Bash; dùng block PowerShell ở mục 5. |
| TTI nhỏ hơn TTFR / thiếu hoặc trùng mốc | Dừng phiên, giữ log, kiểm chứng instrumentation. |
| Metro cache gây lệch | `npx expo start --clear` trước khi build. |

---

## 11. Checklist trước khi nộp báo cáo

- [ ] `npm ci` sạch (không warning peer dep)
- [ ] `npx tsc --noEmit` pass
- [ ] `npx expo lint` pass
- [ ] `git diff --stat package.json package-lock.json` = empty
- [ ] 10 lần đo baseline, có file thô trong `startup/docs/measurements_raw/before/`
- [ ] `startup/docs/MEASUREMENTS.md` có trung vị, min, max
- [ ] Mỗi kỹ thuật tối ưu trên nhánh git riêng
- [ ] Video demo before/after (xem [DEMO.md](DEMO.md); quay riêng ngoài benchmark)
- [ ] Bàn giao nội dung báo cáo [FINAL_REPORT.md](FINAL_REPORT.md) và số liệu paired Final Validation cho nhóm trưởng.
