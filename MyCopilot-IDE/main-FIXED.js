const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'electron-preload.js')
    }
  });

  mainWindow.loadFile('MyCopilot-Complete-IDE.html').catch(err => {
    console.error('Failed to load main file:', err);
    mainWindow.loadFile('index.html').catch(() => {
      console.error('Failed to load fallback file');
    });
  });
  
  mainWindow.on('closed', () => mainWindow = null);
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

ipcMain.handle('process-request', async (event, request) => {
  return new Promise((resolve, reject) => {
    try {
      const scriptPath = path.join(__dirname, 'Setup-UnifiedAgent.ps1');
      const ps = spawn('powershell.exe', [
        '-ExecutionPolicy', 'Bypass',
        '-File', scriptPath,
        '-Request', request
      ]);

      let output = '';
      let error = '';
      
      ps.stdout.on('data', (data) => output += data.toString());
      ps.stderr.on('data', (data) => error += data.toString());
      
      ps.on('close', (code) => {
        if (code === 0) {
          resolve(output || 'Command completed successfully');
        } else {
          reject(error || `Process exited with code ${code}`);
        }
      });

      ps.on('error', (err) => {
        reject(`Failed to start PowerShell: ${err.message}`);
      });
    } catch (err) {
      reject(`Error: ${err.message}`);
    }
  });
});