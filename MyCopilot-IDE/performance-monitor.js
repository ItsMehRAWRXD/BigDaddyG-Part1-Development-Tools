/**
 * Performance Monitor
 * Tracks and visualizes IDE performance metrics
 */

class PerformanceMonitor {
    constructor() {
        this.metrics = [];
        this.maxMetrics = 1000;
        this.sampling = true;
        this.sampleInterval = 1000; // 1 second
        this.intervalId = null;
        
        this.init();
    }

    init() {
        console.log('[PerformanceMonitor] Initializing performance monitoring...');
        
        // Start sampling
        this.startSampling();
        
        // Monitor key operations
        this.setupOperationMonitoring();
    }

    startSampling() {
        if (this.intervalId) return;

        this.intervalId = setInterval(() => {
            this.sampleMetrics();
        }, this.sampleInterval);

        console.log('[PerformanceMonitor] Sampling started');
    }

    stopSampling() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        console.log('[PerformanceMonitor] Sampling stopped');
    }

    sampleMetrics() {
        const metric = {
            timestamp: Date.now(),
            memory: this.getMemoryUsage(),
            fps: this.getFPS(),
            domNodes: document.querySelectorAll('*').length,
            activeTimers: this.getActiveTimersCount()
        };

        this.metrics.push(metric);
        if (this.metrics.length > this.maxMetrics) {
            this.metrics.shift();
        }
    }

    getMemoryUsage() {
        if (performance.memory) {
            return {
                used: Math.round(performance.memory.usedJSHeapSize / 1048576), // MB
                total: Math.round(performance.memory.totalJSHeapSize / 1048576),
                limit: Math.round(performance.memory.jsHeapSizeLimit / 1048576)
            };
        }
        return null;
    }

    getFPS() {
        // Simplified FPS calculation
        if (!this.lastFrameTime) {
            this.lastFrameTime = performance.now();
            return 60;
        }

        const now = performance.now();
        const delta = now - this.lastFrameTime;
        this.lastFrameTime = now;
        
        return Math.round(1000 / delta);
    }

    getActiveTimersCount() {
        // This is an approximation
        return window.performance.getEntriesByType('measure').length;
    }

    setupOperationMonitoring() {
        // Track file operations using wrapper instead of overriding read-only properties
        try {
            if (window.electronAPI) {
                // Store originals in performance monitor instance
                this.originalAPI = {
                    readFile: window.electronAPI.readFile?.bind(window.electronAPI),
                    writeFile: window.electronAPI.writeFile?.bind(window.electronAPI)
                };

                // Create wrapper object for monitored operations
                if (!window.monitoredAPI) {
                    window.monitoredAPI = {};
                }

                // Use Object.defineProperty to avoid read-only property errors
                Object.defineProperty(window.monitoredAPI, 'readFile', {
                    value: async (...args) => {
                        return await this.measureAsync('File Read', () => this.originalAPI.readFile(...args));
                    },
                    writable: true,
                    configurable: true
                });

                Object.defineProperty(window.monitoredAPI, 'writeFile', {
                    value: async (...args) => {
                        return await this.measureAsync('File Write', () => this.originalAPI.writeFile(...args));
                    },
                    writable: true,
                    configurable: true
                });
                
                console.log('[PerformanceMonitor] Operation monitoring enabled (use window.monitoredAPI)');
            } else {
                console.log('[PerformanceMonitor] electronAPI not available, monitoring disabled');
            }
        } catch (error) {
            console.warn('[PerformanceMonitor] Setup failed, monitoring disabled:', error.message);
        }
    }

    async measureAsync(name, fn) {
        const start = performance.now();
        try {
            const result = await fn();
            const duration = performance.now() - start;
            this.recordOperation(name, duration, true);
            return result;
        } catch (error) {
            const duration = performance.now() - start;
            this.recordOperation(name, duration, false);
            throw error;
        }
    }

    measureSync(name, fn) {
        const start = performance.now();
        try {
            const result = fn();
            const duration = performance.now() - start;
            this.recordOperation(name, duration, true);
            return result;
        } catch (error) {
            const duration = performance.now() - start;
            this.recordOperation(name, duration, false);
            throw error;
        }
    }

    recordOperation(name, duration, success) {
        const operation = {
            name,
            duration,
            success,
            timestamp: Date.now()
        };

        if (!this.operations) {
            this.operations = [];
        }

        this.operations.push(operation);
        if (this.operations.length > 100) {
            this.operations.shift();
        }

        // Log slow operations
        if (duration > 1000) {
            if (window.logger) {
                window.logger.warn('Performance', `Slow operation: ${name} took ${duration.toFixed(2)}ms`);
            }
        }
    }

    // UI for performance monitor
    showMonitor() {
        const modal = document.createElement('div');
        modal.className = 'perf-monitor-modal';
        modal.id = 'perfMonitorModal';
        modal.innerHTML = `
            <div class="perf-modal-overlay"></div>
            <div class="perf-modal-content">
                <div class="perf-header">
                    <h2>Performance Monitor</h2>
                    <div class="perf-actions">
                        <button class="perf-btn" onclick="window.performanceMonitor.startSampling()">▶️ Start</button>
                        <button class="perf-btn" onclick="window.performanceMonitor.stopSampling()">⏸️ Pause</button>
                        <button class="perf-btn" onclick="window.performanceMonitor.clearMetrics()">🗑️ Clear</button>
                        <button class="perf-btn" onclick="window.performanceMonitor.exportMetrics()">💾 Export</button>
                        <button class="perf-close" onclick="window.performanceMonitor.closeMonitor()">×</button>
                    </div>
                </div>
                <div class="perf-body">
                    <div class="perf-stats" id="perfStats"></div>
                    <div class="perf-charts">
                        <canvas id="perfMemoryChart" width="400" height="200"></canvas>
                        <canvas id="perfFpsChart" width="400" height="200"></canvas>
                    </div>
                    <div class="perf-operations" id="perfOperations"></div>
                </div>
            </div>

            <style>
                .perf-monitor-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    z-index: 10000;
                }

                .perf-modal-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.8);
                }

                .perf-modal-content {
                    position: absolute;
                    top: 5%;
                    left: 5%;
                    right: 5%;
                    bottom: 5%;
                    background: #1e1e1e;
                    border: 1px solid #454545;
                    border-radius: 4px;
                    display: flex;
                    flex-direction: column;
                }

                .perf-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 12px 16px;
                    background: #252526;
                    border-bottom: 1px solid #3c3c3c;
                }

                .perf-header h2 {
                    margin: 0;
                    color: #ccc;
                    font-size: 16px;
                }

                .perf-actions {
                    display: flex;
                    gap: 8px;
                }

                .perf-btn {
                    padding: 6px 12px;
                    background: #0e639c;
                    border: none;
                    color: #fff;
                    border-radius: 3px;
                    cursor: pointer;
                    font-size: 12px;
                }

                .perf-btn:hover {
                    background: #1177bb;
                }

                .perf-close {
                    background: none;
                    border: none;
                    color: #ccc;
                    font-size: 24px;
                    cursor: pointer;
                    padding: 0;
                    width: 30px;
                    height: 30px;
                    margin-left: 8px;
                }

                .perf-close:hover {
                    background: #3c3c3c;
                    border-radius: 3px;
                }

                .perf-body {
                    flex: 1;
                    overflow: auto;
                    padding: 16px;
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                }

                .perf-stats {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                    gap: 12px;
                }

                .perf-stat {
                    background: #252526;
                    padding: 16px;
                    border-radius: 4px;
                    border-left: 4px solid #007acc;
                }

                .perf-stat-label {
                    color: #858585;
                    font-size: 12px;
                    margin-bottom: 8px;
                }

                .perf-stat-value {
                    color: #d4d4d4;
                    font-size: 24px;
                    font-weight: 600;
                }

                .perf-stat-value.warning {
                    color: #dcdcaa;
                }

                .perf-stat-value.error {
                    color: #f48771;
                }

                .perf-charts {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 16px;
                }

                .perf-charts canvas {
                    background: #252526;
                    border-radius: 4px;
                }

                .perf-operations {
                    background: #252526;
                    padding: 16px;
                    border-radius: 4px;
                    max-height: 300px;
                    overflow: auto;
                }

                .perf-operation {
                    display: flex;
                    justify-content: space-between;
                    padding: 8px 12px;
                    border-bottom: 1px solid #3c3c3c;
                }

                .perf-operation:last-child {
                    border-bottom: none;
                }

                .perf-operation-name {
                    color: #d4d4d4;
                    font-size: 13px;
                }

                .perf-operation-duration {
                    color: #858585;
                    font-size: 12px;
                    font-family: 'Consolas', monospace;
                }

                .perf-operation-duration.slow {
                    color: #dcdcaa;
                }

                .perf-operation-duration.very-slow {
                    color: #f48771;
                }
            </style>
        `;

        document.body.appendChild(modal);

        // Render initial state
        this.renderStats();
        this.renderCharts();
        this.renderOperations();

        // Update periodically
        this.updateInterval = setInterval(() => {
            this.renderStats();
            this.renderCharts();
            this.renderOperations();
        }, 2000);

        // Close on overlay click
        modal.querySelector('.perf-modal-overlay').addEventListener('click', () => {
            this.closeMonitor();
        });
    }

    renderStats() {
        const statsDiv = document.getElementById('perfStats');
        if (!statsDiv) return;

        const latest = this.metrics[this.metrics.length - 1];
        if (!latest) {
            statsDiv.innerHTML = '<div class="perf-stat">No data yet</div>';
            return;
        }

        const memory = latest.memory;
        const memoryPercent = memory ? (memory.used / memory.total * 100).toFixed(1) : 0;
        const memoryClass = memoryPercent > 80 ? 'error' : memoryPercent > 60 ? 'warning' : '';

        const fpsClass = latest.fps < 30 ? 'error' : latest.fps < 50 ? 'warning' : '';

        statsDiv.innerHTML = `
            <div class="perf-stat">
                <div class="perf-stat-label">Memory Usage</div>
                <div class="perf-stat-value ${memoryClass}">${memory ? memory.used : 0} MB</div>
                <small style="color: #858585;">${memoryPercent}% of ${memory ? memory.total : 0} MB</small>
            </div>
            <div class="perf-stat">
                <div class="perf-stat-label">FPS</div>
                <div class="perf-stat-value ${fpsClass}">${latest.fps}</div>
            </div>
            <div class="perf-stat">
                <div class="perf-stat-label">DOM Nodes</div>
                <div class="perf-stat-value">${latest.domNodes}</div>
            </div>
            <div class="perf-stat">
                <div class="perf-stat-label">Samples</div>
                <div class="perf-stat-value">${this.metrics.length}</div>
            </div>
        `;
    }

    renderCharts() {
        this.renderMemoryChart();
        this.renderFpsChart();
    }

    renderMemoryChart() {
        const canvas = document.getElementById('perfMemoryChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        // Clear
        ctx.fillStyle = '#252526';
        ctx.fillRect(0, 0, width, height);

        if (this.metrics.length < 2) return;

        // Draw grid
        ctx.strokeStyle = '#3c3c3c';
        ctx.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
            const y = (height / 5) * i;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }

        // Draw memory line
        const recentMetrics = this.metrics.slice(-50); // Last 50 samples
        const maxMemory = Math.max(...recentMetrics.map(m => m.memory?.used || 0));
        
        ctx.strokeStyle = '#4ec9b0';
        ctx.lineWidth = 2;
        ctx.beginPath();

        recentMetrics.forEach((metric, i) => {
            const x = (width / recentMetrics.length) * i;
            const y = height - (metric.memory?.used || 0) / maxMemory * height;
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.stroke();

        // Draw title
        ctx.fillStyle = '#d4d4d4';
        ctx.font = '12px Arial';
        ctx.fillText('Memory Usage (MB)', 10, 20);
        ctx.fillText(`Max: ${maxMemory} MB`, 10, height - 10);
    }

    renderFpsChart() {
        const canvas = document.getElementById('perfFpsChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        // Clear
        ctx.fillStyle = '#252526';
        ctx.fillRect(0, 0, width, height);

        if (this.metrics.length < 2) return;

        // Draw grid
        ctx.strokeStyle = '#3c3c3c';
        ctx.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
            const y = (height / 5) * i;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }

        // Draw FPS line
        const recentMetrics = this.metrics.slice(-50);
        
        ctx.strokeStyle = '#dcdcaa';
        ctx.lineWidth = 2;
        ctx.beginPath();

        recentMetrics.forEach((metric, i) => {
            const x = (width / recentMetrics.length) * i;
            const y = height - (metric.fps / 60) * height;
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.stroke();

        // Draw 60 FPS line (target)
        ctx.strokeStyle = '#89d185';
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(width, 0);
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw title
        ctx.fillStyle = '#d4d4d4';
        ctx.font = '12px Arial';
        ctx.fillText('FPS', 10, 20);
        ctx.fillText('Target: 60 FPS', 10, height - 10);
    }

    renderOperations() {
        const opsDiv = document.getElementById('perfOperations');
        if (!opsDiv) return;

        if (!this.operations || this.operations.length === 0) {
            opsDiv.innerHTML = '<div style="color: #858585; text-align: center; padding: 20px;">No operations recorded</div>';
            return;
        }

        const recentOps = this.operations.slice(-20).reverse(); // Last 20, newest first

        opsDiv.innerHTML = '<h3 style="color: #d4d4d4; margin-bottom: 12px;">Recent Operations</h3>' +
            recentOps.map(op => {
                const durationClass = op.duration > 1000 ? 'very-slow' : op.duration > 500 ? 'slow' : '';
                return `
                    <div class="perf-operation">
                        <div class="perf-operation-name">${op.name}</div>
                        <div class="perf-operation-duration ${durationClass}">${op.duration.toFixed(2)}ms</div>
                    </div>
                `;
            }).join('');
    }

    clearMetrics() {
        this.metrics = [];
        this.operations = [];
        this.renderStats();
        this.renderCharts();
        this.renderOperations();
    }

    exportMetrics() {
        const data = {
            metrics: this.metrics,
            operations: this.operations,
            timestamp: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `performance-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);

        if (window.errorHandler) {
            window.errorHandler.showSuccess('Performance data exported');
        }
    }

    closeMonitor() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }

        const modal = document.getElementById('perfMonitorModal');
        if (modal) {
            modal.remove();
        }
    }
}

// Create global instance
window.performanceMonitor = new PerformanceMonitor();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PerformanceMonitor;
}

console.log('[PerformanceMonitor] Performance monitoring system ready');

