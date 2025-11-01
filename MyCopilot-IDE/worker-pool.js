/**
 * Worker Pool
 * Manage multiple Web Workers for parallel processing
 */

class WorkerPool {
    constructor(workerScript, poolSize = navigator.hardwareConcurrency || 4) {
        this.workerScript = workerScript;
        this.poolSize = poolSize;
        this.workers = [];
        this.availableWorkers = [];
        this.taskQueue = [];
        this.stats = {
            totalTasks: 0,
            completedTasks: 0,
            failedTasks: 0,
            activeWorkers: 0
        };

        this.init();
    }

    /**
     * Initialize worker pool
     */
    init() {
        console.log(`[WorkerPool] Creating pool of ${this.poolSize} workers`);

        for (let i = 0; i < this.poolSize; i++) {
            try {
                const worker = new Worker(this.workerScript);
                worker.id = i;
                worker.busy = false;

                this.workers.push(worker);
                this.availableWorkers.push(worker);

                console.log(`[WorkerPool] Worker ${i} created`);
            } catch (error) {
                console.error(`[WorkerPool] Failed to create worker ${i}:`, error);
            }
        }

        console.log(`[WorkerPool] 🏊 Pool initialized with ${this.workers.length} workers`);
    }

    /**
     * Execute task on available worker
     */
    async execute(data) {
        this.stats.totalTasks++;

        return new Promise((resolve, reject) => {
            const task = {
                data,
                resolve,
                reject,
                timestamp: Date.now()
            };

            const worker = this.getAvailableWorker();

            if (worker) {
                this.runTask(worker, task);
            } else {
                // No workers available, queue the task
                this.taskQueue.push(task);
                console.log(`[WorkerPool] Task queued (queue size: ${this.taskQueue.length})`);
            }
        });
    }

    /**
     * Get available worker
     */
    getAvailableWorker() {
        return this.availableWorkers.shift() || null;
    }

    /**
     * Run task on worker
     */
    runTask(worker, task) {
        worker.busy = true;
        this.stats.activeWorkers++;

        const timeout = setTimeout(() => {
            console.warn(`[WorkerPool] Task timeout on worker ${worker.id}`);
            this.handleTaskComplete(worker, task, new Error('Task timeout'));
        }, 30000); // 30s timeout

        worker.onmessage = (event) => {
            clearTimeout(timeout);
            this.handleTaskComplete(worker, task, null, event.data);
        };

        worker.onerror = (error) => {
            clearTimeout(timeout);
            this.handleTaskComplete(worker, task, error);
        };

        // Send task to worker
        worker.postMessage(task.data);
        console.log(`[WorkerPool] Task assigned to worker ${worker.id}`);
    }

    /**
     * Handle task completion
     */
    handleTaskComplete(worker, task, error, result) {
        worker.busy = false;
        this.stats.activeWorkers--;

        if (error) {
            this.stats.failedTasks++;
            task.reject(error);
            console.error(`[WorkerPool] Task failed on worker ${worker.id}:`, error);
        } else {
            this.stats.completedTasks++;
            task.resolve(result);
            console.log(`[WorkerPool] Task completed on worker ${worker.id} (${Date.now() - task.timestamp}ms)`);
        }

        // Return worker to pool
        this.availableWorkers.push(worker);

        // Process next queued task
        if (this.taskQueue.length > 0) {
            const nextTask = this.taskQueue.shift();
            this.runTask(worker, nextTask);
        }
    }

    /**
     * Execute multiple tasks in parallel
     */
    async executeBatch(tasks) {
        console.log(`[WorkerPool] Executing batch of ${tasks.length} tasks`);
        const promises = tasks.map(task => this.execute(task));
        return await Promise.allSettled(promises);
    }

    /**
     * Execute tasks with progress callback
     */
    async executeWithProgress(tasks, progressCallback) {
        let completed = 0;
        const total = tasks.length;

        const promises = tasks.map(async (task) => {
            try {
                const result = await this.execute(task);
                completed++;
                progressCallback({
                    completed,
                    total,
                    progress: (completed / total) * 100
                });
                return result;
            } catch (error) {
                completed++;
                progressCallback({
                    completed,
                    total,
                    progress: (completed / total) * 100,
                    error
                });
                throw error;
            }
        });

        return await Promise.allSettled(promises);
    }

    /**
     * Get pool statistics
     */
    getStats() {
        return {
            ...this.stats,
            poolSize: this.poolSize,
            availableWorkers: this.availableWorkers.length,
            queueSize: this.taskQueue.length,
            utilization: this.poolSize > 0 
                ? ((this.stats.activeWorkers / this.poolSize) * 100).toFixed(2) + '%'
                : '0%',
            successRate: this.stats.totalTasks > 0
                ? ((this.stats.completedTasks / this.stats.totalTasks) * 100).toFixed(2) + '%'
                : '0%'
        };
    }

    /**
     * Terminate all workers
     */
    terminate() {
        console.log('[WorkerPool] Terminating all workers...');
        
        this.workers.forEach(worker => {
            worker.terminate();
        });

        this.workers = [];
        this.availableWorkers = [];
        this.taskQueue = [];

        console.log('[WorkerPool] All workers terminated');
    }

    /**
     * Clear task queue
     */
    clearQueue() {
        const count = this.taskQueue.length;
        this.taskQueue.forEach(task => {
            task.reject(new Error('Task cancelled'));
        });
        this.taskQueue = [];
        console.log(`[WorkerPool] Cleared ${count} queued tasks`);
    }
}

// Create example worker script inline
const createWorkerScript = () => {
    const workerCode = `
        // Generic worker that can handle different task types
        self.onmessage = function(event) {
            const { type, data } = event.data;
            
            try {
                let result;
                
                switch(type) {
                    case 'parse':
                        result = parseData(data);
                        break;
                    case 'lint':
                        result = lintCode(data);
                        break;
                    case 'format':
                        result = formatCode(data);
                        break;
                    case 'compute':
                        result = computeHeavy(data);
                        break;
                    default:
                        throw new Error('Unknown task type: ' + type);
                }
                
                self.postMessage({ success: true, result });
            } catch (error) {
                self.postMessage({ success: false, error: error.message });
            }
        };
        
        function parseData(data) {
            // Example: Parse JSON or code
            return { parsed: true, data };
        }
        
        function lintCode(code) {
            // Example: Lint code
            return { issues: [], warnings: [] };
        }
        
        function formatCode(code) {
            // Example: Format code
            return code.trim();
        }
        
        function computeHeavy(data) {
            // Example: Heavy computation
            let result = 0;
            for (let i = 0; i < data.iterations || 1000000; i++) {
                result += Math.sqrt(i);
            }
            return result;
        }
    `;

    const blob = new Blob([workerCode], { type: 'application/javascript' });
    return URL.createObjectURL(blob);
};

// Create global worker pool instance
const workerScriptUrl = createWorkerScript();
window.workerPool = new WorkerPool(workerScriptUrl);

console.log('[WorkerPool] 🏊 Worker Pool ready');

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (window.workerPool) {
        window.workerPool.terminate();
    }
});

