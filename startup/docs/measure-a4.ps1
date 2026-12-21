# Run from startup/after after rebuilding and installing the A4 release APK.
param(
    [string]$Device = "R5CY817B9HP",
    [switch]$UiSmokePassed
)
$ErrorActionPreference = 'Stop'
if (!$UiSmokePassed) {
    throw "Check initial viewport, fast scrolling and return to top on the A4 APK first, then use -UiSmokePassed."
}
$branch = git branch --show-current
if ($LASTEXITCODE -ne 0 -or $branch -ne 'feat/startup-a4-combined') { throw "Wrong branch: $branch" }
$package = node -p "require('./app.json').expo.android.package"
if ($LASTEXITCODE -ne 0 -or !$package) { throw "Cannot read package" }
$package = $package.Trim()
if ($package -ne 'com.ie307.startup.after') { throw "Unexpected package: $package" }
if (!(Select-String -Path 'src/app/index.tsx' -SimpleMatch 'initialNumToRender={15}' -Quiet) -or !(Select-String -Path 'src/app/index.tsx' -SimpleMatch 'scheduleDeferredComputation();' -Quiet) -or !(Test-Path 'src/perf/deferredCompute.ts')) { throw "A4 source not present" }
$apk = Get-Item 'android/app/build/outputs/apk/release/app-release.apk'
$hash = (Get-FileHash -Path $apk.FullName -Algorithm SHA256).Hash
if ($hash -eq '4E20D7F024BA0967FF71533A66F64550E03D3910709B95BFA4058F59EB7F4907' -or $hash -eq '48F1F03877FC6B3C5E804BDE56840B79959D267B2DB6A0775AF20E67B4E1F3A9') {
    throw "Local APK matches a previous trial (A3 or A2). Build A4 first."
}
$state = adb -s $Device get-state
if ($LASTEXITCODE -ne 0 -or $state -ne 'device') { throw "ADB device unavailable" }
$installed = @(adb -s $Device shell pm path $package)
if ($LASTEXITCODE -ne 0 -or !($installed -match '^package:')) { throw "APK not installed" }
$base = @($installed | Where-Object { $_ -match '^package:.+/base\.apk\s*$' })
$installedHash = 'UNVERIFIED'
if ($base.Count -eq 1 -and $installed.Count -eq 1) {
    $basePath = ($base[0] -replace '^package:', '').Trim()
    $hashOutput = @(adb -s $Device shell sha256sum $basePath)
    if ($LASTEXITCODE -eq 0 -and $hashOutput.Count -eq 1 -and $hashOutput[0] -match '^([0-9a-fA-F]{64})\s') {
        $installedHash = $Matches[1].ToUpperInvariant()
        if ($installedHash -ne $hash) { throw "Installed APK differs from local release APK. Reinstall before measuring." }
    }
}
if ($installedHash -eq 'UNVERIFIED') { Write-Warning "Installed APK byte identity not verified; confirm installation of latest A4 release." }

$outdir = Join-Path "../docs/measurements_raw/after/a4-combined" (Get-Date -Format "yyyyMMdd_HHmmss_fff")
New-Item -ItemType Directory -Path $outdir | Out-Null
$outdir = (Resolve-Path $outdir).Path
Write-Host "Logs: $outdir"
@(
    "Branch=$branch"
    "Package=$package"
    "Device=$Device"
    "InitialNumToRender=15"
    "DeferredCompute=500000 iterations after TTI"
    "ReferenceSum=574.5875411371703; tolerance=0.001"
    "LocalApkSHA256=$hash"
    "LocalApkBytes=$($apk.Length)"
    "InstalledPaths=$($installed -join ';')"
    "InstalledApkSHA256=$installedHash"
    "UiSmokePassed=operator-reported (first viewport, fast scroll, return to top)"
) | Set-Content (Join-Path $outdir 'session.txt') -Encoding UTF8

function Save-Battery {
    param([string]$File)
    $raw = @(adb -s $Device shell dumpsys battery)
    if ($LASTEXITCODE -ne 0) { throw "Battery query failed" }
    $raw | Where-Object { $_ -match '^\s*(AC powered|USB powered|Wireless powered|Dock powered|status|level|scale|temperature):' } |
        Set-Content $File -Encoding UTF8
}

function Get-Epoch {
    param([string]$Line)
    if ($Line -notmatch '^\s*(\d+\.\d+)\s') { throw "Invalid epoch timestamp" }
    [decimal]::Parse($Matches[1], [cultureinfo]::InvariantCulture)
}

function Get-Markers {
    param([string[]]$Lines, [string]$PackageName)
    $escaped = [regex]::Escape($PackageName)
    $starts = @($Lines | Where-Object { $_ -match '\bActivityTaskManager:\s+START\s+u\d+\b' -and $_ -match "cmp=$escaped/" })
    $procs = @($Lines | Where-Object { $_ -match "\bActivityManager:\s+Start proc \d+:$escaped/" })
    $firsts = @($Lines | Where-Object { $_ -match '\bReactNativeJS:\s*.*\[PERF\]\s+TTFR\b' })
    $ttis = @($Lines | Where-Object { $_ -match '\bReactNativeJS:\s*.*\[PERF\]\s+TTI\b' })
    if ($starts.Count -ne 1 -or $procs.Count -ne 1 -or $firsts.Count -ne 1 -or $ttis.Count -ne 1) {
        throw "Expected one START/proc/TTFR/TTI; found $($starts.Count)/$($procs.Count)/$($firsts.Count)/$($ttis.Count)"
    }
    if ($procs[0] -notmatch "Start proc (\d+):$escaped/") { throw "Cannot parse app PID" }
    $appPid = $Matches[1]
    foreach ($marker in @($firsts[0], $ttis[0])) {
        if ($marker -notmatch "^\s*\d+\.\d+\s+$appPid\s+\d+\s") { throw "Marker PID mismatch" }
    }
    $done = @($Lines | Where-Object { $_ -match '\bReactNativeJS:\s*.*\[PERF\]\s+DEFERRED_COMPUTE_DONE\b' })
    if ($done.Count -ne 1 -or ($Lines -match '\[PERF\]\s+DEFERRED_COMPUTE_FAILED\b')) { throw "Expected exactly one DONE and zero FAILED" }
    if ($done[0] -notmatch "^\s*\d+\.\d+\s+$appPid\s+\d+\s") { throw "DONE PID mismatch" }
    if ($done[0] -notmatch '\[PERF\]\s+DEFERRED_COMPUTE_DONE:\s*sum=([-+]?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?)\s*$') { throw "Invalid DONE sum" }
    $sum = [double]::Parse($Matches[1], [cultureinfo]::InvariantCulture)
    if ([double]::IsNaN($sum) -or [double]::IsInfinity($sum) -or [math]::Abs($sum - 574.5875411371703) -gt 0.001) { throw "Deferred sum mismatch: $sum" }
    if ($Lines -match '\[PERF\]\s+DEFERRED_IMPORT') { throw "Unexpected deferred import marker" }
    $t0 = Get-Epoch $starts[0]
    $tp = Get-Epoch $procs[0]
    $tf = Get-Epoch $firsts[0]
    $ti = Get-Epoch $ttis[0]
    $td = Get-Epoch $done[0]
    if ($tp -lt $t0 -or $tf -lt $tp -or $ti -lt $tf -or $td -lt $ti) { throw "Invalid marker order" }
    [pscustomobject]@{ AppPid=$appPid; TTFR=($tf-$t0)*1000; TTI=($ti-$t0)*1000; DeferredDone=($td-$t0)*1000; AfterTTI=($td-$ti)*1000; Sum=$sum }
}

Save-Battery (Join-Path $outdir 'battery_begin.txt')
$seen = @{}
$results = @(foreach ($i in 0..10) {
    Write-Host "=== Run $i (0 = validation) ==="
    adb -s $Device shell am force-stop $package | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "force-stop failed: run $i" }
    adb -s $Device logcat -c
    if ($LASTEXITCODE -ne 0) { throw "logcat clear failed: run $i" }
    $launch = @(adb -s $Device shell am start -W -n "$package/.MainActivity")
    $launchExit = $LASTEXITCODE
    $launch | Set-Content (Join-Path $outdir "launch_$i.txt") -Encoding UTF8
    $launch | Out-Host
    Start-Sleep -Seconds 8
    $file = Join-Path $outdir "run_$i.txt"
    $lines = @(adb -s $Device logcat -d -v epoch -s ActivityTaskManager:I ActivityManager:I ReactNativeJS:I)
    $logExit = $LASTEXITCODE
    $lines | Set-Content $file -Encoding UTF8
    if ($launchExit -ne 0 -or $logExit -ne 0 -or !($launch -match '^Status:\s+ok\s*$') -or !($launch -match '^LaunchState:\s+COLD\s*$')) { throw "Invalid launch/log: $file" }
    $total = @($launch | Where-Object { $_ -match '^TotalTime:\s+\d+\s*$' })
    if ($total.Count -ne 1 -or $total[0] -notmatch '^TotalTime:\s+(\d+)\s*$') { throw "Invalid TotalTime: $file" }
    $totalTime = [int]$Matches[1]
    try { $markers = Get-Markers -Lines $lines -PackageName $package } catch { throw "Run $($i): $_. Inspect $file" }
    if ($seen.ContainsKey($markers.AppPid)) { throw "Repeated PID: $file" }
    $seen[$markers.AppPid] = $true
    Write-Host "TTFR=$($markers.TTFR) ms; TTI=$($markers.TTI) ms; DONE=$($markers.DeferredDone) ms; AfterTTI=$($markers.AfterTTI) ms; TotalTime=$totalTime ms"
    if ($i -gt 0) {
        [pscustomobject]@{ Run=$i; TTFR=$markers.TTFR; TTI=$markers.TTI; DeferredDone=$markers.DeferredDone; AfterTTI=$markers.AfterTTI; Sum=$markers.Sum; TotalTime=$totalTime }
    }
    Start-Sleep -Seconds 3
})
Save-Battery (Join-Path $outdir 'battery_end.txt')
if ($results.Count -ne 10) { throw "Expected 10 measured runs" }
$results | Select-Object Run, @{Name='TTFR';Expression={$_.TTFR.ToString([cultureinfo]::InvariantCulture)}}, @{Name='TTI';Expression={$_.TTI.ToString([cultureinfo]::InvariantCulture)}}, @{Name='DeferredDone';Expression={$_.DeferredDone.ToString([cultureinfo]::InvariantCulture)}}, @{Name='AfterTTI';Expression={$_.AfterTTI.ToString([cultureinfo]::InvariantCulture)}}, @{Name='Sum';Expression={$_.Sum.ToString('R',[cultureinfo]::InvariantCulture)}}, TotalTime |
    Export-Csv (Join-Path $outdir 'results.csv') -NoTypeInformation -Encoding UTF8
$results | Format-Table -AutoSize
foreach ($metric in 'TTFR','TTI','DeferredDone','AfterTTI','TotalTime') {
    $values = @($results | ForEach-Object { $_.$metric } | Sort-Object)
    Write-Host "$metric median=$(($values[4]+$values[5])/2) ms; min=$($values[0]); max=$($values[-1])"
}
Write-Host "Completed. Results: $outdir"
