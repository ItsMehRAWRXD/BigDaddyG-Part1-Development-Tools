/**
 * IDE Auto-Fix System
 * Detects and fixes common IDE startup issues automatically
 */

(function() {
  'use strict';
  
  const ISSUES = {
    duplicateScript: false,
    backendDown: false,
    missingScan: false,
    missingWS: false
  };
  
  const BACKEND_PORT = 8080;
  const HEALTH_URL = `http://localhost:${BACKEND_PORT}/health`;
  const SCAN_URL = `http://localhost:${BACKEND_PORT}/api/compiler/scan`;
  
  // Detect duplicate AgenticBridge
  function checkDuplicateScripts() {
    const scripts = document.querySelectorAll('script[src*="agenticBridge"]');
    if (scripts.length > 1) {
      console.warn('[AUTO-FIX] Duplicate agenticBridge detected, removing extras');
      for (let i = 1; i < scripts.length; i++) {
        scripts[i].remove();
      }
      ISSUES.duplicateScript = true;
      return true;
    }
    return false;
  }
  
  // Check backend health
  async function checkBackend() {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 2000);
      
      const res = await fetch(HEALTH_URL, {
        signal: controller.signal,
        cache: 'no-store'
      });
      
      clearTimeout(timeout);
      
      if (res.ok) {
        console.log('[AUTO-FIX] ✅ Backend healthy');
        return true;
      }
    } catch (err) {
      console.warn('[AUTO-FIX] Backend not responding on :' + BACKEND_PORT);
      ISSUES.backendDown = true;
    }
    return false;
  }
  
  // Check scan endpoint
  async function checkScanEndpoint() {
    try {
      const res = await fetch(SCAN_URL, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          console.log(`[AUTO-FIX] ✅ Scan endpoint OK (${data.length} compilers)`);
          return true;
        }
      }
    } catch (err) {
      console.warn('[AUTO-FIX] Scan endpoint missing or broken');
      ISSUES.missingScan = true;
    }
    return false;
  }
  
  // Attempt to start backend
  async function startBackend() {
    console.log('[AUTO-FIX] Attempting to start backend...');
    
    // Method 1: Check if there's a start script button
    const startBtn = document.getElementById('start-backend-btn');
    if (startBtn) {
      startBtn.click();
      return await waitForBackend();
    }
    
    // Method 2: Show user instruction
    showAutoFixPanel([
      'Backend server not running on port ' + BACKEND_PORT,
      'Please run: node backend-server.js',
      'Or click the button below to auto-start'
    ], 'start-backend');
    
    return false;
  }
  
  // Wait for backend to come online
  async function waitForBackend(maxAttempts = 10) {
    for (let i = 0; i < maxAttempts; i++) {
      await new Promise(r => setTimeout(r, 1000));
      if (await checkBackend()) {
        return true;
      }
    }
    return false;
  }
  
  // Show fix panel
  function showAutoFixPanel(messages, action) {
    const panel = document.createElement('div');
    panel.id = 'auto-fix-panel';
    panel.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #1a1a2e;
      border: 2px solid #667eea;
      border-radius: 8px;
      padding: 20px;
      max-width: 400px;
      z-index: 10000;
      box-shadow: 0 4px 20px rgba(0,0,0,0.5);
      color: #e6e6e6;
      font-family: 'Consolas', monospace;
      font-size: 13px;
    `;
    
    panel.innerHTML = `
      <div style="font-weight: bold; margin-bottom: 12px; color: #ffd93d;">
        🔧 AUTO-FIX REQUIRED
      </div>
      ${messages.map(m => `<div style="margin: 6px 0;">• ${m}</div>`).join('')}
      ${action === 'start-backend' ? `
        <button id="auto-start-backend" style="
          width: 100%;
          padding: 10px;
          margin-top: 12px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          border-radius: 6px;
          color: white;
          font-weight: bold;
          cursor: pointer;
        ">
          🚀 AUTO-START BACKEND
        </button>
      ` : ''}
      <button id="dismiss-fix-panel" style="
        width: 100%;
        padding: 8px;
        margin-top: 8px;
        background: transparent;
        border: 1px solid #667eea;
        border-radius: 6px;
        color: #667eea;
        cursor: pointer;
      ">
        Dismiss
      </button>
    `;
    
    document.body.appendChild(panel);
    
    if (action === 'start-backend') {
      document.getElementById('auto-start-backend').onclick = async () => {
        panel.querySelector('div').innerHTML = '⏳ Starting backend server...';
        // Trigger backend start via backend-server.js launcher
        try {
          await fetch('http://localhost:' + BACKEND_PORT + '/api/start', {
            method: 'POST'
          });
        } catch (e) {
          // Expected if server isn't running
        }
        
        setTimeout(() => {
          window.location.reload();
        }, 3000);
      };
    }
    
    document.getElementById('dismiss-fix-panel').onclick = () => {
      panel.remove();
    };
  }
  
  // Main diagnostic flow
  async function runDiagnostics() {
    console.log('[AUTO-FIX] Running IDE diagnostics...');
    
    // Fix duplicate scripts immediately
    checkDuplicateScripts();
    
    // Check backend
    const backendOK = await checkBackend();
    
    if (!backendOK) {
      await startBackend();
      return;
    }
    
    // Check endpoints
    await checkScanEndpoint();
    
    // Report status
    const issues = Object.entries(ISSUES).filter(([k, v]) => v);
    if (issues.length === 0) {
      console.log('[AUTO-FIX] ✅ All systems operational');
    } else {
      console.warn('[AUTO-FIX] Issues detected:', issues.map(([k]) => k).join(', '));
    }
  }
  
  // Run on load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runDiagnostics);
  } else {
    runDiagnostics();
  }
  
  // Export for manual use
  window.IDE_AUTO_FIX = {
    checkDuplicateScripts,
    checkBackend,
    checkScanEndpoint,
    startBackend,
    runDiagnostics
  };
  
  console.log('[AUTO-FIX] Auto-fix system loaded');
})();

