# Run from startup/after, with a freshly built and installed A1 release APK.
param([string]$Device = "R5CY817B9HP")
$ErrorActionPreference = "Stop"
$Package = node -p "require('./app.json').expo.android.package"
if ($LASTEXITCODE -ne 0 -or "$Package".Trim() -ne "com.ie307.startup.after") { throw "Run from startup/after" }
$Package = "$Package".Trim()
$branch = git branch --show-current
if ($LASTEXITCODE -ne 0 -or "$branch".Trim() -ne "feat/startup-a1-deferred-imports") { throw "Wrong branch" }
$apk = "android/app/build/outputs/apk/release/app-release.apk"
if (!(Test-Path -LiteralPath $apk)) { throw "Release APK not found" }
$state = adb -s $Device get-state
if ($LASTEXITCODE -ne 0 -or "$state".Trim() -ne "device") { throw "ADB unavailable" }
$installed = adb -s $Device shell pm path $Package
if ($LASTEXITCODE -ne 0 -or !($installed -match '^package:')) { throw "APK not installed" }
$outDir = Join-Path "../docs/measurements_raw/after/a1-deferred-imports" (Get-Date -Format "yyyyMMdd_HHmmss_fff")
New-Item -ItemType Directory -Path $outDir | Out-Null
$outDir = (Resolve-Path $outDir).Path
Write-Host "Logs: $outDir"
# Local APK metadata only; pm path does not prove installed bytes match.
@("Branch=$branch", "Package=$Package", "Device=$Device", "LocalApkSHA256=$((Get-FileHash -Algorithm SHA256 -LiteralPath $apk).Hash)", "LocalApkBytes=$((Get-Item -LiteralPath $apk).Length)", "InstalledPaths=$($installed -join '; ')") |
    Set-Content (Join-Path $outDir "session.txt") -Encoding UTF8
adb -s $Device shell dumpsys battery | Set-Content (Join-Path $outDir "battery_begin.txt") -Encoding UTF8
function Get-Epoch([string]$Line) {
    if ($Line -notmatch '^\s*(\d+\.\d+)\s') { throw "Invalid timestamp: $Line" }
    [decimal]::Parse($Matches[1], [cultureinfo]::InvariantCulture)
}
function Get-Markers([string[]]$Lines, [string]$PackageName) {
    $cmp = [regex]::Escape("cmp=$PackageName/")
    $proc = [regex]::Escape($PackageName)
    $starts = @($Lines | Where-Object { $_ -match '\bSTART\s+u\d+\b' -and $_ -match $cmp })
    $procs = @($Lines | Where-Object { $_ -match "ActivityManager:\s+Start proc \d+:$proc/" })
    if ($starts.Count -ne 1 -or $procs.Count -ne 1) { throw "Expected one START and one new process" }
    if ($procs[0] -notmatch "Start proc (\d+):$proc/") { throw "Missing PID" }
    $appPid = $Matches[1]
    $firsts = @($Lines | Where-Object { $_ -match 'ReactNativeJS\s*:\s*.*\[PERF\]\s+TTFR\b' })
    $interactive = @($Lines | Where-Object { $_ -match 'ReactNativeJS\s*:\s*.*\[PERF\]\s+TTI\b' })
    $done = @($Lines | Where-Object { $_ -match 'ReactNativeJS\s*:\s*.*\[PERF\]\s+DEFERRED_IMPORTS_DONE\b' })
    $failed = @($Lines | Where-Object { $_ -match '\[PERF\]\s+DEFERRED_IMPORTS_FAILED\b' })
    if ($firsts.Count -ne 1 -or $interactive.Count -ne 1 -or $done.Count -ne 1 -or $failed.Count -ne 0) { throw "Missing/duplicate/failed markers" }
    if ($done[0] -notmatch 'DEFERRED_IMPORTS_DONE:\s+expo-device\s*$') { throw "Unexpected module" }
    foreach ($line in @($firsts[0], $interactive[0], $done[0])) {
        if ($line -notmatch "^\s*\d+\.\d+\s+$appPid\s+\d+\s+[A-Z]\s+ReactNativeJS:") { throw "Marker PID mismatch" }
    }
    $t0 = Get-Epoch $starts[0]
    $tp = Get-Epoch $procs[0]
    $tf = Get-Epoch $firsts[0]
    $ti = Get-Epoch $interactive[0]
    $td = Get-Epoch $done[0]
    if ($tp -lt $t0 -or $tf -lt $tp -or $ti -lt $tf -or $td -lt $ti) { throw "Invalid marker order" }
    [pscustomobject]@{AppPid=$appPid; TTFR=[math]::Round(($tf-$t0)*1000,3); TTI=[math]::Round(($ti-$t0)*1000,3); DeferredDone=[math]::Round(($td-$t0)*1000,3); AfterTTI=[math]::Round(($td-$ti)*1000,3)}
}
$seenPids = @{}
$results = @(foreach ($i in 0..10) {
    Write-Host "=== Run $i (0 is validation) ==="
    adb -s $Device shell am force-stop $Package
    if ($LASTEXITCODE -ne 0) { throw "force-stop failed" }
    adb -s $Device logcat -c
    if ($LASTEXITCODE -ne 0) { throw "logcat clear failed" }
    $launch = adb -s $Device shell am start -W -n "$Package/.MainActivity"
    $launchExit = $LASTEXITCODE
    $launch | Set-Content (Join-Path $outDir "launch_$i.txt") -Encoding UTF8
    $launch | Out-Host
    Start-Sleep -Seconds 8
    $logFile = Join-Path $outDir "run_$i.txt"
    $lines = adb -s $Device logcat -d -v epoch -s ActivityTaskManager:I ActivityManager:I ReactNativeJS:I
    $logExit = $LASTEXITCODE
    $lines | Set-Content $logFile -Encoding UTF8
    if ($launchExit -ne 0 -or !($launch -match '^Status:\s+ok\s*$') -or !($launch -match '^LaunchState:\s+COLD\s*$') -or $logExit -ne 0) { throw "Run $($i): invalid launch/log. Inspect $logFile" }
    try {
        $m = Get-Markers -Lines $lines -PackageName $Package
        if ($seenPids.ContainsKey($m.AppPid)) { throw "Repeated app PID" }
        $seenPids[$m.AppPid] = $true
    } catch { throw "Run $($i): $_. Inspect $logFile" }
    Write-Host "TTFR=$($m.TTFR) ms; TTI=$($m.TTI) ms; DONE=$($m.DeferredDone) ms; AfterTTI=$($m.AfterTTI) ms"
    if ($i -gt 0) { [pscustomobject]@{Run=$i; TTFR=$m.TTFR; TTI=$m.TTI; DeferredDone=$m.DeferredDone; AfterTTI=$m.AfterTTI} }
    Start-Sleep -Seconds 3
})
if ($results.Count -ne 10) { throw "Expected 10 valid runs" }
$culture = [cultureinfo]::InvariantCulture
$results | Select-Object Run,
    @{Name='TTFR';Expression={$_.TTFR.ToString($culture)}},
    @{Name='TTI';Expression={$_.TTI.ToString($culture)}},
    @{Name='DeferredDone';Expression={$_.DeferredDone.ToString($culture)}},
    @{Name='AfterTTI';Expression={$_.AfterTTI.ToString($culture)}} |
    Export-Csv (Join-Path $outDir "results.csv") -NoTypeInformation -Encoding UTF8
adb -s $Device shell dumpsys battery | Set-Content (Join-Path $outDir "battery_end.txt") -Encoding UTF8
$results | Format-Table -AutoSize
Write-Host "Completed: $outDir"
