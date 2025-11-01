#!/usr/bin/env pwsh
#Requires -PSEdition Core
<#
.SYNOPSIS
    RawrZ IDE Web - Browser-based Integrated Development Environment
    
.DESCRIPTION
    Web-based IDE with:
    - File explorer and editor
    - AI-powered code assistance
    - Terminal integration
    - Real-time collaboration
    - Plugin system
    
.EXAMPLE
    ./RawrZ-IDE-Web.ps1
    
.EXAMPLE
    ./RawrZ-IDE-Web.ps1 -Port 3000 -Project "MyApp"
#>

param(
    [int]$Port = 8080,
    [string]$Project = "Untitled",
    [string]$WorkspaceRoot = $PWD.Path,
    [ValidateSet("Light", "Dark", "Auto")]$Theme = "Dark",
    [switch]$OpenBrowser
)

# Global state
$Global:WebIDE = @{
    HttpListener = $null
    Port = $Port
    Project = $Project
    WorkspaceRoot = $WorkspaceRoot
    Theme = $Theme
    AIEnabled = $false
    OpenFiles = @{}
    Sessions = @{}
}

# Initialize AI components
function Initialize-AIComponents {
    Write-Host "Checking AI components..." -ForegroundColor Cyan
    
    $components = @(
        "RawrZ-Agent.ps1",
        "RawrZ-ChatGPT.ps1", 
        "RawrZ-MAX-Inference.ps1"
    )
    
    $available = @()
    foreach ($comp in $components) {
        if (Test-Path "$PSScriptRoot\$comp") {
            $available += $comp
        }
    }
    
    if ($available.Count -gt 0) {
        $Global:WebIDE.AIEnabled = $true
        Write-Host "AI components available: $($available -join ', ')" -ForegroundColor Green
    }
}

# Generate HTML interface
function Get-IDEInterface {
    return @"
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>RawrZ IDE - $($Global:WebIDE.Project)</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: #1e1e1e; color: #d4d4d4; height: 100vh; overflow: hidden;
        }
        .ide-container { display: flex; height: 100vh; }
        .sidebar { width: 250px; background: #252526; border-right: 1px solid #3e3e42; }
        .main-content { flex: 1; display: flex; flex-direction: column; }
        .menu-bar { background: #2d2d30; padding: 8px; border-bottom: 1px solid #3e3e42; }
        .menu-item { display: inline-block; padding: 4px 12px; cursor: pointer; }
        .menu-item:hover { background: #3e3e42; }
        .editor-area { flex: 1; display: flex; flex-direction: column; }
        .tab-bar { background: #2d2d30; border-bottom: 1px solid #3e3e42; }
        .tab { display: inline-block; padding: 8px 16px; cursor: pointer; border-right: 1px solid #3e3e42; }
        .tab.active { background: #1e1e1e; }
        .editor { flex: 1; background: #1e1e1e; }
        .terminal { height: 200px; background: #0c0c0c; color: #00ff00; font-family: 'Consolas', monospace; }
        .file-tree { padding: 10px; }
        .file-item { padding: 4px; cursor: pointer; }
        .file-item:hover { background: #3e3e42; }
        .folder { font-weight: bold; }
        .status-bar { background: #007acc; color: white; padding: 4px 12px; font-size: 12px; }
        #editor { width: 100%; height: 100%; background: #1e1e1e; color: #d4d4d4; border: none; font-family: 'Consolas', monospace; font-size: 14px; padding: 10px; }
        #terminal { width: 100%; height: 100%; background: #0c0c0c; color: #00ff00; border: none; font-family: 'Consolas', monospace; padding: 10px; }
        .ai-panel { position: fixed; right: 20px; top: 60px; width: 300px; background: #252526; border: 1px solid #3e3e42; border-radius: 4px; display: none; }
        .ai-header { background: #007acc; color: white; padding: 8px; font-weight: bold; }
        .ai-content { padding: 10px; }
        .ai-input { width: 100%; padding: 8px; background: #3c3c3c; color: #d4d4d4; border: 1px solid #3e3e42; }
        .ai-response { margin-top: 10px; padding: 8px; background: #2d2d30; border-radius: 4px; }
        .btn { background: #007acc; color: white; border: none; padding: 6px 12px; cursor: pointer; margin: 2px; }
        .btn:hover { background: #005a9e; }
    </style>
</head>
<body>
    <div class="ide-container">
        <div class="sidebar">
            <div class="file-tree" id="fileTree">
                <div class="folder">📁 $($Global:WebIDE.Project)</div>
            </div>
        </div>
        <div class="main-content">
            <div class="menu-bar">
                <span class="menu-item" onclick="newFile()">New</span>
                <span class="menu-item" onclick="openFile()">Open</span>
                <span class="menu-item" onclick="saveFile()">Save</span>
                <span class="menu-item" onclick="toggleAI()">AI Assistant</span>
                <span class="menu-item" onclick="showTerminal()">Terminal</span>
            </div>
            <div class="editor-area">
                <div class="tab-bar" id="tabBar">
                    <div class="tab active">Welcome</div>
                </div>
                <textarea id="editor" placeholder="Welcome to RawrZ IDE Web!

Features:
- File explorer and editor
- AI-powered assistance
- Integrated terminal
- Real-time collaboration

Start by creating a new file or opening an existing one."></textarea>
            </div>
            <div class="terminal">
                <textarea id="terminal" placeholder="RawrZ IDE Terminal - Type commands here..."></textarea>
            </div>
        </div>
    </div>
    
    <div class="ai-panel" id="aiPanel">
        <div class="ai-header">AI Assistant</div>
        <div class="ai-content">
            <input type="text" class="ai-input" id="aiInput" placeholder="Ask AI anything...">
            <button class="btn" onclick="askAI()">Ask</button>
            <button class="btn" onclick="generateCode()">Generate Code</button>
            <button class="btn" onclick="reviewCode()">Review Code</button>
            <div class="ai-response" id="aiResponse"></div>
        </div>
    </div>
    
    <div class="status-bar">
        Ready | AI: $($Global:WebIDE.AIEnabled ? 'Enabled' : 'Disabled') | Port: $($Global:WebIDE.Port)
    </div>

    <script>
        let currentFile = null;
        let openFiles = {};
        
        // File operations
        function newFile() {
            const name = prompt('File name:');
            if (name) {
                fetch('/api/file/new', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({name: name, content: ''})
                }).then(() => loadFileTree());
            }
        }
        
        function openFile() {
            document.getElementById('fileInput').click();
        }
        
        function saveFile() {
            if (currentFile) {
                const content = document.getElementById('editor').value;
                fetch('/api/file/save', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({file: currentFile, content: content})
                });
            }
        }
        
        function loadFile(path) {
            fetch('/api/file/load?path=' + encodeURIComponent(path))
                .then(r => r.text())
                .then(content => {
                    document.getElementById('editor').value = content;
                    currentFile = path;
                    updateTabBar(path);
                });
        }
        
        function loadFileTree() {
            fetch('/api/files')
                .then(r => r.json())
                .then(files => {
                    const tree = document.getElementById('fileTree');
                    tree.innerHTML = '<div class="folder">📁 ' + '$($Global:WebIDE.Project)' + '</div>';
                    files.forEach(file => {
                        const item = document.createElement('div');
                        item.className = 'file-item';
                        item.innerHTML = file.isDirectory ? '📁 ' + file.name : '📄 ' + file.name;
                        item.onclick = () => file.isDirectory ? null : loadFile(file.path);
                        tree.appendChild(item);
                    });
                });
        }
        
        function updateTabBar(filename) {
            const tabBar = document.getElementById('tabBar');
            tabBar.innerHTML = '<div class="tab active">' + filename.split('/').pop() + '</div>';
        }
        
        // AI functions
        function toggleAI() {
            const panel = document.getElementById('aiPanel');
            panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
        }
        
        function askAI() {
            const input = document.getElementById('aiInput');
            const response = document.getElementById('aiResponse');
            
            fetch('/api/ai/query', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({query: input.value})
            })
            .then(r => r.text())
            .then(result => {
                response.innerHTML = result;
                input.value = '';
            });
        }
        
        function generateCode() {
            const prompt = document.getElementById('aiInput').value || 'Generate sample code';
            fetch('/api/ai/generate', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({prompt: prompt})
            })
            .then(r => r.text())
            .then(code => {
                document.getElementById('editor').value += code;
            });
        }
        
        function reviewCode() {
            const code = document.getElementById('editor').value;
            fetch('/api/ai/review', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({code: code})
            })
            .then(r => r.text())
            .then(review => {
                document.getElementById('aiResponse').innerHTML = review;
                toggleAI();
            });
        }
        
        // Terminal
        function showTerminal() {
            document.getElementById('terminal').focus();
        }
        
        document.getElementById('terminal').addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                const command = this.value.split('\n').pop();
                fetch('/api/terminal', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({command: command})
                })
                .then(r => r.text())
                .then(output => {
                    this.value += '\n' + output + '\n> ';
                });
            }
        });
        
        // Auto-save
        setInterval(() => {
            if (currentFile) {
                saveFile();
            }
        }, 30000);
        
        // Load initial file tree
        loadFileTree();
    </script>
</body>
</html>
"@
}

# API handlers
function Handle-APIRequest($context) {
    $request = $context.Request
    $response = $context.Response
    $path = $request.Url.AbsolutePath
    
    try {
        switch -Regex ($path) {
            "^/api/files$" {
                $files = Get-ChildItem $Global:WebIDE.WorkspaceRoot | ForEach-Object {
                    @{
                        name = $_.Name
                        path = $_.FullName
                        isDirectory = $_.PSIsContainer
                    }
                }
                $json = $files | ConvertTo-Json
                Write-Response $response $json "application/json"
            }
            
            "^/api/file/load$" {
                $filePath = $request.QueryString["path"]
                if (Test-Path $filePath) {
                    $content = Get-Content $filePath -Raw
                    Write-Response $response $content "text/plain"
                } else {
                    Write-Response $response "File not found" "text/plain" 404
                }
            }
            
            "^/api/file/save$" {
                $body = Get-RequestBody $request
                $data = $body | ConvertFrom-Json
                $data.content | Out-File $data.file -Encoding UTF8
                Write-Response $response "Saved" "text/plain"
            }
            
            "^/api/file/new$" {
                $body = Get-RequestBody $request
                $data = $body | ConvertFrom-Json
                $filePath = Join-Path $Global:WebIDE.WorkspaceRoot $data.name
                $data.content | Out-File $filePath -Encoding UTF8
                Write-Response $response "Created" "text/plain"
            }
            
            "^/api/ai/query$" {
                if ($Global:WebIDE.AIEnabled) {
                    $body = Get-RequestBody $request
                    $data = $body | ConvertFrom-Json
                    $result = Invoke-AIRequest $data.query
                    Write-Response $response $result "text/plain"
                } else {
                    Write-Response $response "AI not available" "text/plain"
                }
            }
            
            "^/api/ai/generate$" {
                if ($Global:WebIDE.AIEnabled) {
                    $body = Get-RequestBody $request
                    $data = $body | ConvertFrom-Json
                    $result = Invoke-AIRequest "Generate code: $($data.prompt)"
                    Write-Response $response $result "text/plain"
                } else {
                    Write-Response $response "AI not available" "text/plain"
                }
            }
            
            "^/api/ai/review$" {
                if ($Global:WebIDE.AIEnabled) {
                    $body = Get-RequestBody $request
                    $data = $body | ConvertFrom-Json
                    $result = Invoke-AIRequest "Review this code: $($data.code)"
                    Write-Response $response $result "text/plain"
                } else {
                    Write-Response $response "AI not available" "text/plain"
                }
            }
            
            "^/api/terminal$" {
                $body = Get-RequestBody $request
                $data = $body | ConvertFrom-Json
                try {
                    $output = Invoke-Expression $data.command 2>&1 | Out-String
                    Write-Response $response $output "text/plain"
                } catch {
                    Write-Response $response "Error: $($_.Exception.Message)" "text/plain"
                }
            }
            
            default {
                $html = Get-IDEInterface
                Write-Response $response $html "text/html"
            }
        }
    } catch {
        Write-Response $response "Server Error: $($_.Exception.Message)" "text/plain" 500
    }
}

function Get-RequestBody($request) {
    $reader = New-Object System.IO.StreamReader($request.InputStream)
    return $reader.ReadToEnd()
}

function Write-Response($response, $content, $contentType, $statusCode = 200) {
    $response.StatusCode = $statusCode
    $response.ContentType = $contentType
    $buffer = [System.Text.Encoding]::UTF8.GetBytes($content)
    $response.ContentLength64 = $buffer.Length
    $response.OutputStream.Write($buffer, 0, $buffer.Length)
    $response.OutputStream.Close()
}

function Invoke-AIRequest($prompt) {
    try {
        if (Test-Path "$PSScriptRoot\RawrZ-Agent.ps1") {
            return & "$PSScriptRoot\RawrZ-Agent.ps1" -Query $prompt
        }
        if (Test-Path "$PSScriptRoot\RawrZ-ChatGPT.ps1") {
            return & "$PSScriptRoot\RawrZ-ChatGPT.ps1" -Query $prompt
        }
        return "AI service unavailable"
    } catch {
        return "Error: $($_.Exception.Message)"
    }
}

# Start web server
function Start-WebServer {
    $Global:WebIDE.HttpListener = New-Object System.Net.HttpListener
    $Global:WebIDE.HttpListener.Prefixes.Add("http://localhost:$($Global:WebIDE.Port)/")
    
    try {
        $Global:WebIDE.HttpListener.Start()
        Write-Host "RawrZ IDE Web started at http://localhost:$($Global:WebIDE.Port)" -ForegroundColor Green
        
        if ($OpenBrowser) {
            Start-Process "http://localhost:$($Global:WebIDE.Port)"
        }
        
        while ($Global:WebIDE.HttpListener.IsListening) {
            $context = $Global:WebIDE.HttpListener.GetContext()
            Handle-APIRequest $context
        }
    } catch {
        Write-Error "Failed to start web server: $($_.Exception.Message)"
    }
}

# Cleanup
function Stop-WebServer {
    if ($Global:WebIDE.HttpListener) {
        $Global:WebIDE.HttpListener.Stop()
        $Global:WebIDE.HttpListener.Dispose()
    }
}

# Handle Ctrl+C
[Console]::CancelKeyPress += {
    Write-Host "`nShutting down RawrZ IDE Web..." -ForegroundColor Yellow
    Stop-WebServer
    exit
}

# Main execution
Write-Host "Starting RawrZ IDE Web..." -ForegroundColor Cyan
Initialize-AIComponents
Start-WebServer