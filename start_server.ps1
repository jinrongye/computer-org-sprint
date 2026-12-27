# 一键启动局域网静态服务器（支持手机/平板同Wi-Fi访问）
$port = 8090
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ip = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object {
  $_.IPAddress -notmatch '^127\.' -and $_.IPAddress -notmatch '^169\.254\.' -and $_.PrefixOrigin -ne 'WellKnown'
} | Select-Object -First 1 -ExpandProperty IPAddress)

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  《计算机组成原理》闭卷90+冲刺讲义 本地服务" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "本机访问:   http://127.0.0.1:$port/" -ForegroundColor Green
if ($ip) {
  Write-Host "手机/平板:  http://${ip}:$port/" -ForegroundColor Yellow
}
Write-Host "按 Ctrl+C 停止服务" -ForegroundColor Gray
Set-Location $dir
python -m http.server $port --bind 0.0.0.0
