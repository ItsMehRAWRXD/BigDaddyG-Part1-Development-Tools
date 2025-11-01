/**
 * Memory Profiler
 * Advanced memory leak detection and heap snapshot analysis
 */

class MemoryProfiler {
    constructor() {
        this.snapshots = [];
        this.maxSnapshots = 10;
        this.leaks = [];
        
        this.init();
    }

    init() {
        console.log('[MemoryProfiler] Initializing memory profiler...');
    }

    takeSnapshot(label = 'Snapshot') {
        if (!performance.memory) {
            if (window.errorHandler) {
                window.errorHandler.showWarning('Memory API not available. Enable chrome://flags/#enable-precise-memory-info');
            }
            return null;
        }

        const snapshot = {
            id: `snapshot-${Date.now()}`,
            label,
            timestamp: Date.now(),
            memory: {
                usedJSHeapSize: performance.memory.usedJSHeapSize,
                totalJSHeapSize: performance.memory.totalJSHeapSize,
                jsHeapSizeLimit: performance.memory.jsHeapSizeLimit
            },
            domNodes: document.querySelectorAll('*').length,
            listeners: this.countEventListeners(),
            timers: this.getActiveTimersCount()
        };

        this.snapshots.push(snapshot);
        if (this.snapshots.length > this.maxSnapshots) {
            this.snapshots.shift();
        }

        console.log(`[MemoryProfiler] Snapshot taken: ${label}`);
        return snapshot;
    }

    countEventListeners() {
        // Approximate count
        let count = 0;
        document.querySelectorAll('*').forEach(el => {
            const listeners = getEventListeners ? getEventListeners(el) : {};
            count += Object.keys(listeners).length;
        });
        return count;
    }

    getActiveTimersCount() {
        // This is an approximation
        return window.performance.getEntriesByType('measure').length;
    }

    compareSnapshots(id1, id2) {
        const snap1 = this.snapshots.find(s => s.id === id1);
        const snap2 = this.snapshots.find(s => s.id === id2);

        if (!snap1 || !snap2) {
            throw new Error('Snapshot not found');
        }

        const comparison = {
            memoryDelta: snap2.memory.usedJSHeapSize - snap1.memory.usedJSHeapSize,
            domNodesDelta: snap2.domNodes - snap1.domNodes,
            listenersDelta: snap2.listeners - snap1.listeners,
            timersDelta: snap2.timers - snap1.timers,
            timeDelta: snap2.timestamp - snap1.timestamp
        };

        // Detect potential leaks
        if (comparison.memoryDelta > 5 * 1024 * 1024) { // 5MB increase
            this.leaks.push({
                type: 'memory',
                severity: 'high',
                message: `Memory increased by ${(comparison.memoryDelta / 1024 / 1024).toFixed(2)} MB`,
                timestamp: Date.now()
            });
        }

        if (comparison.domNodesDelta > 100) {
            this.leaks.push({
                type: 'dom',
                severity: 'medium',
                message: `DOM nodes increased by ${comparison.domNodesDelta}`,
                timestamp: Date.now()
            });
        }

        if (comparison.listenersDelta > 50) {
            this.leaks.push({
                type: 'listeners',
                severity: 'medium',
                message: `Event listeners increased by ${comparison.listenersDelta}`,
                timestamp: Date.now()
            });
        }

        return comparison;
    }

    showProfiler() {
        const modal = document.createElement('div');
        modal.className = 'memory-profiler-modal';
        modal.id = 'memoryProfilerModal';
        modal.innerHTML = `
            <div class="profiler-modal-overlay"></div>
            <div class="profiler-modal-content">
                <div class="profiler-header">
                    <h2>Memory Profiler</h2>
                    <div class="profiler-actions">
                        <button class="profiler-btn" onclick="window.memoryProfiler.takeSnapshot('Manual')">📸 Snapshot</button>
                        <button class="profiler-btn" onclick="window.memoryProfiler.runLeakDetection()">🔍 Detect Leaks</button>
                        <button class="profiler-btn" onclick="window.memoryProfiler.forceGC()">🗑️ Force GC</button>
                        <button class="profiler-close" onclick="window.memoryProfiler.closeProfiler()">×</button>
                    </div>
                </div>
                <div class="profiler-body">
                    <div class="profiler-current" id="profilerCurrent"></div>
                    <div class="profiler-snapshots" id="profilerSnapshots"></div>
                    <div class="profiler-leaks" id="profilerLeaks"></div>
                </div>
            </div>

            <style>
                .memory-profiler-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    z-index: 10000;
                }

                .profiler-modal-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.8);
                }

                .profiler-modal-content {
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

                .profiler-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 12px 16px;
                    background: #252526;
                    border-bottom: 1px solid #3c3c3c;
                }

                .profiler-header h2 {
                    margin: 0;
                    color: #ccc;
                    font-size: 16px;
                }

                .profiler-actions {
                    display: flex;
                    gap: 8px;
                }

                .profiler-btn {
                    padding: 6px 12px;
                    background: #0e639c;
                    border: none;
                    color: #fff;
                    border-radius: 3px;
                    cursor: pointer;
                    font-size: 12px;
                }

                .profiler-btn:hover {
                    background: #1177bb;
                }

                .profiler-close {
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

                .profiler-close:hover {
                    background: #3c3c3c;
                    border-radius: 3px;
                }

                .profiler-body {
                    flex: 1;
                    overflow: auto;
                    padding: 16px;
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                }

                .profiler-section {
                    background: #252526;
                    padding: 16px;
                    border-radius: 4px;
                }

                .profiler-section-title {
                    font-size: 14px;
                    font-weight: 600;
                    color: #d4d4d4;
                    margin-bottom: 12px;
                }

                .profiler-stats {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                    gap: 12px;
                }

                .profiler-stat {
                    background: #1e1e1e;
                    padding: 12px;
                    border-radius: 4px;
                    border-left: 3px solid #007acc;
                }

                .profiler-stat-label {
                    color: #858585;
                    font-size: 11px;
                    margin-bottom: 4px;
                }

                .profiler-stat-value {
                    color: #d4d4d4;
                    font-size: 18px;
                    font-weight: 600;
                }

                .snapshot-list {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }

                .snapshot-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 12px;
                    background: #1e1e1e;
                    border-radius: 4px;
                }

                .snapshot-item:hover {
                    background: #2d2d30;
                }

                .snapshot-info {
                    flex: 1;
                }

                .snapshot-label {
                    color: #d4d4d4;
                    font-size: 13px;
                    font-weight: 600;
                }

                .snapshot-details {
                    color: #858585;
                    font-size: 11px;
                    margin-top: 4px;
                }

                .snapshot-actions {
                    display: flex;
                    gap: 8px;
                }

                .snapshot-actions button {
                    padding: 4px 10px;
                    background: #3c3c3c;
                    border: none;
                    color: #d4d4d4;
                    border-radius: 3px;
                    cursor: pointer;
                    font-size: 11px;
                }

                .snapshot-actions button:hover {
                    background: #4e4e4e;
                }

                .leak-list {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                }

                .leak-item {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 12px;
                    background: #1e1e1e;
                    border-radius: 4px;
                    border-left: 3px solid;
                }

                .leak-item.high {
                    border-color: #f48771;
                }

                .leak-item.medium {
                    border-color: #dcdcaa;
                }

                .leak-item.low {
                    border-color: #4ec9b0;
                }

                .leak-icon {
                    font-size: 20px;
                }

                .leak-info {
                    flex: 1;
                }

                .leak-message {
                    color: #d4d4d4;
                    font-size: 13px;
                }

                .leak-time {
                    color: #858585;
                    font-size: 11px;
                    margin-top: 2px;
                }
            </style>
        `;

        document.body.appendChild(modal);

        this.renderCurrent();
        this.renderSnapshots();
        this.renderLeaks();

        // Close on overlay click
        modal.querySelector('.profiler-modal-overlay').addEventListener('click', () => {
            this.closeProfiler();
        });
    }

    renderCurrent() {
        const div = document.getElementById('profilerCurrent');
        if (!div) return;

        if (!performance.memory) {
            div.innerHTML = `
                <div class="profiler-section">
                    <div class="profiler-section-title">Current Memory</div>
                    <p style="color: #858585;">Memory API not available. Enable in chrome://flags/#enable-precise-memory-info</p>
                </div>
            `;
            return;
        }

        const mem = performance.memory;
        const usedMB = (mem.usedJSHeapSize / 1024 / 1024).toFixed(2);
        const totalMB = (mem.totalJSHeapSize / 1024 / 1024).toFixed(2);
        const limitMB = (mem.jsHeapSizeLimit / 1024 / 1024).toFixed(2);
        const percent = ((mem.usedJSHeapSize / mem.jsHeapSizeLimit) * 100).toFixed(1);

        div.innerHTML = `
            <div class="profiler-section">
                <div class="profiler-section-title">Current Memory</div>
                <div class="profiler-stats">
                    <div class="profiler-stat">
                        <div class="profiler-stat-label">Used Heap</div>
                        <div class="profiler-stat-value">${usedMB} MB</div>
                    </div>
                    <div class="profiler-stat">
                        <div class="profiler-stat-label">Total Heap</div>
                        <div class="profiler-stat-value">${totalMB} MB</div>
                    </div>
                    <div class="profiler-stat">
                        <div class="profiler-stat-label">Heap Limit</div>
                        <div class="profiler-stat-value">${limitMB} MB</div>
                    </div>
                    <div class="profiler-stat">
                        <div class="profiler-stat-label">Usage</div>
                        <div class="profiler-stat-value">${percent}%</div>
                    </div>
                </div>
            </div>
        `;
    }

    renderSnapshots() {
        const div = document.getElementById('profilerSnapshots');
        if (!div) return;

        if (this.snapshots.length === 0) {
            div.innerHTML = `
                <div class="profiler-section">
                    <div class="profiler-section-title">Snapshots</div>
                    <p style="color: #858585;">No snapshots taken yet. Click "Snapshot" to capture current state.</p>
                </div>
            `;
            return;
        }

        const snapshotsHtml = this.snapshots.map((snap, idx) => {
            const memMB = (snap.memory.usedJSHeapSize / 1024 / 1024).toFixed(2);
            const time = new Date(snap.timestamp).toLocaleTimeString();
            
            return `
                <div class="snapshot-item">
                    <div class="snapshot-info">
                        <div class="snapshot-label">${snap.label}</div>
                        <div class="snapshot-details">${time} • ${memMB} MB • ${snap.domNodes} DOM nodes</div>
                    </div>
                    <div class="snapshot-actions">
                        ${idx > 0 ? `<button onclick="window.memoryProfiler.compareSnapshotUI(${idx-1}, ${idx})">Compare</button>` : ''}
                        <button onclick="window.memoryProfiler.deleteSnapshot('${snap.id}')">Delete</button>
                    </div>
                </div>
            `;
        }).join('');

        div.innerHTML = `
            <div class="profiler-section">
                <div class="profiler-section-title">Snapshots (${this.snapshots.length})</div>
                <div class="snapshot-list">${snapshotsHtml}</div>
            </div>
        `;
    }

    renderLeaks() {
        const div = document.getElementById('profilerLeaks');
        if (!div) return;

        if (this.leaks.length === 0) {
            div.innerHTML = `
                <div class="profiler-section">
                    <div class="profiler-section-title">Potential Leaks</div>
                    <p style="color: #858585;">No leaks detected. Take snapshots and compare them to detect memory leaks.</p>
                </div>
            `;
            return;
        }

        const leaksHtml = this.leaks.map(leak => {
            const time = new Date(leak.timestamp).toLocaleTimeString();
            const icon = leak.severity === 'high' ? '🔴' : leak.severity === 'medium' ? '🟡' : '🟢';
            
            return `
                <div class="leak-item ${leak.severity}">
                    <div class="leak-icon">${icon}</div>
                    <div class="leak-info">
                        <div class="leak-message">${leak.message}</div>
                        <div class="leak-time">${leak.type} • ${time}</div>
                    </div>
                </div>
            `;
        }).join('');

        div.innerHTML = `
            <div class="profiler-section">
                <div class="profiler-section-title">Potential Leaks (${this.leaks.length})</div>
                <div class="leak-list">${leaksHtml}</div>
            </div>
        `;
    }

    compareSnapshotUI(idx1, idx2) {
        const snap1 = this.snapshots[idx1];
        const snap2 = this.snapshots[idx2];
        
        const comparison = this.compareSnapshots(snap1.id, snap2.id);
        
        const memDeltaMB = (comparison.memoryDelta / 1024 / 1024).toFixed(2);
        const memSign = comparison.memoryDelta >= 0 ? '+' : '';
        
        alert(`Snapshot Comparison:\n\n` +
            `Memory: ${memSign}${memDeltaMB} MB\n` +
            `DOM Nodes: ${comparison.domNodesDelta >= 0 ? '+' : ''}${comparison.domNodesDelta}\n` +
            `Event Listeners: ${comparison.listenersDelta >= 0 ? '+' : ''}${comparison.listenersDelta}\n` +
            `Time: ${(comparison.timeDelta / 1000).toFixed(1)}s`);
        
        this.renderLeaks();
    }

    deleteSnapshot(id) {
        this.snapshots = this.snapshots.filter(s => s.id !== id);
        this.renderSnapshots();
    }

    runLeakDetection() {
        if (this.snapshots.length < 2) {
            if (window.errorHandler) {
                window.errorHandler.showInfo('Need at least 2 snapshots to detect leaks');
            }
            return;
        }

        // Compare last two snapshots
        const last = this.snapshots.length - 1;
        this.compareSnapshots(this.snapshots[last - 1].id, this.snapshots[last].id);
        
        this.renderLeaks();
        
        if (this.leaks.length > 0) {
            if (window.errorHandler) {
                window.errorHandler.showWarning(`Detected ${this.leaks.length} potential memory issues`);
            }
        } else {
            if (window.errorHandler) {
                window.errorHandler.showSuccess('No memory leaks detected');
            }
        }
    }

    forceGC() {
        // Can only force GC in DevTools
        if (window.gc) {
            window.gc();
            if (window.errorHandler) {
                window.errorHandler.showSuccess('Garbage collection triggered');
            }
            setTimeout(() => {
                this.renderCurrent();
            }, 100);
        } else {
            if (window.errorHandler) {
                window.errorHandler.showInfo('Force GC not available. Run Chrome with --expose-gc flag.');
            }
        }
    }

    closeProfiler() {
        const modal = document.getElementById('memoryProfilerModal');
        if (modal) {
            modal.remove();
        }
    }
}

// Create global instance
window.memoryProfiler = new MemoryProfiler();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MemoryProfiler;
}

console.log('[MemoryProfiler] Memory profiler ready');

