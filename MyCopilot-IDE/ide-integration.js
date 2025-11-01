// IDE Integration - Add to your main.js or include as script
(function() {
    'use strict';
    
    // Load health checker
    const script = document.createElement('script');
    script.src = './healthChecker.js';
    script.onload = function() {
        console.log('✅ Health checker loaded');
        
        // Configure health checker callbacks
        if (window.healthChecker) {
            window.healthChecker.onStatusChange((status) => {
                updateIDEStatus(status);
            });
        }
    };
    document.head.appendChild(script);
    
    function updateIDEStatus(status) {
        // Update IDE UI based on backend status
        const statusElement = document.getElementById('backend-status') || createStatusElement();
        
        if (status === 'healthy') {
            statusElement.textContent = '🟢 Backend Connected';
            statusElement.className = 'status-healthy';
            
            // Re-initialize WebSocket if needed
            if (window.ide && typeof window.ide.initWebSocket === 'function' && !window.ide.ws) {
                try {
                    window.ide.initWebSocket();
                } catch (error) {
                    console.warn('[IDE Integration] WebSocket initialization failed:', error);
                }
            }
        } else {
            statusElement.textContent = '🔴 Backend Disconnected';
            statusElement.className = 'status-unhealthy';
        }
    }
    
    function createStatusElement() {
        const status = document.createElement('div');
        status.id = 'backend-status';
        status.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            padding: 8px 12px;
            border-radius: 4px;
            font-family: monospace;
            font-size: 12px;
            z-index: 9999;
            color: white;
        `;
        document.body.appendChild(status);
        return status;
    }
    
    // Add CSS for status styles
    const style = document.createElement('style');
    style.textContent = `
        .status-healthy { background: #10b981; }
        .status-unhealthy { background: #ef4444; }
    `;
    document.head.appendChild(style);
    
    // Add shutdown handler to window
    window.shutdownIDE = function() {
        if (window.healthChecker) {
            window.healthChecker.stop();
        }
        console.log('IDE shutdown initiated');
    };
    
    // Handle page unload
    window.addEventListener('beforeunload', () => {
        if (window.healthChecker) {
            window.healthChecker.stop();
        }
    });
    
})();