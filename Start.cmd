@echo off
setlocal
set "B3D_SELF=%~f0"
set "B3D_HOME=%LOCALAPPDATA%\B3DPrintStudio\8213e05"
echo B3D - Kontrolujem aktualizacie...
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -NonInteractive -Command "$body = [IO.File]::ReadAllText($env:B3D_SELF) -split '::POWERSHELL::', 3; & ([scriptblock]::Create($body[2]))"
if not exist "%B3D_HOME%\index.html" (
    echo Prve spustenie vyzaduje pripojenie na GitHub. Skuste znova.
    if not defined B3D_TEST pause
    exit /b 1
)
if not defined B3D_TEST start "" "%B3D_HOME%\index.html"
exit /b 0
::POWERSHELL::
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$repo = 'B3dsk/my_Print3D_cAlcUlator'
$dir = $env:B3D_HOME
$target = Join-Path $dir 'index.html'
$temp = Join-Path $dir ([guid]::NewGuid().ToString() + '.tmp')
try {
    [void][IO.Directory]::CreateDirectory($dir)
    $headers = @{'User-Agent'='B3D-Windows'; 'Cache-Control'='no-cache'}
    $sha = (Invoke-RestMethod "https://api.github.com/repos/$repo/commits/main" -Headers $headers -TimeoutSec 10).sha
    if ($sha -notmatch '^[a-f0-9]{40}$') { throw 'Invalid revision' }
    $marker = "<!-- B3D $sha -->"
    if ([IO.File]::Exists($target) -and [IO.File]::ReadAllText($target).EndsWith($marker)) { return }
    Write-Host "B3D - Stahujem verziu $sha"
    function Read-Asset([string]$name) {
        $url = "https://raw.githubusercontent.com/$repo/$sha/$name"
        $response = Invoke-WebRequest $url -UseBasicParsing -TimeoutSec 30 -Headers $headers
        $text = [Text.Encoding]::UTF8.GetString($response.RawContentStream.ToArray())
        if ([string]::IsNullOrWhiteSpace($text) -or $text -match '^\s*<html') { throw $name }
        return $text
    }
    $html = Read-Asset 'index.html'
    if ($html -notmatch '<!doctype html>' -or $html -notmatch 'src="ui.js"') { throw 'Invalid index' }
    foreach ($match in [regex]::Matches($html, '<script src="([a-zA-Z0-9_.-]+\.js)"></script>|<link rel="stylesheet" href="([a-zA-Z0-9_.-]+\.css)">')) {
        if ($match.Groups[1].Success) {
            $js = Read-Asset $match.Groups[1].Value
            $inline = '<script>' + ($js -replace '</script', '<\/script') + '</script>'
        } else {
            $inline = '<style>' + (Read-Asset $match.Groups[2].Value) + '</style>'
        }
        $html = $html.Replace($match.Value, $inline)
    }
    if ($html -match '<script[^>]+src=|<link rel="stylesheet"' -or $html -notmatch 'const catalog=') { throw 'Missing assets' }
    [IO.File]::WriteAllText($temp, $html + $marker)
    if ([IO.File]::Exists($target)) { [IO.File]::Replace($temp,$target,($target + ".bak")) }
    else { [IO.File]::Move($temp,$target) }
} catch {
    Write-Warning $_.Exception.Message
    if ([IO.File]::Exists($target)) { Write-Host 'B3D - Spustam ulozenu verziu.' }
} finally {
    if ([IO.File]::Exists($temp)) { [IO.File]::Delete($temp) }
}
