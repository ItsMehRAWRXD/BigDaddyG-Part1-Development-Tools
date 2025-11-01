/**
 * Safe Logger - Prevents infinite recursion in console.log
 */

// Store original console methods
const originalConsole = {
    log: console.log,
    error: console.error,
    warn: console.warn,
    info: console.info
};

// Safe logging wrapper
function safeLog(level, ...args) {
    try {
        // Use original console method
        originalConsole[level](...args);
        
        // Add to terminal output if available
        const terminalOutput = document.getElementById('terminal-output');
        if (terminalOutput) {
            const entry = document.createElement('div');
            entry.className = `log-${level}`;
            entry.textContent = `[${level.toUpperCase()}] ${args.map(arg => 
                typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
            ).join(' ')}`;
            terminalOutput.appendChild(entry);
            terminalOutput.scrollTop = terminalOutput.scrollHeight;
        }
    } catch (error) {
        originalConsole.error('Logging error:', error);
    }
}

// Override console methods safely
console.log = (...args) => safeLog('log', ...args);
console.error = (...args) => safeLog('error', ...args);
console.warn = (...args) => safeLog('warn', ...args);
console.info = (...args) => safeLog('info', ...args);

// Export for use in other modules
window.safeLogger = {
    log: (...args) => safeLog('log', ...args),
    error: (...args) => safeLog('error', ...args),
    warn: (...args) => safeLog('warn', ...args),
    info: (...args) => safeLog('info', ...args),
    original: originalConsole
};

console.log('[SafeLogger] Safe logging system initialized');