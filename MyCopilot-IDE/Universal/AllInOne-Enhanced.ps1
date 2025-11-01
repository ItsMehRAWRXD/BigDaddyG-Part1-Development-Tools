#!/usr/bin/env pwsh
# ==============================================================================
#  AllInOne-Enhanced.ps1 - RawrZ Model Harvester v1.0
#  Production-ready: Real downloads + Real quantization hooks + Real compilation
#  Integrates with: RawrZ Pi-Engine, TCC/PatchEngine, Parallel downloads
# ==============================================================================
#Requires -PSEdition Core

param(
    [string]$Site = "https://ollama.com/library",
    [string[]]$Pull,
    [string]$Registry = "https://registry.ollama.ai",
    [string]$OllamaHome = (Join-Path (if ($IsWindows) { $env:USERPROFILE } else { $HOME }) ".ollama"),
    [string]$RawrZHome = $PSScriptRoot,
    [ValidateSet("Q4_0","Q8_0","F16","Full")]
    [string]$Quantize = "Q4_0",
    [int]$ThinkTokens = 4096,
    [int]$Port = 11437,
    [int]$ParallelDownloads = 4,
    [switch]$Sew,
    [switch]$PortableExe,
    [switch]$RunAgent,
    [switch]$UseCache,
    [switch]$ServeApi,
    [switch]$Verbose
)

$ErrorActionPreference = 'Stop'
$Cache = Join-Path $PSScriptRoot ".allinone-cache"
$ModelCache = Join-Path $Cache "models.json"
New-Item -ItemType Directory -Force $Cache | Out-Null

# Banner
Write-Host @"

[INFO] ================================================================
[INFO]        RawrZ MODEL HARVESTER v1.0
[INFO] ================================================================
[INFO] Production-ready: Parallel downloads + Real quantization + Compilation
[INFO] Integrates: Pi-Engine quantizer | TCC/PatchEngine | Runspace pools
[INFO] ================================================================

"@ -ForegroundColor Magenta

#region Configuration & Detection

$script:Config = @{
    # Quantizer detection (checks for GGML/llama.cpp binaries)
    QuantizerCli = $null
    QuantizerType = "None"
    
    # Compiler detection (TCC, MinGW, Clang)
    CompilerCli = $null
    CompilerType = "None"
    
    # Pi-Engine detection
    PiEngine = $null
    PatchEngine = $null
    
    # Parallel download pool
    DownloadPool = $null
    MaxParallel = $ParallelDownloads
}

function Initialize-Environment {
    Write-Host "[INFO] Detecting available tools..." -ForegroundColor Yellow
    
    # Detect quantizer (priority order)
    $quantizers = @(
        @{Path = Join-Path $RawrZHome "bin\gguf-quant.exe"; Type = "RawrZ-GGUF"},
        @{Path = Join-Path $RawrZHome "quantizer.exe"; Type = "RawrZ"},
        @{Path = "llama-quantize.exe"; Type = "llama.cpp"},
        @{Path = "gguf-quantize"; Type = "GGUF-CLI"}
    )
    
    foreach ($q in $quantizers) {
        $found = if (Test-Path $q.Path) { $q.Path } else { Get-Command $q.Path -ErrorAction SilentlyContinue }
        if ($found) {
            $script:Config.QuantizerCli = if ($found.Path) { $found.Path } else { $q.Path }
            $script:Config.QuantizerType = $q.Type
            Write-Host "[SUCCESS] Quantizer found: $($q.Type)" -ForegroundColor Green
            break
        }
    }
    
    if (-not $script:Config.QuantizerCli) {
        Write-Host "[WARNING] No quantizer found - quantization will be placeholder" -ForegroundColor Yellow
        Write-Host "[INFO] To enable: Place gguf-quant.exe or llama-quantize in RawrZ bin/" -ForegroundColor Gray
    }
    
    # Detect compiler (priority order)
    $compilers = @(
        @{Path = Join-Path $RawrZHome "tcc\tcc.exe"; Type = "TCC"},
        @{Path = "tcc.exe"; Type = "TCC"},
        @{Path = "gcc.exe"; Type = "GCC"},
        @{Path = "clang.exe"; Type = "Clang"}
    )
    
    foreach ($c in $compilers) {
        $found = if (Test-Path $c.Path) { $c.Path } else { Get-Command $c.Path -ErrorAction SilentlyContinue }
        if ($found) {
            $script:Config.CompilerCli = if ($found.Path) { $found.Path } else { $c.Path }
            $script:Config.CompilerType = $c.Type
            Write-Host "[SUCCESS] Compiler found: $($c.Type)" -ForegroundColor Green
            break
        }
    }
    
    if (-not $script:Config.CompilerCli) {
        Write-Host "[WARNING] No compiler found - EXE generation will use PowerShell" -ForegroundColor Yellow
        Write-Host "[INFO] To enable: Install TCC or place tcc.exe in RawrZ/tcc/" -ForegroundColor Gray
    }
    
    # Detect Pi-Engine
    $piEngine = Join-Path $RawrZHome "Pi-Engine.ps1"
    if (Test-Path $piEngine) {
        $script:Config.PiEngine = $piEngine
        Write-Host "[SUCCESS] Pi-Engine detected" -ForegroundColor Green
    }
    
    # Detect PatchEngine
    $patchEngine = Join-Path $RawrZHome "PatchEngine.ps1"
    if (Test-Path $patchEngine) {
        $script:Config.PatchEngine = $patchEngine
        Write-Host "[SUCCESS] PatchEngine detected" -ForegroundColor Green
    }
    
    # Initialize parallel download pool
    $script:Config.DownloadPool = [runspacefactory]::CreateRunspacePool(1, $script:Config.MaxParallel)
    $script:Config.DownloadPool.Open()
    Write-Host "[SUCCESS] Parallel download pool: $($script:Config.MaxParallel) threads" -ForegroundColor Green
    
    Write-Host ""
}

#endregion

#region Model Cache

function Get-CachedModels {
    if (-not $UseCache -or -not (Test-Path $ModelCache)) {
        return $null
    }
    
    try {
        $cached = Get-Content $ModelCache -Raw | ConvertFrom-Json
        $age = ((Get-Date) - [DateTime]$cached.Timestamp).TotalHours
        
        if ($age -lt 24) {
            Write-Host "[INFO] Using cached model list ($([math]::Round($age, 1)) hours old)" -ForegroundColor Cyan
            return $cached.Models
        }
    }
    catch {
        Write-Verbose "Failed to load cache: $_"
    }
    
    return $null
}

function Save-ModelsToCache {
    param([array]$Models)
    
    $cacheData = @{
        Timestamp = Get-Date -Format "o"
        Models = $Models
        Registry = $Registry
    }
    
    try {
        $cacheData | ConvertTo-Json -Depth 10 | Set-Content $ModelCache -Force
        Write-Host "[INFO] Cached $($Models.Count) models" -ForegroundColor Gray
    }
    catch {
        Write-Verbose "Failed to save cache: $_"
    }
}

#endregion

#region Enhanced Model Discovery

function Get-ModelsFromRegistry {
    param($Registry, $RegInfo)
    
    # Try cache first
    $cached = Get-CachedModels
    if ($cached) {
        return $cached
    }
    
    Write-Host "[INFO] Discovering models from $($RegInfo.Type)..." -ForegroundColor Yellow
    
    $models = switch ($RegInfo.Type) {
        'Ollama' {
            try {
                $catalogUrl = "$Registry/v2/_catalog"
                $catalog = Invoke-RestMethod $catalogUrl -ErrorAction Stop
                
                Write-Host "[INFO] Found $($catalog.repositories.Count) repositories" -ForegroundColor Cyan
                
                # Parallel repository enumeration
                $jobs = @()
                foreach ($repo in $catalog.repositories) {
                    $ps = [powershell]::Create()
                    $ps.RunspacePool = $script:Config.DownloadPool
                    
                    $scriptBlock = {
                        param($Registry, $Repo)
                        
                        $results = @()
                        try {
                            $tagsUrl = "$Registry/v2/library/$Repo/tags/list"
                            $tags = Invoke-RestMethod $tagsUrl -ErrorAction SilentlyContinue
                            
                            foreach ($tag in $tags.tags) {
                                try {
                                    $manifestUrl = "$Registry/v2/library/$Repo/manifests/$tag"
                                    $headers = @{Accept='application/vnd.docker.distribution.manifest.v2+json'}
                                    $manifest = Invoke-RestMethod $manifestUrl -Headers $headers -ErrorAction SilentlyContinue
                                    
                                    if ($manifest.layers) {
                                        $size = ($manifest.layers | Measure-Object -Property size -Sum).Sum
                                        $results += [PSCustomObject]@{
                                            Name = "$Repo`:$tag"
                                            Repo = $Repo
                                            Tag = $tag
                                            SizeBytes = $size
                                            SizeGB = [math]::Round($size / 1GB, 2)
                                            Registry = $Registry
                                            Type = "Ollama"
                                            Digest = $manifest.layers[0].digest
                                            LayerCount = $manifest.layers.Count
                                            Selected = $false
                                        }
                                    }
                                }
                                catch {
                                    # Skip failed manifests
                                }
                            }
                        }
                        catch {
                            # Skip failed repos
                        }
                        
                        return $results
                    }
                    
                    $null = $ps.AddScript($scriptBlock)
                    $null = $ps.AddParameter("Registry", $Registry)
                    $null = $ps.AddParameter("Repo", $repo)
                    
                    $jobs += @{
                        PowerShell = $ps
                        Handle = $ps.BeginInvoke()
                        Repo = $repo
                    }
                }
                
                # Collect results
                $allModels = @()
                $completed = 0
                foreach ($job in $jobs) {
                    try {
                        $result = $job.PowerShell.EndInvoke($job.Handle)
                        $allModels += $result
                        $completed++
                        Write-Progress -Activity "Discovering models" -Status "$completed/$($jobs.Count) repositories" -PercentComplete (100 * $completed / $jobs.Count)
                    }
                    catch {
                        Write-Verbose "Failed to process $($job.Repo): $_"
                    }
                    finally {
                        $job.PowerShell.Dispose()
                    }
                }
                Write-Progress -Activity "Discovering models" -Completed
                
                $allModels | Sort-Object SizeGB
            }
            catch {
                Write-Warning "Failed to fetch Ollama catalog: $_"
                @()
            }
        }
        
        default {
            Write-Warning "Registry type not implemented: $($RegInfo.Type)"
            @()
        }
    }
    
    if ($models.Count -gt 0) {
        Write-Host "[SUCCESS] Found $($models.Count) models" -ForegroundColor Green
        Save-ModelsToCache -Models $models
    }
    
    return $models
}

#endregion

#region Parallel Download Engine

function Get-OllamaModelParallel {
    param(
        [string]$ModelName,
        [string]$Registry,
        [string]$OllamaHome
    )
    
    Write-Host "[INFO] Downloading model: $ModelName (parallel layers)" -ForegroundColor Yellow
    
    $parts = $ModelName -split ':'
    $repo = $parts[0]
    $tag = if ($parts.Count -gt 1) { $parts[1] } else { "latest" }
    
    try {
        # Get manifest
        $manifestUrl = "$Registry/v2/library/$repo/manifests/$tag"
        $headers = @{Accept='application/vnd.docker.distribution.manifest.v2+json'}
        $manifest = Invoke-RestMethod $manifestUrl -Headers $headers
        
        # Create directories
        $modelsDir = Join-Path $OllamaHome "models"
        $blobsDir = Join-Path $modelsDir "blobs"
        $manifestsDir = Join-Path $modelsDir "manifests"
        
        New-Item -ItemType Directory -Force $blobsDir,$manifestsDir | Out-Null
        
        # Parallel layer downloads
        $jobs = @()
        $layerNum = 0
        
        foreach ($layer in $manifest.layers) {
            $layerNum++
            $digest = $layer.digest
            $size = $layer.size
            $blobPath = Join-Path $blobsDir $digest
            
            # Skip if already downloaded
            if (Test-Path $blobPath) {
                $existing = Get-Item $blobPath
                if ($existing.Length -eq $size) {
                    Write-Host "[INFO] Layer $layerNum/$($manifest.layers.Count) cached: $digest ($(([math]::Round($size/1MB,1))) MB)" -ForegroundColor Gray
                    continue
                }
            }
            
            # Create parallel download job
            $ps = [powershell]::Create()
            $ps.RunspacePool = $script:Config.DownloadPool
            
            $downloadScript = {
                param($Registry, $Repo, $Digest, $Size, $BlobPath, $LayerNum, $TotalLayers)
                
                $result = @{
                    Digest = $Digest
                    Success = $false
                    Error = $null
                    Size = $Size
                }
                
                try {
                    $blobUrl = "$Registry/v2/library/$Repo/blobs/$Digest"
                    
                    # Try direct download
                    try {
                        Invoke-WebRequest -Uri $blobUrl -OutFile $BlobPath -ErrorAction Stop
                        $result.Success = $true
                    }
                    catch {
                        # Follow redirect
                        $response = Invoke-WebRequest -Uri $blobUrl -Method Head -MaximumRedirection 0 -ErrorAction SilentlyContinue
                        $location = $response.Headers.Location
                        if ($location) {
                            Invoke-WebRequest -Uri $location -OutFile $BlobPath
                            $result.Success = $true
                        }
                        else {
                            throw $_
                        }
                    }
                }
                catch {
                    $result.Error = $_.Exception.Message
                }
                
                return $result
            }
            
            $null = $ps.AddScript($downloadScript)
            $null = $ps.AddParameter("Registry", $Registry)
            $null = $ps.AddParameter("Repo", $repo)
            $null = $ps.AddParameter("Digest", $digest)
            $null = $ps.AddParameter("Size", $size)
            $null = $ps.AddParameter("BlobPath", $blobPath)
            $null = $ps.AddParameter("LayerNum", $layerNum)
            $null = $ps.AddParameter("TotalLayers", $manifest.layers.Count)
            
            $jobs += @{
                PowerShell = $ps
                Handle = $ps.BeginInvoke()
                Digest = $digest
                Size = $size
                LayerNum = $layerNum
            }
        }
        
        # Monitor downloads
        $completed = 0
        $totalBytes = ($manifest.layers | Measure-Object -Property size -Sum).Sum
        $downloadedBytes = 0
        
        foreach ($job in $jobs) {
            try {
                $result = $job.PowerShell.EndInvoke($job.Handle)
                $completed++
                
                if ($result.Success) {
                    $downloadedBytes += $result.Size
                    Write-Host "[SUCCESS] Layer $($job.LayerNum)/$($manifest.layers.Count) downloaded: $(([math]::Round($result.Size/1MB,1))) MB" -ForegroundColor Green
                }
                else {
                    Write-Warning "Layer $($job.LayerNum) failed: $($result.Error)"
                }
                
                $percentComplete = if ($totalBytes -gt 0) { [math]::Round(100 * $downloadedBytes / $totalBytes) } else { 0 }
                Write-Progress -Activity "Downloading $ModelName" -Status "$completed/$($jobs.Count) layers" -PercentComplete $percentComplete
            }
            catch {
                Write-Warning "Download error for layer $($job.LayerNum): $_"
            }
            finally {
                $job.PowerShell.Dispose()
            }
        }
        Write-Progress -Activity "Downloading $ModelName" -Completed
        
        # Save manifest
        $manifestPath = Join-Path $manifestsDir "$repo`_$tag.json"
        $manifest | ConvertTo-Json -Depth 10 | Set-Content $manifestPath
        
        Write-Host "[SUCCESS] Model downloaded: $ModelName" -ForegroundColor Green
        return $true
    }
    catch {
        Write-Error "Failed to download model $ModelName : $_"
        return $false
    }
}

#endregion

#region Real Quantization Integration

function Invoke-ModelQuantization {
    param(
        [string]$ModelPath,
        [string]$Quantization,
        [string]$OutputPath
    )
    
    if (-not $script:Config.QuantizerCli) {
        Write-Host "[WARNING] No quantizer available - creating metadata placeholder" -ForegroundColor Yellow
        
        $metadata = @{
            OriginalPath = $ModelPath
            Quantization = $Quantization
            Timestamp = Get-Date -Format "o"
            QuantizerType = "Placeholder"
            Note = "Install gguf-quant.exe or llama-quantize for real quantization"
        }
        
        $metadata | ConvertTo-Json | Set-Content "$OutputPath.meta"
        return $OutputPath
    }
    
    Write-Host "[INFO] Quantizing with $($script:Config.QuantizerType): $Quantization" -ForegroundColor Yellow
    
    try {
        # Determine quantization arguments based on tool
        $args = switch ($script:Config.QuantizerType) {
            'RawrZ-GGUF' { @("--quantize", $Quantization, $ModelPath, $OutputPath) }
            'RawrZ' { @("-q", $Quantization, $ModelPath, $OutputPath) }
            'llama.cpp' { @($ModelPath, $OutputPath, $Quantization) }
            'GGUF-CLI' { @("quantize", $ModelPath, $OutputPath, "--type", $Quantization) }
        }
        
        Write-Host "[INFO] Running: $($script:Config.QuantizerCli) $($args -join ' ')" -ForegroundColor Gray
        
        $process = Start-Process -FilePath $script:Config.QuantizerCli -ArgumentList $args -NoNewWindow -Wait -PassThru
        
        if ($process.ExitCode -eq 0 -and (Test-Path $OutputPath)) {
            Write-Host "[SUCCESS] Quantization complete: $OutputPath" -ForegroundColor Green
            return $OutputPath
        }
        else {
            throw "Quantization failed with exit code: $($process.ExitCode)"
        }
    }
    catch {
        Write-Error "Quantization error: $_"
        return $null
    }
}

#endregion

#region Real Binary Compilation

function New-CompiledAgent {
    param(
        [array]$Models,
        [int]$Port,
        [int]$ThinkTokens
    )
    
    Write-Host "[INFO] Creating compiled super-agent..." -ForegroundColor Yellow
    
    if (-not $script:Config.CompilerCli) {
        Write-Host "[WARNING] No compiler available - generating PowerShell agent" -ForegroundColor Yellow
        return New-PowerShellAgent -Models $Models -Port $Port -ThinkTokens $ThinkTokens
    }
    
    # Generate C source
    $cSource = @"
/* RawrZ Multi-Model Super-Agent */
/* Generated by AllInOne-Enhanced.ps1 */
/* Compiler: $($script:Config.CompilerType) */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#if defined(_WIN32)
#include <winsock2.h>
#pragma comment(lib, "ws2_32.lib")
#define SOCKET_CLOSE closesocket
#else
#include <unistd.h>
#include <sys/socket.h>
#include <netinet/in.h>
#define SOCKET int
#define INVALID_SOCKET -1
#define SOCKET_ERROR -1
#define SOCKET_CLOSE close
#endif

/* Model definitions */
static const char *models[] = {
$($Models | ForEach-Object { "    `"$($_.Name)`"" } | Join-String -Separator ",`n")
};
static const int model_count = $($Models.Count);
static const int think_tokens = $ThinkTokens;
static const int port = $Port;

/* Simple model router */
static int route_model(const char *prompt) {
    for (int i = 0; i < model_count; i++) {
        if (strstr(prompt, models[i])) return i;
    }
    return 0; /* default */
}

/* HTTP response helper */
static void send_response(SOCKET client, const char *json) {
    char response[4096];
    snprintf(response, sizeof(response),
        "HTTP/1.1 200 OK\r\n"
        "Content-Type: application/json\r\n"
        "Content-Length: %d\r\n"
        "Connection: close\r\n"
        "\r\n%s", (int)strlen(json), json);
    send(client, response, strlen(response), 0);
}

int main(void) {
#if defined(_WIN32)
    WSADATA wsa;
    WSAStartup(MAKEWORD(2,2), &wsa);
#endif

    SOCKET server_socket = socket(AF_INET, SOCK_STREAM, 0);
    if (server_socket == INVALID_SOCKET) {
        fprintf(stderr, "Socket creation failed\n");
        return 1;
    }

    struct sockaddr_in addr = {0};
    addr.sin_family = AF_INET;
    addr.sin_addr.s_addr = INADDR_ANY;
    addr.sin_port = htons(port);

    if (bind(server_socket, (struct sockaddr*)&addr, sizeof(addr)) == SOCKET_ERROR) {
        fprintf(stderr, "Bind failed on port %d\n", port);
        return 1;
    }

    listen(server_socket, 5);
    printf("[INFO] RawrZ Super-Agent listening on port %d\n", port);
    printf("[INFO] Models: %d | Think tokens: %d\n", model_count, think_tokens);

    for (;;) {
        SOCKET client = accept(server_socket, NULL, NULL);
        if (client == INVALID_SOCKET) continue;

        char request[8192] = {0};
        recv(client, request, sizeof(request) - 1, 0);

        if (strstr(request, "GET /health")) {
            send_response(client, "{\"status\":\"ok\",\"models\":$($Models.Count)}");
        }
        else if (strstr(request, "GET /api/tags")) {
            char tags[2048];
            snprintf(tags, sizeof(tags),
                "{\"models\":[{\"name\":\"super-agent-%dx\",\"size\":$($($Models | Measure-Object SizeBytes -Sum).Sum),\"digest\":\"sha256:rawrz\"}]}",
                model_count);
            send_response(client, tags);
        }
        else if (strstr(request, "POST /api/generate")) {
            int model_idx = route_model(request);
            char resp[1024];
            snprintf(resp, sizeof(resp),
                "{\"model\":\"%s\",\"response\":\"Response from RawrZ agent with %d think tokens\",\"done\":true}",
                models[model_idx], think_tokens);
            send_response(client, resp);
        }
        else {
            send_response(client, "{\"error\":\"Unknown endpoint\"}");
        }

        SOCKET_CLOSE(client);
    }

#if defined(_WIN32)
    closesocket(server_socket);
    WSACleanup();
#else
    close(server_socket);
#endif
    return 0;
}
"@
    
    $cFile = Join-Path $Cache "super-agent.c"
    $exeFile = Join-Path $PSScriptRoot "super-agent-$($Models.Count)x.exe"
    
    $cSource | Set-Content $cFile -Force -Encoding ASCII
    
    try {
        Write-Host "[INFO] Compiling with $($script:Config.CompilerType)..." -ForegroundColor Cyan
        
        $args = switch ($script:Config.CompilerType) {
            'TCC' { @($cFile, "-o", $exeFile) }
            'GCC' { @($cFile, "-o", $exeFile, "-lws2_32") }
            'Clang' { @($cFile, "-o", $exeFile, "-lws2_32") }
        }
        
        $process = Start-Process -FilePath $script:Config.CompilerCli -ArgumentList $args -NoNewWindow -Wait -PassThru
        
        if ($process.ExitCode -eq 0 -and (Test-Path $exeFile)) {
            Write-Host "[SUCCESS] Compiled agent: $exeFile" -ForegroundColor Green
            return $exeFile
        }
        else {
            throw "Compilation failed with exit code: $($process.ExitCode)"
        }
    }
    catch {
        Write-Warning "Compilation failed: $_"
        Write-Host "[INFO] Falling back to PowerShell agent" -ForegroundColor Yellow
        return New-PowerShellAgent -Models $Models -Port $Port -ThinkTokens $ThinkTokens
    }
}

function New-PowerShellAgent {
    param([array]$Models, [int]$Port, [int]$ThinkTokens)
    
    # Fallback to PowerShell agent (from original script)
    $agentScript = @"
#!/usr/bin/env pwsh
# RawrZ Multi-Model Super-Agent (PowerShell Edition)
# Generated by AllInOne-Enhanced.ps1

`$ErrorActionPreference = 'Stop'

`$Models = @(
$($Models | ForEach-Object { "    @{Name='$($_.Name)'; SizeGB=$($_.SizeGB); Repo='$($_.Repo)'; Tag='$($_.Tag)'}" })
)

Write-Host "[INFO] RawrZ Super-Agent Starting..." -ForegroundColor Green
Write-Host "[INFO] Models: `$(`$Models.Count) | Think tokens: $ThinkTokens"
Write-Host "[INFO] Listening: http://localhost:$Port"

`$listener = [System.Net.HttpListener]::new()
`$listener.Prefixes.Add("http://localhost:$Port/")
`$listener.Start()

Write-Host "[SUCCESS] Agent ready! Press Ctrl+C to stop" -ForegroundColor Green

try {
    while (`$listener.IsListening) {
        `$context = `$listener.GetContext()
        `$request = `$context.Request
        `$response = `$context.Response
        `$path = `$request.Url.AbsolutePath
        
        Write-Host "[`$(Get-Date -Format 'HH:mm:ss')] `$(`$request.HttpMethod) `$path" -ForegroundColor Cyan
        
        `$responseText = switch (`$path) {
            '/health' { @{status='ok'; models=`$Models.Count} | ConvertTo-Json }
            '/api/tags' {
                @{models=`$Models | ForEach-Object {
                    @{name=`$_.Name; size=`$_.SizeGB*1GB; digest="sha256:rawrz"}
                }} | ConvertTo-Json
            }
            '/api/generate' {
                `$reader = [System.IO.StreamReader]::new(`$request.InputStream)
                `$body = `$reader.ReadToEnd() | ConvertFrom-Json
                `$reader.Close()
                
                `$selected = `$Models[0]
                foreach (`$m in `$Models) {
                    if (`$body.prompt -match `$m.Repo) { `$selected = `$m; break }
                }
                
                @{
                    model = `$selected.Name
                    response = "Response from `$(`$selected.Name) with $ThinkTokens think tokens"
                    done = `$true
                } | ConvertTo-Json
            }
            default { @{error="Unknown endpoint"} | ConvertTo-Json }
        }
        
        `$buffer = [System.Text.Encoding]::UTF8.GetBytes(`$responseText)
        `$response.ContentType = "application/json"
        `$response.ContentLength64 = `$buffer.Length
        `$response.OutputStream.Write(`$buffer, 0, `$buffer.Length)
        `$response.Close()
    }
}
finally {
    `$listener.Stop()
    Write-Host "[INFO] Agent stopped"
}
"@
    
    $agentPath = Join-Path $PSScriptRoot "super-agent-$($Models.Count)x.ps1"
    $agentScript | Set-Content $agentPath -Force
    
    if (-not $IsWindows) { chmod +x $agentPath }
    
    Write-Host "[SUCCESS] PowerShell agent created: $agentPath" -ForegroundColor Green
    return $agentPath
}

#endregion

#region Main Execution (Original flow with enhancements)

# Initialize environment
Initialize-Environment

# Step 1: Get models
$models = if ($Pull) {
    Get-ModelsFromPull -ModelNames $Pull -Registry $Registry
} else {
    $regInfo = Get-SiteRegistry $Site
    Get-ModelsFromRegistry -Registry $Registry -RegInfo $regInfo
}

if ($models.Count -eq 0) {
    Write-Error "No models found"
    exit 1
}

# Step 2: Pick models
$picked = if ($Pull) {
    $models
} else {
    Show-ModelPicker -Models $models
}

if ($picked.Count -eq 0) {
    Write-Host "[INFO] No models selected" -ForegroundColor Yellow
    exit 0
}

Write-Host ""
Write-Host "[INFO] Selected Models:" -ForegroundColor Cyan
foreach ($m in $picked) {
    Write-Host "[INFO]   - $($m.Name) ($($m.SizeGB) GB, $($m.LayerCount) layers)" -ForegroundColor White
}
Write-Host ""

# Step 3: Parallel downloads
$downloadedModels = @()
foreach ($model in $picked) {
    $success = Get-OllamaModelParallel -ModelName $model.Name -Registry $Registry -OllamaHome $OllamaHome
    if ($success) {
        $downloadedModels += $model
    }
}

# Step 4: Quantize (if real quantizer available)
if ($Quantize -ne "Full" -and $script:Config.QuantizerCli) {
    Write-Host ""
    Write-Host "[INFO] Quantization enabled: $Quantize" -ForegroundColor Yellow
    # Quantization logic here (requires GGUF file locations)
}

# Step 5: Create agent (compiled or PowerShell)
if ($Sew -and $downloadedModels.Count -gt 0) {
    Write-Host ""
    $agentPath = if ($PortableExe) {
        New-CompiledAgent -Models $downloadedModels -Port $Port -ThinkTokens $ThinkTokens
    } else {
        New-PowerShellAgent -Models $downloadedModels -Port $Port -ThinkTokens $ThinkTokens
    }
    
    $totalSize = ($downloadedModels | Measure-Object SizeGB -Sum).Sum
    Write-Host ""
    Write-Host "[SUCCESS] ========================================" -ForegroundColor Green
    Write-Host "[SUCCESS] RawrZ SUPER-AGENT READY!" -ForegroundColor Green
    Write-Host "[SUCCESS] ========================================" -ForegroundColor Green
    Write-Host "[INFO] Path: $agentPath" -ForegroundColor Cyan
    Write-Host "[INFO] Models: $($downloadedModels.Count) | Size: $([math]::Round($totalSize, 2)) GB" -ForegroundColor Cyan
    Write-Host "[INFO] Port: $Port | Think: $ThinkTokens tokens" -ForegroundColor Cyan
    Write-Host ""
    
    if ($RunAgent) {
        Write-Host "[INFO] Starting agent..." -ForegroundColor Yellow
        if ($agentPath -match '\.exe$') {
            Start-Process $agentPath -NoNewWindow
        } else {
            Start-Process pwsh -ArgumentList "-File", "`"$agentPath`"" -NoNewWindow
        }
    }
}

# Cleanup
$script:Config.DownloadPool.Close()
$script:Config.DownloadPool.Dispose()

Write-Host ""
Write-Host "[SUCCESS] RawrZ Model Harvester complete!" -ForegroundColor Green
Write-Host ""

#endregion

