$ErrorActionPreference = "Stop"

$project = Split-Path -Parent $PSScriptRoot
$port = 8080
$healthUri = "http://127.0.0.1:$port/health"
$serverDir = "C:\Users\gjz\.lmstudio\extensions\backends\llama.cpp-win-x86_64-nvidia-cuda12-avx2-2.25.2"
$server = Join-Path $serverDir "llama-server.exe"
$vendorDir = "C:\Users\gjz\.lmstudio\extensions\backends\vendor\win-llama-cuda12-vendor-v2"
$model = "E:\Ollama\models\ggml-org\Qwen3-ASR-0.6B-GGUF\Qwen3-ASR-0.6B-Q8_0.gguf"
$mmproj = "E:\Ollama\models\ggml-org\Qwen3-ASR-0.6B-GGUF\mmproj-Qwen3-ASR-0.6B-bf16.gguf"

function Test-AsrReady {
  try {
    $response = Invoke-WebRequest -UseBasicParsing -Uri $healthUri -TimeoutSec 2
    return $response.StatusCode -eq 200
  } catch {
    return $false
  }
}

if (Test-AsrReady) { exit 0 }

foreach ($path in @($server, $model, $mmproj)) {
  if (-not (Test-Path -LiteralPath $path)) {
    throw "Missing local ASR file: $path"
  }
}

$apiKeyLine = Get-Content -LiteralPath (Join-Path $project ".env.local") |
  Where-Object { $_ -like "ASR_API_KEY=*" } |
  Select-Object -First 1
$apiKey = if ($apiKeyLine) { $apiKeyLine.Substring("ASR_API_KEY=".Length) } else { "local" }

# The LM Studio backend needs its CUDA vendor DLLs on PATH when launched outside LM Studio.
$env:Path = "$serverDir;$vendorDir;$env:Path"
$arguments = @(
  "--model", $model,
  "--mmproj", $mmproj,
  "--host", "127.0.0.1",
  "--port", "$port",
  "--api-key", $apiKey,
  "--no-ui",
  "--jinja",
  "--reasoning", "off"
)
Start-Process -FilePath $server -ArgumentList $arguments -WorkingDirectory $serverDir -WindowStyle Hidden | Out-Null

for ($attempt = 0; $attempt -lt 45; $attempt++) {
  Start-Sleep -Milliseconds 500
  if (Test-AsrReady) { exit 0 }
}

throw "The local ASR service did not respond at $healthUri."
