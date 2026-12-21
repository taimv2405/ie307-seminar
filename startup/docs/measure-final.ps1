# Final validation: archived Before vs archived A4.
param([string]$Device = "R5CY817B9HP", [switch]$UiSmokePassed)
$ErrorActionPreference = 'Stop'
if (!$UiSmokePassed) { throw "Check both apps (first viewport, immediate/fast scroll, return to top) before using -UiSmokePassed." }
$root = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$branch = git -C $root branch --show-current
if ($LASTEXITCODE -ne 0 -or $branch -ne 'feat/startup-final-validation') { throw "Wrong branch: $branch" }
$head = git -C $root rev-parse HEAD
if ($LASTEXITCODE -ne 0) { throw "Cannot identify HEAD" }
git -C $root diff --quiet 41e1f13 -- startup/before startup/after
if ($LASTEXITCODE -ne 0) { throw "Before/After source differs from archived A4 state" }
$state = adb -s $Device get-state
if ($LASTEXITCODE -ne 0 -or $state -ne 'device') { throw "ADB device unavailable" }
$variants = @(
    [pscustomobject]@{ Name='Before'; Package='com.ie307.startup.before'; Expected='1FA9C16FF47252C4F575682ACF2F31696C42CA03B00BAED37883EF5092FAFB17'; Apk='startup/before/android/app/build/outputs/apk/release/app-release.apk'; Deferred=$false },
    [pscustomobject]@{ Name='A4'; Package='com.ie307.startup.after'; Expected='B3F70794F8A1A0FCD7A9114F8CF8C8624849152A23CF07C31B5F95FBB8E6FE7B'; Apk='startup/after/android/app/build/outputs/apk/release/app-release.apk'; Deferred=$true }
)
function Get-InstalledIdentity {
    param($Variant)
    $paths = @(adb -s $Device shell pm path $Variant.Package)
    if ($LASTEXITCODE -ne 0 -or $paths.Count -ne 1 -or $paths[0] -notmatch '^package:.+/base\.apk\s*$') { throw "Expected one installed base APK: $($Variant.Name)" }
    $remotePath = ($paths[0] -replace '^package:', '').Trim()
    $output = @(adb -s $Device shell sha256sum $remotePath)
    if ($LASTEXITCODE -ne 0 -or $output.Count -ne 1 -or $output[0] -notmatch '^([0-9a-fA-F]{64})\s') { throw "Cannot verify installed APK hash: $($Variant.Name)" }
    $hash = $Matches[1].ToUpperInvariant()
    if ($hash -ne $Variant.Expected) { throw "Unexpected installed APK hash for $($Variant.Name): $hash. Stop and verify artifact." }
    $local = Join-Path $root $Variant.Apk
    $localHash = 'NOT_PRESENT'
    $bytes = 'UNKNOWN'
    if (Test-Path $local) {
        $localHash = (Get-FileHash $local -Algorithm SHA256).Hash
        $bytes = (Get-Item $local).Length
        if ($localHash -ne $hash) { Write-Warning "Local APK differs from verified installed $($Variant.Name) APK; measuring installed artifact only." }
    }
    [pscustomobject]@{ Name=$Variant.Name; Package=$Variant.Package; InstalledSHA256=$hash; LocalSHA256=$localHash; LocalBytes=$bytes }
}
$identities = @(foreach ($variant in $variants) { Get-InstalledIdentity $variant })
$outdir = Join-Path (Join-Path $PSScriptRoot 'measurements_raw/final-validation') (Get-Date -Format 'yyyyMMdd_HHmmss_fff')
New-Item -ItemType Directory -Path $outdir | Out-Null
$outdir = (Resolve-Path $outdir).Path
Write-Host "Logs: $outdir"
@(
    "Branch=$branch"
    "HEAD=$head"
    "Device=$Device"
    "SourceReference=41e1f13"
    "Protocol=1 validation pair, 10 measured pairs; alternating Before/A4 and A4/Before"
    "UiSmokePassed=operator-reported both variants (first viewport, immediate/fast scroll, return to top)"
    "Rest=3s; LogWait=8s"
) | Set-Content (Join-Path $outdir 'session.txt') -Encoding UTF8
$identities | Export-Csv (Join-Path $outdir 'apk_begin.csv') -NoTypeInformation -Encoding UTF8
function Save-Battery {
    param([string]$File)
    $raw = @(adb -s $Device shell dumpsys battery)
    if ($LASTEXITCODE -ne 0) { throw "Battery query failed" }
    $raw | Where-Object { $_ -match '^\s*(AC powered|USB powered|Wireless powered|Dock powered|status|level|scale|temperature):' } | Set-Content $File -Encoding UTF8
}
function Get-Epoch {
    param([string]$Line)
    if ($Line -notmatch '^\s*(\d+\.\d+)\s') { throw "Invalid epoch timestamp" }
    [decimal]::Parse($Matches[1], [cultureinfo]::InvariantCulture)
}

function Get-Markers {
    param([string[]]$Lines, [string]$PackageName, [bool]$ExpectDeferred)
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
    $td = $null
    $sum = $null
    if ($ExpectDeferred) {
        $done = @($Lines | Where-Object { $_ -match '\bReactNativeJS:\s*.*\[PERF\]\s+DEFERRED_COMPUTE_DONE\b' })
        if ($done.Count -ne 1 -or ($Lines -match '\[PERF\]\s+DEFERRED_COMPUTE_FAILED\b')) { throw "Expected exactly one DONE and zero FAILED" }
        if ($done[0] -notmatch "^\s*\d+\.\d+\s+$appPid\s+\d+\s") { throw "DONE PID mismatch" }
        if ($done[0] -notmatch '\[PERF\]\s+DEFERRED_COMPUTE_DONE:\s*sum=([-+]?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?)\s*$') { throw "Invalid DONE sum" }
        $sum = [double]::Parse($Matches[1], [cultureinfo]::InvariantCulture)
        if ([double]::IsNaN($sum) -or [double]::IsInfinity($sum) -or [math]::Abs($sum - 574.5875411371703) -gt 0.001) { throw "Deferred sum mismatch: $sum" }
        if ($Lines -match '\[PERF\]\s+DEFERRED_IMPORT') { throw "Unexpected deferred import marker" }
        $td = Get-Epoch $done[0]
    } elseif ($Lines -match '\[PERF\]\s+DEFERRED_') {
        throw "Unexpected deferred marker in Before"
    }
    $t0 = Get-Epoch $starts[0]
    $tp = Get-Epoch $procs[0]
    $tf = Get-Epoch $firsts[0]
    $ti = Get-Epoch $ttis[0]
    if ($tp -lt $t0 -or $tf -lt $tp -or $ti -lt $tf -or ($ExpectDeferred -and $td -lt $ti)) { throw "Invalid marker order" }
    [pscustomobject]@{ AppPid=$appPid; TTFR=($tf-$t0)*1000; TTI=($ti-$t0)*1000; DeferredDone=$(if ($ExpectDeferred) { ($td-$t0)*1000 }); AfterTTI=$(if ($ExpectDeferred) { ($td-$ti)*1000 }); Sum=$sum }
}


Save-Battery (Join-Path $outdir 'battery_begin.txt')
$seen = @{}
$results = @(foreach ($pair in 0..10) {
    $order = if ($pair -eq 0 -or $pair % 2 -eq 1) { @(0,1) } else { @(1,0) }
    $position = 0
    foreach ($v in $order) {
        $position++
        $variant = $variants[$v]
        $package = $variant.Package
        $name = $variant.Name
        $prefix = "pair_$($pair)_$name"
        Write-Host "=== Pair $pair / $name (0 = validation) ==="
        foreach ($other in $variants) {
            adb -s $Device shell am force-stop $other.Package | Out-Null
            if ($LASTEXITCODE -ne 0) { throw "force-stop failed: $prefix" }
        }
        adb -s $Device logcat -c
        if ($LASTEXITCODE -ne 0) { throw "logcat clear failed: $prefix" }
        $launch = @(adb -s $Device shell am start -W -n "$package/.MainActivity")
        $launchExit = $LASTEXITCODE
        $launch | Set-Content (Join-Path $outdir "launch_$prefix.txt") -Encoding UTF8
        $launch | Out-Host
        Start-Sleep -Seconds 8
        $file = Join-Path $outdir "run_$prefix.txt"
        $lines = @(adb -s $Device logcat -d -v epoch -s ActivityTaskManager:I ActivityManager:I ReactNativeJS:I)
        $logExit = $LASTEXITCODE
        $lines | Set-Content $file -Encoding UTF8
        if ($launchExit -ne 0 -or $logExit -ne 0 -or !($launch -match '^Status:\s+ok\s*$') -or !($launch -match '^LaunchState:\s+COLD\s*$')) { throw "Invalid launch/log: $file" }
        $total = @($launch | Where-Object { $_ -match '^TotalTime:\s+\d+\s*$' })
        if ($total.Count -ne 1 -or $total[0] -notmatch '^TotalTime:\s+(\d+)\s*$') { throw "Invalid TotalTime: $file" }
        $totalTime = [int]$Matches[1]
        try { $markers = Get-Markers -Lines $lines -PackageName $package -ExpectDeferred $variant.Deferred } catch { throw "$prefix failed: $_. Inspect $file" }
        if ($seen.ContainsKey($markers.AppPid)) { throw "Repeated PID: $file" }
        $seen[$markers.AppPid] = $true
        Write-Host "TTFR=$($markers.TTFR) ms; TTI=$($markers.TTI) ms; TotalTime=$totalTime ms; DONE=$($markers.DeferredDone)"
        if ($pair -gt 0) {
            [pscustomobject]@{ Pair=$pair; Position=$position; Variant=$name; TTFR=$markers.TTFR; TTI=$markers.TTI; TotalTime=$totalTime; DeferredDone=$markers.DeferredDone; AfterTTI=$markers.AfterTTI; Sum=$markers.Sum }
        }
        Start-Sleep -Seconds 3
    }
    Save-Battery (Join-Path $outdir "battery_pair_$pair.txt")
})
Save-Battery (Join-Path $outdir 'battery_end.txt')
$endIdentity = @(foreach ($variant in $variants) { Get-InstalledIdentity $variant })
$endIdentity | Export-Csv (Join-Path $outdir 'apk_end.csv') -NoTypeInformation -Encoding UTF8
if ($results.Count -ne 20) { throw "Expected 20 measured launches" }
foreach ($variant in $variants) {
    $subset = @($results | Where-Object Variant -eq $variant.Name)
    if ($subset.Count -ne 10) { throw "Expected 10 runs per variant" }
}
$results | Select-Object Pair, Position, Variant, @{Name='TTFR';Expression={$_.TTFR.ToString([cultureinfo]::InvariantCulture)}}, @{Name='TTI';Expression={$_.TTI.ToString([cultureinfo]::InvariantCulture)}}, TotalTime, @{Name='DeferredDone';Expression={if ($null -ne $_.DeferredDone) { $_.DeferredDone.ToString([cultureinfo]::InvariantCulture) }}}, @{Name='AfterTTI';Expression={if ($null -ne $_.AfterTTI) { $_.AfterTTI.ToString([cultureinfo]::InvariantCulture) }}}, @{Name='Sum';Expression={if ($null -ne $_.Sum) { $_.Sum.ToString('R',[cultureinfo]::InvariantCulture) }}} |
    Export-Csv (Join-Path $outdir 'results.csv') -NoTypeInformation -Encoding UTF8
$results | Format-Table -AutoSize
foreach ($variant in $variants) {
    $subset = @($results | Where-Object Variant -eq $variant.Name)
    foreach ($metric in 'TTFR','TTI','TotalTime') {
        $values = @($subset | ForEach-Object { $_.$metric } | Sort-Object)
        Write-Host "$($variant.Name) $metric median=$(($values[4]+$values[5])/2) ms; min=$($values[0]); max=$($values[-1])"
    }
}
Write-Host "Completed. Results: $outdir"
