const { app, BrowserWindow, Menu, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn, exec } = require('child_process');
const ExtensionManager = require('./extension-manager-simple');

// GPU/CPU Load Balancing - Must be called BEFORE app.ready
if (process.env.FORCE_CPU_RENDERING === 'true' || process.argv.includes('--disable-gpu')) {
  console.log('[GPU] Force CPU rendering mode enabled');
  app.disableHardwareAcceleration();
}

// Add additional GPU stability flags
app.commandLine.appendSwitch('--disable-gpu-sandbox');
app.commandLine.appendSwitch('--disable-software-rasterizer');
app.commandLine.appendSwitch('--ignore-gpu-blacklist');
app.commandLine.appendSwitch('--disable-dev-shm-usage');
app.commandLine.appendSwitch('--no-sandbox');
app.commandLine.appendSwitch('--disable-web-security');
app.commandLine.appendSwitch('--disable-features=VizDisplayCompositor');

// Preemptively disable hardware acceleration to prevent crashes
app.disableHardwareAcceleration();
console.log('[GPU] Hardware acceleration disabled for stability');

// Global error handlers
process.on('uncaughtException', (error) => {
  console.error('[FATAL] Uncaught Exception:', error);
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('show-error', {
      title: 'Unexpected Error',
      message: error.message,
      stack: error.stack
    });
  }
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('[FATAL] Unhandled Rejection at:', promise, 'reason:', reason);
});

let mainWindow;
let automationWindow;

// Create the main IDE window
function createMainWindow() {
  console.log('[Electron] Creating main window...');
  
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true,
      webSecurity: false,
      allowRunningInsecureContent: true
    },
    icon: path.join(__dirname, 'assets', 'icon.png'),
    show: false,
    titleBarStyle: 'default'
  });

  // Load the main IDE HTML
  const htmlPath = path.join(__dirname, 'MyCopilot-Complete-IDE.html');
  mainWindow.loadFile(htmlPath);

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    console.log('[Electron] Main window ready');
    mainWindow.show();
    
    // Inject automation system
    injectAutomationSystem();
  });

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Open DevTools in development
  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools();
  }

  return mainWindow;
}

// Inject automation system into the main window
function injectAutomationSystem() {
  console.log('[Electron] Injecting automation system...');
  
  // Read the automation system file
  const automationPath = path.join(__dirname, 'ide-automation-system.js');
  
  if (fs.existsSync(automationPath)) {
    const automationCode = fs.readFileSync(automationPath, 'utf8');
    
    // Inject the automation system
    mainWindow.webContents.executeJavaScript(automationCode).then(() => {
      console.log('[Electron] ✅ Automation system injected successfully');
      
      // Enable automation by default
      mainWindow.webContents.executeJavaScript(`
        if (window.ideAutomation) {
          window.ideAutomation.automationEnabled = true;
          window.ideAutomation.saveSettings();
          console.log('[Electron] 🤖 Automation enabled by default');
        }
      `);
      
    }).catch(error => {
      console.error('[Electron] ❌ Failed to inject automation system:', error);
    });
  } else {
    console.warn('[Electron] ⚠️ Automation system file not found:', automationPath);
  }
}

// Create automation control window
function createAutomationWindow() {
  if (automationWindow) {
    automationWindow.focus();
    return;
  }

  automationWindow = new BrowserWindow({
    width: 400,
    height: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    parent: mainWindow,
    modal: false,
    resizable: true,
    title: 'IDE Automation Control Panel'
  });

  // Create automation control HTML
  const automationHTML = `
<!DOCTYPE html>
<html>
<head>
    <title>IDE Automation Control</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 20px;
            background: #1e1e1e;
            color: #fff;
        }
        .header {
            text-align: center;
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 1px solid #333;
        }
        .control-group {
            margin-bottom: 15px;
        }
        .control-group label {
            display: block;
            margin-bottom: 5px;
            font-weight: bold;
            color: #4fc3f7;
        }
        .btn {
            background: #2196f3;
            color: white;
            border: none;
            padding: 10px 15px;
            border-radius: 4px;
            cursor: pointer;
            margin: 5px;
            width: 100%;
        }
        .btn:hover {
            background: #1976d2;
        }
        .btn.success {
            background: #4caf50;
        }
        .btn.danger {
            background: #f44336;
        }
        .btn.warning {
            background: #ff9800;
        }
        .status {
            padding: 10px;
            margin: 10px 0;
            border-radius: 4px;
            font-size: 12px;
        }
        .status.success {
            background: #2e7d32;
            color: #c8e6c9;
        }
        .status.error {
            background: #c62828;
            color: #ffcdd2;
        }
        .status.info {
            background: #1976d2;
            color: #bbdefb;
        }
        .results {
            max-height: 300px;
            overflow-y: auto;
            border: 1px solid #333;
            padding: 10px;
            background: #2d2d2d;
            border-radius: 4px;
        }
        .result-item {
            padding: 5px;
            margin: 2px 0;
            border-radius: 3px;
            font-size: 11px;
        }
        .result-item.success {
            background: #2e7d32;
            color: #c8e6c9;
        }
        .result-item.error {
            background: #c62828;
            color: #ffcdd2;
        }
        .result-item.running {
            background: #f57c00;
            color: #ffe0b2;
        }
    </style>
</head>
<body>
    <div class="header">
        <h2>🤖 IDE Automation Control</h2>
        <p>Test IDE functionality from outside the app</p>
    </div>

    <div class="control-group">
        <label>Automation Status:</label>
        <button id="toggleAutomation" class="btn success">Enable Automation</button>
    </div>

    <div class="control-group">
        <label>Test Controls:</label>
        <button id="runAllTests" class="btn">Run All Tests</button>
        <button id="testFileMenu" class="btn">Test File Menu</button>
        <button id="testEditMenu" class="btn">Test Edit Menu</button>
        <button id="testViewMenu" class="btn">Test View Menu</button>
        <button id="testSettings" class="btn">Test Settings</button>
        <button id="testNewFile" class="btn">Test New File</button>
        <button id="testTerminal" class="btn">Test Terminal</button>
        <button id="testAIPane" class="btn">Test AI Pane</button>
    </div>

    <div class="control-group">
        <label>Actions:</label>
        <button id="clearResults" class="btn warning">Clear Results</button>
        <button id="exportResults" class="btn">Export Results</button>
        <button id="closeWindow" class="btn danger">Close Window</button>
    </div>

    <div class="control-group">
        <label>Test Results:</label>
        <div id="results" class="results"></div>
    </div>

    <div id="status" class="status info">Ready</div>

    <script>
        const { ipcRenderer } = require('electron');
        
        let automationEnabled = false;
        let testResults = [];

        // Update status
        function updateStatus(message, type = 'info') {
            const status = document.getElementById('status');
            status.textContent = message;
            status.className = 'status ' + type;
        }

        // Add test result
        function addResult(message, type) {
            const timestamp = new Date().toLocaleTimeString();
            const result = { timestamp, message, type };
            testResults.push(result);

            const resultsDiv = document.getElementById('results');
            const resultItem = document.createElement('div');
            resultItem.className = 'result-item ' + type;
            resultItem.textContent = '[' + timestamp + '] ' + message;
            resultsDiv.appendChild(resultItem);
            resultsDiv.scrollTop = resultsDiv.scrollHeight;
        }

        // Toggle automation
        document.getElementById('toggleAutomation').addEventListener('click', () => {
            automationEnabled = !automationEnabled;
            const btn = document.getElementById('toggleAutomation');
            btn.textContent = automationEnabled ? 'Disable Automation' : 'Enable Automation';
            btn.className = 'btn ' + (automationEnabled ? 'danger' : 'success');
            
            // Send to main window
            ipcRenderer.send('toggle-automation', automationEnabled);
            
            updateStatus('Automation ' + (automationEnabled ? 'Enabled' : 'Disabled'), 'success');
            addResult('Automation ' + (automationEnabled ? 'Enabled' : 'Disabled'), 'success');
        });

        // Test functions
        function runTest(testName, testFunction) {
            addResult('Running ' + testName + '...', 'running');
            updateStatus('Running ' + testName + '...', 'info');
            
            ipcRenderer.send('run-test', { name: testName, function: testFunction });
        }

        // Bind test buttons
        document.getElementById('runAllTests').addEventListener('click', () => {
            runTest('All Tests', 'runAllTests');
        });

        document.getElementById('testFileMenu').addEventListener('click', () => {
            runTest('File Menu', 'testFileMenu');
        });

        document.getElementById('testEditMenu').addEventListener('click', () => {
            runTest('Edit Menu', 'testEditMenu');
        });

        document.getElementById('testViewMenu').addEventListener('click', () => {
            runTest('View Menu', 'testViewMenu');
        });

        document.getElementById('testSettings').addEventListener('click', () => {
            runTest('Settings', 'testSettings');
        });

        document.getElementById('testNewFile').addEventListener('click', () => {
            runTest('New File', 'testNewFile');
        });

        document.getElementById('testTerminal').addEventListener('click', () => {
            runTest('Terminal', 'testTerminal');
        });

        document.getElementById('testAIPane').addEventListener('click', () => {
            runTest('AI Pane', 'testAIPane');
        });

        // Clear results
        document.getElementById('clearResults').addEventListener('click', () => {
            testResults = [];
            document.getElementById('results').innerHTML = '';
            updateStatus('Results cleared', 'info');
        });

        // Export results
        document.getElementById('exportResults').addEventListener('click', () => {
            const results = JSON.stringify(testResults, null, 2);
            const blob = new Blob([results], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'ide-automation-results.json';
            a.click();
            URL.revokeObjectURL(url);
            updateStatus('Results exported', 'success');
        });

        // Close window
        document.getElementById('closeWindow').addEventListener('click', () => {
            window.close();
        });

        // Listen for test results from main window
        ipcRenderer.on('test-result', (event, result) => {
            addResult(result.message, result.type);
            updateStatus(result.message, result.type);
        });

        // Listen for automation status
        ipcRenderer.on('automation-status', (event, status) => {
            automationEnabled = status.enabled;
            const btn = document.getElementById('toggleAutomation');
            btn.textContent = automationEnabled ? 'Disable Automation' : 'Enable Automation';
            btn.className = 'btn ' + (automationEnabled ? 'danger' : 'success');
        });

        updateStatus('Automation control panel ready', 'success');
    </script>
</body>
</html>`;

  automationWindow.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(automationHTML));

  automationWindow.on('closed', () => {
    automationWindow = null;
  });

  return automationWindow;
}

// IPC handlers for automation
ipcMain.handle('run-test', async (event, testData) => {
  console.log('[Electron] Running test:', testData.name);
  
  try {
    // Execute test in main window
    const result = await mainWindow.webContents.executeJavaScript(`
      (async () => {
        if (window.ideAutomation) {
          try {
            await window.ideAutomation.${testData.function}();
            return { success: true, message: '${testData.name} test passed' };
          } catch (error) {
            return { success: false, message: '${testData.name} test failed: ' + error.message };
          }
        } else {
          return { success: false, message: 'Automation system not available' };
        }
      })()
    `);

    // Send result to automation window
    if (automationWindow && !automationWindow.isDestroyed()) {
      automationWindow.webContents.send('test-result', {
        message: result.message,
        type: result.success ? 'success' : 'error'
      });
    }

    return result;
  } catch (error) {
    console.error('[Electron] Test execution failed:', error);
    
    if (automationWindow && !automationWindow.isDestroyed()) {
      automationWindow.webContents.send('test-result', {
        message: 'Test execution failed: ' + error.message,
        type: 'error'
      });
    }
    
    return { success: false, message: 'Test execution failed: ' + error.message };
  }
});

ipcMain.on('toggle-automation', (event, enabled) => {
  console.log('[Electron] Toggling automation:', enabled);
  
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.executeJavaScript(`
      if (window.ideAutomation) {
        window.ideAutomation.automationEnabled = ${enabled};
        window.ideAutomation.saveSettings();
        console.log('[Electron] Automation ${enabled ? 'enabled' : 'disabled'}');
      }
    `);
  }
});

// App event handlers
app.whenReady().then(() => {
  console.log('[Electron] App ready, creating windows...');
  
  createMainWindow();
  
  // Create automation window after a delay
  setTimeout(() => {
    createAutomationWindow();
  }, 2000);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Menu setup
const template = [
  {
    label: 'File',
    submenu: [
      {
        label: 'New File',
        accelerator: 'CmdOrCtrl+N',
        click: () => {
          if (mainWindow) {
            mainWindow.webContents.send('menu-action', 'newFile');
          }
        }
      },
      {
        label: 'Open File',
        accelerator: 'CmdOrCtrl+O',
        click: async () => {
          if (mainWindow) {
            const result = await dialog.showOpenDialog(mainWindow, {
              properties: ['openFile'],
              filters: [
                { name: 'All Files', extensions: ['*'] },
                { name: 'Text Files', extensions: ['txt', 'js', 'html', 'css', 'json'] }
              ]
            });
            
            if (!result.canceled) {
              mainWindow.webContents.send('file-opened', result.filePaths[0]);
            }
          }
        }
      },
      { type: 'separator' },
      {
        label: 'Exit',
        accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
        click: () => {
          app.quit();
        }
      }
    ]
  },
  {
    label: 'Edit',
    submenu: [
      { role: 'undo' },
      { role: 'redo' },
      { type: 'separator' },
      { role: 'cut' },
      { role: 'copy' },
      { role: 'paste' }
    ]
  },
  {
    label: 'View',
    submenu: [
      { role: 'reload' },
      { role: 'forceReload' },
      { role: 'toggleDevTools' },
      { type: 'separator' },
      { role: 'resetZoom' },
      { role: 'zoomIn' },
      { role: 'zoomOut' },
      { type: 'separator' },
      { role: 'togglefullscreen' }
    ]
  },
  {
    label: 'Automation',
    submenu: [
      {
        label: 'Open Automation Panel',
        accelerator: 'CmdOrCtrl+Shift+A',
        click: () => {
          createAutomationWindow();
        }
      },
      {
        label: 'Run All Tests',
        accelerator: 'CmdOrCtrl+Shift+T',
        click: () => {
          if (mainWindow) {
            mainWindow.webContents.executeJavaScript(`
              if (window.ideAutomation) {
                window.ideAutomation.runAllTests();
              }
            `);
          }
        }
      },
      { type: 'separator' },
      {
        label: 'Test File Menu',
        click: () => {
          if (mainWindow) {
            mainWindow.webContents.executeJavaScript(`
              if (window.ideAutomation) {
                window.ideAutomation.testFileMenu();
              }
            `);
          }
        }
      },
      {
        label: 'Test Settings',
        click: () => {
          if (mainWindow) {
            mainWindow.webContents.executeJavaScript(`
              if (window.ideAutomation) {
                window.ideAutomation.testSettings();
              }
            `);
          }
        }
      }
    ]
  },
  {
    label: 'Help',
    submenu: [
      {
        label: 'About MyCopilot++ IDE',
        click: () => {
          dialog.showMessageBox(mainWindow, {
            type: 'info',
            title: 'About MyCopilot++ IDE',
            message: 'MyCopilot++ IDE with Automation System',
            detail: 'Version 1.0\nBuilt with Electron and integrated automation testing.'
          });
        }
      }
    ]
  }
];

const menu = Menu.buildFromTemplate(template);
Menu.setApplicationMenu(menu);

console.log('[Electron] ✅ MyCopilot++ IDE with Automation System ready!');
