# 玩具法规合规助手 - 一键启动 HTTP 服务器

$port = 8000
$projectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $projectDir

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  全球包装合规审核 v2.0" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "[INFO] 项目目录: $projectDir" -ForegroundColor Gray
Write-Host "[INFO] 端口:     $port" -ForegroundColor Gray
Write-Host "[INFO] 访问地址: http://localhost:$port/" -ForegroundColor Green
Write-Host ""
Write-Host "[TIP]  按 Ctrl+C 停止服务器" -ForegroundColor Yellow
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

$listener = [System.Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners() | Where-Object { $_.Port -eq $port }
if ($listener) {
  Write-Host "[ERROR] 端口 $port 已被占用!" -ForegroundColor Red
  Read-Host "按 Enter 退出"
  exit 1
}

try {
  python -m http.server $port
} catch {
  Write-Host "[ERROR] 启动失败: $_" -ForegroundColor Red
  Read-Host "按 Enter 退出"
  exit 1
}