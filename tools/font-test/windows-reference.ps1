# 윈도우에 설치된 XPLATFORM 으로 글꼴 테스트 화면을 띄워 기준 캡처를 만듭니다. (Wine 결과와 비교용)
#   pwsh tools/font-test/windows-reference.ps1 -Out <캡처.png>
# 사용자 설정 파일(xplatform.xml)에 테스트용 키를 잠깐 추가했다가 끝나면 원래대로 되돌립니다.
param([Parameter(Mandatory = $true)][string]$Out)
$ErrorActionPreference = 'Stop'

$engine = 'C:\Program Files (x86)\TOBESOFT\XPLATFORM\SCH'
$cfg = Join-Path $env:USERPROFILE 'AppData\LocalLow\TOBESOFT\XPLATFORM\9.2\xplatform.xml'
$work = Join-Path $env:TEMP 'xpfonttest'
New-Item -ItemType Directory -Force $work | Out-Null
Copy-Item (Join-Path $PSScriptRoot '*') $work -Include *.xadl, *.xfdl, *.xml -Force
Copy-Item (Join-Path $engine 'default.xtheme') $work -Force
$xadl = Join-Path $work 'FontTest.xadl'

$refs = @('System.Drawing.Common', 'System.Drawing.Primitives')
# .NET 9 이상(PowerShell 7.5+)은 Bitmap 이 이 어셈블리에 의존합니다.
if ([AppDomain]::CurrentDomain.GetAssemblies() | Where-Object { $_.GetName().Name -eq 'System.Private.Windows.GdiPlus' }) {
    $refs += 'System.Private.Windows.GdiPlus', 'System.Private.Windows.Core'
} else {
    try { [void][System.Reflection.Assembly]::Load('System.Private.Windows.GdiPlus'); $refs += 'System.Private.Windows.GdiPlus', 'System.Private.Windows.Core' } catch {}
}
Add-Type -ReferencedAssemblies $refs -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;
public static class WindowShot {
    [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left, Top, Right, Bottom; }
    [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr hWnd, out RECT rect);
    [DllImport("user32.dll")] static extern bool PrintWindow(IntPtr hWnd, IntPtr hdc, uint flags);
    public static void Save(IntPtr hWnd, string path) {
        RECT r; GetWindowRect(hWnd, out r);
        using (var bmp = new Bitmap(r.Right - r.Left, r.Bottom - r.Top)) {
            using (var g = Graphics.FromImage(bmp)) {
                IntPtr dc = g.GetHdc();
                PrintWindow(hWnd, dc, 2);
                g.ReleaseHdc(dc);
            }
            bmp.Save(path, ImageFormat.Png);
        }
    }
}
'@

$backup = "$cfg.fonttest-backup"
Copy-Item $cfg $backup -Force
try {
    $orig = Get-Content $cfg -Raw -Encoding utf8
    $key = "<key id=`"fonttest`" xadl=`"$xadl`" componentpath=`"%USERAPP%\TOBESOFT\XPLATFORM\SCH\Component\`" errfile=`"xplatform.xml`" commthreadcount=`"3`" commthreadwaittime=`"1`" version=`"9.2`" onlyone=`"false`" showiniterror=`"true`" usewininet=`"true`"/>"
    Set-Content $cfg ($orig -replace '</xplatform>', "  $key`r`n</xplatform>") -Encoding utf8

    $p = Start-Process (Join-Path $engine 'XPlatform.exe') -ArgumentList "-K 'fonttest' -X '$xadl'" -PassThru
    $hwnd = [IntPtr]::Zero
    for ($i = 0; $i -lt 60 -and $hwnd -eq [IntPtr]::Zero; $i++) {
        Start-Sleep -Milliseconds 500
        $p.Refresh()
        if ($p.HasExited) { throw "XPlatform 이 바로 종료되었습니다 (exit $($p.ExitCode))" }
        if ($p.MainWindowTitle -like '*글꼴*') { $hwnd = $p.MainWindowHandle }
    }
    if ($hwnd -eq [IntPtr]::Zero) {
        # 오류 대화상자 등 다른 창이 떴다면 그 창이라도 캡처해 원인을 봅니다.
        $p.Refresh()
        $hwnd = $p.MainWindowHandle
        if ($hwnd -eq [IntPtr]::Zero) { throw "XPlatform 창을 찾지 못했습니다." }
        Write-Warning "테스트 창 대신 '$($p.MainWindowTitle)' 창을 캡처합니다."
    }
    Start-Sleep -Seconds 3
    [WindowShot]::Save($hwnd, $Out)
    "saved $Out"
}
finally {
    if ($p -and -not $p.HasExited) { Stop-Process -Id $p.Id -Force }
    Copy-Item $backup $cfg -Force
    Remove-Item $backup -Force
}
