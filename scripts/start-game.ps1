$ErrorActionPreference = "Stop"

$project = Split-Path -Parent $PSScriptRoot
$port = 3010
$uri = "http://127.0.0.1:$port/"

# Load the user-scoped local-model settings explicitly. Explorer can keep an
# older environment snapshot after a variable is added, so this also makes
# the desktop shortcut pick up the current model and API configuration.
$userEnvironmentKeys = @(
  "AI_BASE_URL", "AI_MODEL", "AI_API_KEY", "AI_TIMEOUT_MS", "AI_REASONING_EFFORT",
  "EMBEDDING_MODEL", "ASR_BASE_URL", "ASR_MODEL", "ASR_API_KEY", "ASR_LANGUAGE",
  "ASR_TIMEOUT_MS", "ASR_API_MODE"
)
foreach ($name in $userEnvironmentKeys) {
  $value = [Environment]::GetEnvironmentVariable($name, "User")
  if (-not [string]::IsNullOrWhiteSpace($value)) {
    Set-Item -Path ("Env:" + $name) -Value $value
  }
}

function Get-PageAssets([string]$html) {
  return [regex]::Matches($html, '(?:src|href)="(/_next/static/[^"]+)"') |
    ForEach-Object { $_.Groups[1].Value } |
    Sort-Object -Unique
}

function Test-GameReady {
  try {
    $response = Invoke-WebRequest -UseBasicParsing -Uri $uri -TimeoutSec 3
    if ($response.StatusCode -ne 200) { return $false }
    $assets = @(Get-PageAssets $response.Content)
    if ($assets.Count -eq 0) { return $false }
    foreach ($asset in $assets) {
      $assetResponse = Invoke-WebRequest -UseBasicParsing -Uri ("http://127.0.0.1:$port" + $asset) -TimeoutSec 3
      if ($assetResponse.StatusCode -ne 200) { return $false }
    }
    return $true
  } catch {
    return $false
  }
}

function Get-PortOwner {
  $lines = netstat.exe -ano -p tcp 2>$null
  foreach ($line in $lines) {
    if ($line -match (":" + $port + "\s") -and $line -match "LISTENING\s+(\d+)\s*$") {
      return [int]$Matches[1]
    }
  }
  return $null
}

function Show-LaunchError([string]$message) {
  try {
    Add-Type -AssemblyName PresentationFramework
    [System.Windows.MessageBox]::Show($message, "Oran Chronicle", "OK", "Error") | Out-Null
  } catch {
    Write-Error $message
  }
}

try {
  $asrScript = Join-Path $project "scripts\start-asr.ps1"
  if (Test-Path -LiteralPath $asrScript) {
    & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $asrScript
  }

  if (-not (Test-GameReady)) {
    $owner = Get-PortOwner
    if ($owner) {
      $process = Get-Process -Id $owner -ErrorAction SilentlyContinue
      if ($process -and $process.ProcessName -eq "node") {
        Stop-Process -Id $owner -Force -ErrorAction SilentlyContinue
        Start-Sleep -Milliseconds 1000
      }
    }

    if (-not (Test-GameReady)) {
      $buildId = Join-Path $project ".next\BUILD_ID"
      $startArgs = if (Test-Path -LiteralPath $buildId) {
        @("/d", "/c", "npm.cmd run start -- --hostname 127.0.0.1 --port $port")
      } else {
        @("/d", "/c", "npm.cmd run dev -- --hostname 127.0.0.1 --port $port")
      }
      Start-Process -FilePath $env:ComSpec -ArgumentList $startArgs -WorkingDirectory $project -WindowStyle Hidden
    }

    for ($i = 0; $i -lt 30; $i++) {
      Start-Sleep -Milliseconds 500
      if (Test-GameReady) { break }
    }
  }

  if (-not (Test-GameReady)) {
    throw "The game service did not respond at $uri. Check Node.js, the project path, and the project dependencies."
  }

  $electronPath = Join-Path $project "node_modules\electron\dist\electron.exe"
  $desktopMain = Join-Path $project "desktop\main.cjs"
  if ((Test-Path -LiteralPath $electronPath) -and (Test-Path -LiteralPath $desktopMain)) {
    Start-Process -FilePath $electronPath -ArgumentList @($desktopMain) -WorkingDirectory $project
  } else {
    Start-Process -FilePath $uri
  }
} catch {
  Show-LaunchError $_.Exception.Message
  exit 1
}
