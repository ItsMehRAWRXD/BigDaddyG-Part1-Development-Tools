#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    RawrZ-IDE-Complete - Full-Featured Autonomous IDE
    
.DESCRIPTION
    Complete IDE integrating:
    - 36-language compiler ecosystem
    - Autonomous AI agents (Cursor + Amazon Q)
    - Real-time monitoring dashboard
    - GGUF inference engine
    - Glassquill web UI
    - Quill.exe chameleon text
    - Self-healing toolchain
    
    Rivals VS Code and JetBrains with 100% offline capability!
    
.EXAMPLE
    .\RawrZ-IDE-Complete.ps1
    
.EXAMPLE
    .\RawrZ-IDE-Complete.ps1 -Port 3003 -EnableAI -StartCluster
#>

param(
    [int]$Port = 3003,                    # Main IDE port
    [int]$APIPort = 3004,                 # Backend API port
    [int]$AIPort = 11437,                 # AI brain port
    [string]$WorkspaceRoot = $PSScriptRoot,
    [switch]$EnableAI,                    # Start AI brains
    [switch]$StartCluster,                # Start 5-model cluster
    [switch]$QuickStart,                  # Skip AI, use offline mode
    [switch]$InstallExtensions,           # Install Cursor/Amazon Q extensions
    [switch]$DevMode,                     # Enable debug logging
    [string]$Theme = 'dark'               # dark/light/chameleon
)

$ErrorActionPreference = 'Stop'
$Global:IDE = @{
    Name = "RawrZ IDE"
    Version = "1.0.0"
    Status = "Initializing..."
    Components = @{}
    Ports = @{
        IDE = $Port
        API = $APIPort
        AI = $AIPort
    }
}

# ============================================================================
# STARTUP BANNER
# ============================================================================

function Show-StartupBanner {
    Clear-Host
    Write-Host @"

╔═══════════════════════════════════════════════════════════════════════════╗
║                                                                           ║
║                      ██████╗  █████╗ ██╗    ██╗██████╗ ███████╗          ║
║                      ██╔══██╗██╔══██╗██║    ██║██╔══██╗╚══███╔╝          ║
║                      ██████╔╝███████║██║ █╗ ██║██████╔╝  ███╔╝           ║
║                      ██╔══██╗██╔══██║██║███╗██║██╔══██╗ ███╔╝            ║
║                      ██║  ██║██║  ██║╚███╔███╔╝██║  ██║███████╗          ║
║                      ╚═╝  ╚═╝╚═╝  ╚═╝ ╚══╝╚══╝ ╚═╝  ╚═╝╚══════╝          ║
║                                                                           ║
║              Complete Autonomous Development Environment                  ║
║                    36 Languages • AI-Powered • Offline                   ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

    Write-Host "[BOOT] RawrZ IDE v$($Global:IDE.Version) starting..." -ForegroundColor Yellow
    Write-Host ""
}

# ============================================================================
# COMPONENT INITIALIZATION
# ============================================================================

function Initialize-IDEComponents {
    Write-Host "[INIT] Loading IDE components..." -ForegroundColor Cyan
    
    $components = @(
        @{Name='Compiler Registry'; File='Compiler-Registry.json'; Required=$true},
        @{Name='Universal Compilers'; Pattern='Pure-*-Compiler.ps1'; Required=$true},
        @{Name='RawrZ Agent'; File='RawrZ-Agent.ps1'; Required=$true},
        @{Name='Agent Injector'; File='RawrZ-AgentInjector.ps1'; Required=$true},
        @{Name='ChatGPT Bridge'; File='RawrZ-ChatGPT.ps1'; Required=$true},
        @{Name='MAX Downloader'; File='RawrZ-MAX-Downloader.ps1'; Required=$false},
        @{Name='MAX Inference'; File='RawrZ-MAX-Inference.ps1'; Required=$false},
        @{Name='MAX Cluster'; File='RawrZ-MAX-Cluster.ps1'; Required=$false},
        @{Name='Glassquill UI'; File='cursor-multi-ai-extension/glassquill/Glassquill-IDE.html'; Required=$true},
        @{Name='Dashboard'; File='Show-RawrZ-Dashboard.ps1'; Required=$false}
    )
    
    $loaded = 0
    $total = $components.Count
    
    foreach ($comp in $components) {
        $status = if ($comp.File) {
            Test-Path (Join-Path $WorkspaceRoot $comp.File)
        } elseif ($comp.Pattern) {
            (Get-ChildItem -Path $WorkspaceRoot -Filter $comp.Pattern).Count -gt 0
        } else {
            $false
        }
        
        $Global:IDE.Components[$comp.Name] = @{
            Loaded = $status
            Required = $comp.Required
            Path = if ($comp.File) { Join-Path $WorkspaceRoot $comp.File } else { $null }
        }
        
        if ($status) {
            Write-Host "  [OK] $($comp.Name)" -ForegroundColor Green
            $loaded++
        } elseif ($comp.Required) {
            Write-Host "  [FAIL] $($comp.Name) - REQUIRED!" -ForegroundColor Red
            throw "Missing required component: $($comp.Name)"
        } else {
            Write-Host "  [SKIP] $($comp.Name) - Optional" -ForegroundColor Yellow
        }
    }
    
    Write-Host ""
    Write-Host "[INIT] Loaded $loaded/$total components" -ForegroundColor Green
    Write-Host ""
}

# ============================================================================
# AI BRAIN ORCHESTRATION
# ============================================================================

function Start-AIBrains {
    param([switch]$ClusterMode)
    
    Write-Host "[AI] Starting AI brain architecture..." -ForegroundColor Cyan
    
    if ($ClusterMode) {
        Write-Host "[AI] Launching 5-model cluster (this may take a moment)..." -ForegroundColor Yellow
        
        # Check if models exist
        $modelsDir = Join-Path $WorkspaceRoot "max-cluster"
        if (-not (Test-Path $modelsDir)) {
            Write-Host "[AI] No models found. Downloading required models..." -ForegroundColor Yellow
            Write-Host "[AI] This is a one-time setup (may take 15-20 minutes for all 5 models)" -ForegroundColor Gray
            
            & (Join-Path $WorkspaceRoot "RawrZ-MAX-Cluster.ps1") -Pull
        }
        
        # Start cluster
        Start-Job -Name "MAX-Cluster" -ScriptBlock {
            param($Script, $Port)
            & $Script -Serve -ClusterPort $Port
        } -ArgumentList (Join-Path $WorkspaceRoot "RawrZ-MAX-Cluster.ps1"), 11439 | Out-Null
        
        Write-Host "[AI] Cluster starting on port 11439..." -ForegroundColor Green
        $Global:IDE.AIEndpoint = "http://localhost:11439"
        
    } else {
        # Single model mode
        Write-Host "[AI] Starting single MAX inference server..." -ForegroundColor Yellow
        
        $model = "llama3.2:3b-q4_0"
        $modelPath = Join-Path $WorkspaceRoot "models\$model.gguf"
        
        if (-not (Test-Path $modelPath)) {
            Write-Host "[AI] Model not found. Download it with:" -ForegroundColor Yellow
            Write-Host "    .\RawrZ-MAX-Downloader.ps1 -Model $model" -ForegroundColor Gray
            Write-Host "[AI] Falling back to ChatGPT bridge (scripted mode)..." -ForegroundColor Cyan
            
            Start-Job -Name "ChatGPT-Bridge" -ScriptBlock {
                param($Script, $Port)
                & $Script -Serve -Port $Port
            } -ArgumentList (Join-Path $WorkspaceRoot "RawrZ-ChatGPT.ps1"), $AIPort | Out-Null
            
            $Global:IDE.AIEndpoint = "http://localhost:$AIPort"
            Write-Host "[AI] ChatGPT bridge started on port $AIPort (scripted fallback mode)" -ForegroundColor Green
        } else {
            Start-Job -Name "MAX-Inference" -ScriptBlock {
                param($Script, $Model, $Port)
                & $Script -Serve -Model $Model -Port $Port
            } -ArgumentList (Join-Path $WorkspaceRoot "RawrZ-MAX-Inference.ps1"), $model, $AIPort | Out-Null
            
            $Global:IDE.AIEndpoint = "http://localhost:$AIPort"
            Write-Host "[AI] MAX inference started on port $AIPort" -ForegroundColor Green
        }
    }
    
    # Wait for AI to be ready
    Write-Host "[AI] Waiting for AI brain to be ready..." -ForegroundColor Gray
    $timeout = 30
    $elapsed = 0
    while ($elapsed -lt $timeout) {
        try {
            $health = Invoke-RestMethod -Uri "$($Global:IDE.AIEndpoint -replace '/api/chat','')/health" -TimeoutSec 1 -ErrorAction Stop
            if ($health.status -eq 'ok') {
                Write-Host "[AI] Brain online and ready!" -ForegroundColor Green
                break
            }
        } catch {
            Start-Sleep -Seconds 1
            $elapsed++
        }
    }
    
    if ($elapsed -ge $timeout) {
        Write-Warning "[AI] Brain failed to start within timeout. Continuing in offline mode..."
        $Global:IDE.AIEndpoint = $null
    }
    
    Write-Host ""
}

# ============================================================================
# BACKEND REST API
# ============================================================================

function Start-IDEBackend {
    Write-Host "[API] Starting IDE backend on port $APIPort..." -ForegroundColor Cyan
    
    # Test if port is available
    $portAvailable = $true
    try {
        $tcpClient = New-Object System.Net.Sockets.TcpClient
        $tcpClient.Connect("localhost", $APIPort)
        $tcpClient.Close()
        $portAvailable = $false
    } catch {
        # Port is available
        $portAvailable = $true
    }
    
    if (-not $portAvailable) {
        Write-Warning "[API] Port $APIPort is already in use. Trying localhost binding..."
    }
    
    $listener = [System.Net.HttpListener]::new()
    
    # Try localhost first (doesn't require admin)
    $listener.Prefixes.Add("http://localhost:$APIPort/")
    
    try {
        $listener.Start()
        Write-Host "[API] Backend listening on http://localhost:$APIPort" -ForegroundColor Green
    } catch {
        Write-Warning "[API] Failed to start backend on port $APIPort"
        Write-Warning "[API] Error: $($_.Exception.Message)"
        Write-Host "[API] IDE will run without REST API (web UI only)" -ForegroundColor Yellow
        return
    }
    
    # Register backend job
    $Global:IDE.BackendJob = Start-Job -Name "IDE-Backend" -ScriptBlock {
        param($Port, $WorkspaceRoot, $AIEndpoint)
        
        $listener = [System.Net.HttpListener]::new()
        $listener.Prefixes.Add("http://localhost:$Port/")
        $listener.Start()
        
        while ($listener.IsListening) {
            $ctx = $listener.GetContext()
            $req = $ctx.Request
            $resp = $ctx.Response
            $resp.Headers.Add('Access-Control-Allow-Origin', '*')
            $resp.Headers.Add('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
            $resp.Headers.Add('Access-Control-Allow-Headers', 'Content-Type')
            
            try {
                # OPTIONS preflight
                if ($req.HttpMethod -eq 'OPTIONS') {
                    $resp.StatusCode = 200
                    $resp.Close()
                    continue
                }
                
                # GET /api/status
                if ($req.HttpMethod -eq 'GET' -and $req.RawUrl -eq '/api/status') {
                    $status = @{
                        ide = @{
                            name = "RawrZ IDE"
                            version = "1.0.0"
                            uptime = [Math]::Round(((Get-Date) - $Global:StartTime).TotalSeconds, 0)
                        }
                        compilers = @{
                            available = (Get-ChildItem "$WorkspaceRoot\Pure-*-Compiler.ps1").Count
                            languages = @('C','C++','C#','Go','Rust','Python','JavaScript','TypeScript','Java','Kotlin','Swift','PHP','Ruby','Perl','R','Julia','Scala','Haskell','OCaml','F#','Dart','Zig','Nim','Crystal','Elixir','Erlang','Lua','Bash','PowerShell','Assembly','LLVM','SQL','HTML','CSS','Markdown','JSON')
                        }
                        ai = @{
                            enabled = $null -ne $AIEndpoint
                            endpoint = $AIEndpoint
                            status = if ($AIEndpoint) { "online" } else { "offline" }
                        }
                        agents = @{
                            injected = (Get-ChildItem "$WorkspaceRoot\*.Agent.ps1" -ErrorAction SilentlyContinue).Count
                        }
                    } | ConvertTo-Json -Depth 10
                    
                    $resp.ContentType = 'application/json'
                    [byte[]]$buf = [System.Text.Encoding]::UTF8.GetBytes($status)
                    $resp.OutputStream.Write($buf, 0, $buf.Length)
                    $resp.Close()
                }
                
                # POST /api/compile
                elseif ($req.HttpMethod -eq 'POST' -and $req.RawUrl -eq '/api/compile') {
                    $reader = [System.IO.StreamReader]::new($req.InputStream)
                    $body = $reader.ReadToEnd() | ConvertFrom-Json
                    $reader.Close()
                    
                    $language = $body.language
                    $code = $body.code
                    $filename = $body.filename
                    
                    # Find compiler
                    $compiler = Get-ChildItem "$WorkspaceRoot\Pure-$language-Compiler.ps1" -ErrorAction SilentlyContinue
                    
                    if ($compiler) {
                        # Save temp file
                        $tempFile = Join-Path $WorkspaceRoot "temp_$([DateTimeOffset]::Now.ToUnixTimeMilliseconds())$($body.extension)"
                        Set-Content -Path $tempFile -Value $code
                        
                        # Compile
                        try {
                            $output = & $compiler.FullName -InputFile $tempFile 2>&1 | Out-String
                            $exitCode = $LASTEXITCODE
                            
                            $result = @{
                                success = $exitCode -eq 0
                                output = $output
                                exitCode = $exitCode
                                compiler = $compiler.Name
                            } | ConvertTo-Json
                            
                            $resp.ContentType = 'application/json'
                            [byte[]]$buf = [System.Text.Encoding]::UTF8.GetBytes($result)
                            $resp.OutputStream.Write($buf, 0, $buf.Length)
                        } catch {
                            $error = @{
                                success = $false
                                error = $_.Exception.Message
                            } | ConvertTo-Json
                            
                            $resp.StatusCode = 500
                            $resp.ContentType = 'application/json'
                            [byte[]]$buf = [System.Text.Encoding]::UTF8.GetBytes($error)
                            $resp.OutputStream.Write($buf, 0, $buf.Length)
                        }
                        
                        # Cleanup
                        if (Test-Path $tempFile) {
                            Remove-Item $tempFile -Force
                        }
                    } else {
                        $error = @{
                            success = $false
                            error = "Compiler not found for language: $language"
                        } | ConvertTo-Json
                        
                        $resp.StatusCode = 404
                        $resp.ContentType = 'application/json'
                        [byte[]]$buf = [System.Text.Encoding]::UTF8.GetBytes($error)
                        $resp.OutputStream.Write($buf, 0, $buf.Length)
                    }
                    
                    $resp.Close()
                }
                
                # POST /api/ai/complete
                elseif ($req.HttpMethod -eq 'POST' -and $req.RawUrl -eq '/api/ai/complete') {
                    if ($AIEndpoint) {
                        $reader = [System.IO.StreamReader]::new($req.InputStream)
                        $body = $reader.ReadToEnd()
                        $reader.Close()
                        
                        # Forward to AI
                        $aiResp = Invoke-RestMethod -Uri "$AIEndpoint/api/chat" -Method Post -Body $body -ContentType 'application/json'
                        $json = $aiResp | ConvertTo-Json -Depth 10
                        
                        $resp.ContentType = 'application/json'
                        [byte[]]$buf = [System.Text.Encoding]::UTF8.GetBytes($json)
                        $resp.OutputStream.Write($buf, 0, $buf.Length)
                    } else {
                        $error = @{
                            error = "AI not enabled"
                            message = "Start IDE with -EnableAI flag"
                        } | ConvertTo-Json
                        
                        $resp.StatusCode = 503
                        $resp.ContentType = 'application/json'
                        [byte[]]$buf = [System.Text.Encoding]::UTF8.GetBytes($error)
                        $resp.OutputStream.Write($buf, 0, $buf.Length)
                    }
                    
                    $resp.Close()
                }
                
                # GET /api/languages
                elseif ($req.HttpMethod -eq 'GET' -and $req.RawUrl -eq '/api/languages') {
                    $languages = @(
                        @{id='c';name='C';extension='.c'},
                        @{id='cpp';name='C++';extension='.cpp'},
                        @{id='csharp';name='C#';extension='.cs'},
                        @{id='go';name='Go';extension='.go'},
                        @{id='rust';name='Rust';extension='.rs'},
                        @{id='python';name='Python';extension='.py'},
                        @{id='javascript';name='JavaScript';extension='.js'},
                        @{id='typescript';name='TypeScript';extension='.ts'},
                        @{id='java';name='Java';extension='.java'},
                        @{id='kotlin';name='Kotlin';extension='.kt'},
                        @{id='swift';name='Swift';extension='.swift'},
                        @{id='php';name='PHP';extension='.php'},
                        @{id='ruby';name='Ruby';extension='.rb'},
                        @{id='julia';name='Julia';extension='.jl'},
                        @{id='scala';name='Scala';extension='.scala'}
                    ) | ConvertTo-Json
                    
                    $resp.ContentType = 'application/json'
                    [byte[]]$buf = [System.Text.Encoding]::UTF8.GetBytes($languages)
                    $resp.OutputStream.Write($buf, 0, $buf.Length)
                    $resp.Close()
                }
                
                else {
                    $resp.StatusCode = 404
                    $resp.Close()
                }
                
            } catch {
                Write-Host "[ERROR] $($_.Exception.Message)" -ForegroundColor Red
                try { $resp.StatusCode = 500; $resp.Close() } catch {}
            }
        }
    } -ArgumentList $APIPort, $WorkspaceRoot, $Global:IDE.AIEndpoint
    
    Write-Host ""
}

# ============================================================================
# WEB UI SERVER
# ============================================================================

function Start-WebUI {
    Write-Host "[UI] Starting Glassquill web interface on port $Port..." -ForegroundColor Cyan
    
    $htmlPath = Join-Path $WorkspaceRoot "cursor-multi-ai-extension\glassquill\Glassquill-IDE.html"
    
    if (-not (Test-Path $htmlPath)) {
        Write-Warning "[UI] Glassquill-IDE.html not found. Creating minimal UI..."
        New-Item -ItemType Directory -Force -Path (Split-Path $htmlPath -Parent) | Out-Null
        
        # Create minimal IDE UI
        $minimalUI = @'
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>RawrZ IDE</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', sans-serif; background: #1e1e1e; color: #d4d4d4; height: 100vh; display: flex; flex-direction: column; }
        .header { background: #2d2d30; padding: 10px 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #007acc; }
        .title { font-size: 20px; font-weight: bold; color: #007acc; }
        .status { font-size: 12px; color: #858585; }
        .main { display: flex; flex: 1; overflow: hidden; }
        .sidebar { width: 250px; background: #252526; border-right: 1px solid #3e3e42; padding: 10px; overflow-y: auto; }
        .editor-area { flex: 1; display: flex; flex-direction: column; }
        .toolbar { background: #2d2d30; padding: 10px; border-bottom: 1px solid #3e3e42; display: flex; gap: 10px; }
        .btn { background: #0e639c; color: white; border: none; padding: 8px 16px; border-radius: 3px; cursor: pointer; font-size: 13px; }
        .btn:hover { background: #1177bb; }
        .editor { flex: 1; padding: 20px; overflow: auto; }
        textarea { width: 100%; height: 100%; background: #1e1e1e; color: #d4d4d4; border: 1px solid #3e3e42; padding: 15px; font-family: 'Consolas', monospace; font-size: 14px; resize: none; }
        .output { background: #1e1e1e; border-top: 1px solid #3e3e42; padding: 15px; max-height: 200px; overflow-y: auto; font-family: 'Consolas', monospace; font-size: 12px; }
        .lang-btn { background: #3e3e42; color: #d4d4d4; border: none; padding: 6px 12px; margin: 5px 5px 5px 0; cursor: pointer; border-radius: 3px; font-size: 12px; }
        .lang-btn:hover { background: #505050; }
        .lang-btn.active { background: #007acc; color: white; }
    </style>
</head>
<body>
    <div class="header">
        <div class="title">⚡ RawrZ IDE - Complete Autonomous Environment</div>
        <div class="status" id="status">Initializing...</div>
    </div>
    <div class="main">
        <div class="sidebar">
            <h3 style="margin-bottom: 10px; color: #007acc;">Languages (36)</h3>
            <div id="languages"></div>
        </div>
        <div class="editor-area">
            <div class="toolbar">
                <button class="btn" onclick="compile()">▶ Compile & Run</button>
                <button class="btn" onclick="askAI()">🤖 Ask AI</button>
                <button class="btn" onclick="clearEditor()">🗑️ Clear</button>
            </div>
            <div class="editor">
                <textarea id="code" placeholder="Write your code here...">console.log('Hello from RawrZ IDE!');</textarea>
            </div>
            <div class="output" id="output">Ready. Select a language and start coding!</div>
        </div>
    </div>
    <script>
        const API_URL = 'http://localhost:3004';
        let currentLang = 'javascript';
        
        const languages = [
            {id:'javascript',name:'JavaScript',ext:'.js'},
            {id:'typescript',name:'TypeScript',ext:'.ts'},
            {id:'python',name:'Python',ext:'.py'},
            {id:'rust',name:'Rust',ext:'.rs'},
            {id:'go',name:'Go',ext:'.go'},
            {id:'c',name:'C',ext:'.c'},
            {id:'cpp',name:'C++',ext:'.cpp'},
            {id:'csharp',name:'C#',ext:'.cs'},
            {id:'java',name:'Java',ext:'.java'},
            {id:'julia',name:'Julia',ext:'.jl'},
            {id:'ruby',name:'Ruby',ext:'.rb'},
            {id:'php',name:'PHP',ext:'.php'}
        ];
        
        // Render language buttons
        const langContainer = document.getElementById('languages');
        languages.forEach(lang => {
            const btn = document.createElement('button');
            btn.className = 'lang-btn' + (lang.id === currentLang ? ' active' : '');
            btn.textContent = lang.name;
            btn.onclick = () => selectLanguage(lang.id);
            langContainer.appendChild(btn);
        });
        
        function selectLanguage(lang) {
            currentLang = lang;
            document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
            event.target.classList.add('active');
            log(`Selected language: ${lang}`);
        }
        
        async function compile() {
            const code = document.getElementById('code').value;
            log(`[COMPILE] Compiling ${currentLang}...`);
            
            try {
                const resp = await fetch(`${API_URL}/api/compile`, {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({
                        language: currentLang,
                        code: code,
                        filename: `untitled${languages.find(l=>l.id===currentLang).ext}`
                    })
                });
                
                const result = await resp.json();
                if (result.success) {
                    log(`[SUCCESS] Compilation complete!\n${result.output}`);
                } else {
                    log(`[ERROR] Compilation failed:\n${result.output || result.error}`);
                }
            } catch (err) {
                log(`[ERROR] ${err.message}`);
            }
        }
        
        async function askAI() {
            const code = document.getElementById('code').value;
            log(`[AI] Analyzing code...`);
            
            try {
                const resp = await fetch(`${API_URL}/api/ai/complete`, {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({
                        messages: [{
                            role: 'user',
                            content: `Analyze this ${currentLang} code and provide suggestions:\n\n${code}`
                        }]
                    })
                });
                
                const result = await resp.json();
                if (result.message) {
                    log(`[AI] ${result.message.content}`);
                } else {
                    log(`[AI] ${result.error || 'AI not available'}`);
                }
            } catch (err) {
                log(`[ERROR] ${err.message}`);
            }
        }
        
        function clearEditor() {
            document.getElementById('code').value = '';
            log('Editor cleared.');
        }
        
        function log(msg) {
            document.getElementById('output').textContent = msg;
        }
        
        // Check status
        async function checkStatus() {
            try {
                const resp = await fetch(`${API_URL}/api/status`);
                const status = await resp.json();
                document.getElementById('status').textContent = 
                    `✓ ${status.compilers.available} compilers | AI: ${status.ai.status}`;
            } catch {
                document.getElementById('status').textContent = '⚠ Backend offline';
            }
        }
        
        checkStatus();
        setInterval(checkStatus, 10000);
    </script>
</body>
</html>
'@
        
        Set-Content -Path $htmlPath -Value $minimalUI
    }
    
    # Start HTTP server for UI
    $Global:IDE.UIJob = Start-Job -Name "IDE-WebUI" -ScriptBlock {
        param($Port, $HtmlPath)
        
        $listener = [System.Net.HttpListener]::new()
        $listener.Prefixes.Add("http://localhost:$Port/")
        $listener.Start()
        
        while ($listener.IsListening) {
            $ctx = $listener.GetContext()
            $req = $ctx.Request
            $resp = $ctx.Response
            
            if ($req.RawUrl -eq '/' -or $req.RawUrl -eq '/index.html') {
                $html = Get-Content $HtmlPath -Raw
                $resp.ContentType = 'text/html'
                [byte[]]$buf = [System.Text.Encoding]::UTF8.GetBytes($html)
                $resp.OutputStream.Write($buf, 0, $buf.Length)
            } else {
                $resp.StatusCode = 404
            }
            
            $resp.Close()
        }
    } -ArgumentList $Port, $htmlPath
    
    Write-Host "[UI] Web interface ready at http://localhost:$Port" -ForegroundColor Green
    Write-Host ""
}

# ============================================================================
# EXTENSION INSTALLATION
# ============================================================================

function Install-IDEExtensions {
    Write-Host "[EXT] Installing IDE extensions..." -ForegroundColor Cyan
    
    # Install for VS Code (Cursor)
    if (Get-Command code -ErrorAction SilentlyContinue) {
        Write-Host "[EXT] Installing Cursor extensions..." -ForegroundColor Yellow
        
        $cursorExtensions = @(
            'ms-vscode.powershell',
            'ms-python.python',
            'rust-lang.rust-analyzer',
            'golang.go'
        )
        
        foreach ($ext in $cursorExtensions) {
            try {
                code --install-extension $ext --force 2>&1 | Out-Null
                Write-Host "  [OK] $ext" -ForegroundColor Green
            } catch {
                Write-Host "  [SKIP] $ext - failed" -ForegroundColor Yellow
            }
        }
    }
    
    # Amazon Q integration
    Write-Host "[EXT] Amazon Q integration available via REST API on port $APIPort" -ForegroundColor Green
    Write-Host ""
}

# ============================================================================
# CLEANUP HANDLER
# ============================================================================

function Stop-IDE {
    Write-Host ""
    Write-Host "[SHUTDOWN] Stopping RawrZ IDE..." -ForegroundColor Yellow
    
    # Stop all jobs
    Get-Job | Where-Object { $_.Name -like "*IDE*" -or $_.Name -like "*MAX*" -or $_.Name -like "*ChatGPT*" } | ForEach-Object {
        Write-Host "  Stopping $($_.Name)..." -ForegroundColor Gray
        Stop-Job -Id $_.Id
        Remove-Job -Id $_.Id
    }
    
    Write-Host "[SHUTDOWN] IDE stopped. Goodbye!" -ForegroundColor Green
    exit 0
}

# ============================================================================
# MAIN EXECUTION
# ============================================================================

$Global:StartTime = Get-Date

# Show banner
Show-StartupBanner

# Initialize components
Initialize-IDEComponents

# Inject agentic layer if not already done
if ((Get-ChildItem "$WorkspaceRoot\*.Agent.ps1" -ErrorAction SilentlyContinue).Count -eq 0) {
    Write-Host "[AGENT] Injecting agentic layer..." -ForegroundColor Cyan
    try {
        & (Join-Path $WorkspaceRoot "RawrZ-AgentInjector.ps1") -ErrorAction Stop 2>&1 | Out-Null
        Write-Host "[AGENT] Agentic layer injected successfully" -ForegroundColor Green
    } catch {
        Write-Host "[AGENT] Agentic injection skipped (optional feature)" -ForegroundColor Yellow
    }
    Write-Host ""
}

# Start AI brains if requested
if ($EnableAI -or $StartCluster) {
    Start-AIBrains -ClusterMode:$StartCluster
}

# Install extensions if requested
if ($InstallExtensions) {
    Install-IDEExtensions
}

# Start backend API
Start-IDEBackend

# Wait for backend to be ready
Start-Sleep -Seconds 2

# Start web UI
Start-WebUI

# Final status
Write-Host @"
╔═══════════════════════════════════════════════════════════════════════════╗
║                                                                           ║
║                      🎉 RAWRZ IDE IS READY! 🎉                            ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Green

Write-Host "[INFO] Web IDE:     http://localhost:$Port" -ForegroundColor Cyan
Write-Host "[INFO] API Backend: http://localhost:$APIPort" -ForegroundColor Cyan

if ($Global:IDE.AIEndpoint) {
    Write-Host "[INFO] AI Brain:    $($Global:IDE.AIEndpoint)" -ForegroundColor Cyan
} else {
    Write-Host "[INFO] AI Brain:    Offline (scripted fallback mode)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "[READY] Press Ctrl+C to stop the IDE" -ForegroundColor Gray
Write-Host ""

# Register cleanup handler
$null = Register-EngineEvent -SourceIdentifier PowerShell.Exiting -Action { Stop-IDE }

# Keep alive
try {
    while ($true) {
        Start-Sleep -Seconds 1
    }
} catch {
    Stop-IDE
}

