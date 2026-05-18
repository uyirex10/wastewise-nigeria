$ErrorActionPreference = "SilentlyContinue"

$ports = @(5000, 5173, 5174)

foreach ($port in $ports) {
  $processIds = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty OwningProcess -Unique

  foreach ($processIdToStop in $processIds) {
    if ($processIdToStop -and $processIdToStop -ne 0 -and $processIdToStop -ne $PID) {
      Stop-Process -Id $processIdToStop -Force -ErrorAction SilentlyContinue
      Write-Host "Stopped process $processIdToStop on port $port"
    }
  }
}

Start-Sleep -Seconds 2
Write-Host "Dev ports are ready."
