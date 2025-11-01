/**
 * Task Runner
 * Executes build scripts (npm, make, gradle, etc.)
 */

class TaskRunner {
    constructor() {
        this.tasks = [];
        this.runningTasks = new Map();
        this.taskHistory = [];
        this.storageKey = 'mycopilot-ide-tasks';
        
        this.init();
    }

    init() {
        console.log('[TaskRunner] Initializing...');
        this.loadTasks();
        this.detectTasks();
        this.createPanel();
    }

    loadTasks() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                this.tasks = JSON.parse(stored);
                console.log(`[TaskRunner] Loaded ${this.tasks.length} tasks`);
            }
        } catch (error) {
            console.error('[TaskRunner] Error loading tasks:', error);
            this.tasks = [];
        }
    }

    saveTasks() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.tasks));
            return true;
        } catch (error) {
            console.error('[TaskRunner] Error saving tasks:', error);
            return false;
        }
    }

    async detectTasks() {
        // Detect common task files in workspace
        const taskFiles = [
            { file: 'package.json', type: 'npm' },
            { file: 'Makefile', type: 'make' },
            { file: 'build.gradle', type: 'gradle' },
            { file: 'pom.xml', type: 'maven' },
            { file: 'Cargo.toml', type: 'cargo' },
            { file: 'go.mod', type: 'go' }
        ];

        for (const { file, type } of taskFiles) {
            if (window.electronAPI && window.electronAPI.pathExists) {
                const workspaceRoot = window.ide?.workspaceRoot || 'D:\\';
                const filePath = `${workspaceRoot}\\${file}`;
                
                try {
                    const exists = await window.electronAPI.pathExists(filePath);
                    if (exists) {
                        await this.loadTasksFromFile(filePath, type);
                    }
                } catch (error) {
                    console.warn(`[TaskRunner] Could not check ${file}:`, error);
                }
            }
        }
    }

    async loadTasksFromFile(filePath, type) {
        try {
            if (type === 'npm' && window.electronAPI && window.electronAPI.readFile) {
                const content = await window.electronAPI.readFile(filePath);
                const packageJson = JSON.parse(content);
                
                if (packageJson.scripts) {
                    Object.entries(packageJson.scripts).forEach(([name, command]) => {
                        if (!this.tasks.find(t => t.name === name && t.type === 'npm')) {
                            this.tasks.push({
                                id: this.generateId(),
                                name,
                                command: `npm run ${name}`,
                                type: 'npm',
                                description: `Run npm script: ${name}`,
                                auto: false
                            });
                        }
                    });
                    this.saveTasks();
                    console.log('[TaskRunner] Detected npm scripts');
                }
            }
        } catch (error) {
            console.error('[TaskRunner] Error loading tasks from file:', error);
        }
    }

    createPanel() {
        // Task runner panel is integrated into the IDE
        console.log('[TaskRunner] Panel ready');
    }

    addTask(task) {
        const newTask = {
            id: this.generateId(),
            name: task.name || 'New Task',
            command: task.command || '',
            type: task.type || 'custom',
            description: task.description || '',
            auto: task.auto || false,
            ...task
        };

        this.tasks.push(newTask);
        this.saveTasks();
        console.log(`[TaskRunner] Added task: ${newTask.name}`);
        return newTask;
    }

    removeTask(id) {
        const index = this.tasks.findIndex(t => t.id === id);
        if (index !== -1) {
            this.tasks.splice(index, 1);
            this.saveTasks();
            return true;
        }
        return false;
    }

    async runTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) {
            console.warn(`[TaskRunner] Task ${id} not found`);
            return false;
        }

        console.log(`[TaskRunner] Running task: ${task.name}`);
        
        // Log to output panel
        if (window.outputPanel) {
            window.outputPanel.info('task-runner', `Starting task: ${task.name}`);
            window.outputPanel.info('task-runner', `Command: ${task.command}`);
        }

        const runId = this.generateId();
        this.runningTasks.set(runId, {
            task,
            startTime: Date.now(),
            output: []
        });

        try {
            // Execute via terminal backend or direct execution
            if (window.ide && window.ide.newTerminal) {
                // Open terminal and run command
                window.ide.newTerminal();
                
                // Wait a bit for terminal to initialize
                setTimeout(() => {
                    if (window.terminalManager && window.terminalManager.sendInputToActiveTerminal) {
                        window.terminalManager.sendInputToActiveTerminal(task.command + '\n');
                    }
                }, 500);
            }

            // Record in history
            this.taskHistory.unshift({
                task,
                timestamp: Date.now(),
                success: true
            });

            // Keep only last 50 runs
            if (this.taskHistory.length > 50) {
                this.taskHistory = this.taskHistory.slice(0, 50);
            }

            if (window.outputPanel) {
                window.outputPanel.success('task-runner', `Task started: ${task.name}`);
            }

            return true;
        } catch (error) {
            console.error('[TaskRunner] Error running task:', error);
            
            if (window.outputPanel) {
                window.outputPanel.error('task-runner', `Task failed: ${error.message}`);
            }

            this.taskHistory.unshift({
                task,
                timestamp: Date.now(),
                success: false,
                error: error.message
            });

            return false;
        } finally {
            this.runningTasks.delete(runId);
        }
    }

    stopTask(id) {
        // Stop running task
        for (const [runId, run] of this.runningTasks.entries()) {
            if (run.task.id === id) {
                this.runningTasks.delete(runId);
                console.log(`[TaskRunner] Stopped task: ${run.task.name}`);
                
                if (window.outputPanel) {
                    window.outputPanel.warn('task-runner', `Task stopped: ${run.task.name}`);
                }
                
                return true;
            }
        }
        return false;
    }

    getAllTasks() {
        return [...this.tasks];
    }

    getTasksByType(type) {
        return this.tasks.filter(t => t.type === type);
    }

    getRunningTasks() {
        return Array.from(this.runningTasks.values());
    }

    showTaskPanel() {
        const modal = document.createElement('div');
        modal.className = 'task-runner-modal';
        modal.innerHTML = `
            <div class="task-modal-overlay"></div>
            <div class="task-modal-content">
                <div class="task-header">
                    <h2>Task Runner</h2>
                    <button class="task-close" onclick="this.closest('.task-runner-modal').remove()">×</button>
                </div>
                <div class="task-tabs">
                    <button class="task-tab active" data-tab="tasks">Tasks</button>
                    <button class="task-tab" data-tab="history">History</button>
                    <button class="task-tab" data-tab="create">Create Task</button>
                </div>
                <div class="task-body">
                    <div class="task-tab-content active" id="tasksTab">
                        ${this.renderTasksList()}
                    </div>
                    <div class="task-tab-content" id="historyTab">
                        ${this.renderHistory()}
                    </div>
                    <div class="task-tab-content" id="createTab">
                        ${this.renderCreateForm()}
                    </div>
                </div>
            </div>

            <style>
                .task-runner-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    z-index: 10000;
                }

                .task-modal-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.7);
                }

                .task-modal-content {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 700px;
                    max-height: 80vh;
                    background: #252526;
                    border: 1px solid #454545;
                    border-radius: 4px;
                    display: flex;
                    flex-direction: column;
                }

                .task-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 16px;
                    border-bottom: 1px solid #3c3c3c;
                }

                .task-header h2 {
                    margin: 0;
                    color: #ccc;
                    font-size: 16px;
                }

                .task-close {
                    background: none;
                    border: none;
                    color: #ccc;
                    font-size: 24px;
                    cursor: pointer;
                    padding: 0;
                    width: 30px;
                    height: 30px;
                }

                .task-close:hover {
                    background: #3c3c3c;
                    border-radius: 3px;
                }

                .task-tabs {
                    display: flex;
                    border-bottom: 1px solid #3c3c3c;
                }

                .task-tab {
                    padding: 12px 24px;
                    background: none;
                    border: none;
                    color: #858585;
                    cursor: pointer;
                    font-size: 13px;
                    border-bottom: 2px solid transparent;
                }

                .task-tab:hover {
                    color: #ccc;
                }

                .task-tab.active {
                    color: #fff;
                    border-bottom-color: #007acc;
                }

                .task-body {
                    flex: 1;
                    overflow-y: auto;
                    padding: 16px;
                }

                .task-tab-content {
                    display: none;
                }

                .task-tab-content.active {
                    display: block;
                }

                .task-item {
                    padding: 12px;
                    background: #2d2d30;
                    border-radius: 3px;
                    margin-bottom: 8px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .task-item:hover {
                    background: #3c3c3c;
                }

                .task-info {
                    flex: 1;
                }

                .task-name {
                    font-size: 14px;
                    font-weight: 600;
                    color: #d4d4d4;
                    margin-bottom: 4px;
                }

                .task-command {
                    font-size: 11px;
                    font-family: 'Consolas', monospace;
                    color: #858585;
                }

                .task-actions {
                    display: flex;
                    gap: 8px;
                }

                .task-btn {
                    padding: 6px 12px;
                    background: #0e639c;
                    border: none;
                    color: #fff;
                    border-radius: 3px;
                    cursor: pointer;
                    font-size: 12px;
                }

                .task-btn:hover {
                    background: #1177bb;
                }

                .task-btn.danger {
                    background: #f48771;
                }

                .task-btn.danger:hover {
                    background: #ff6b6b;
                }

                .task-form {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                }

                .task-form input,
                .task-form select,
                .task-form textarea {
                    padding: 8px 12px;
                    background: #3c3c3c;
                    border: 1px solid #555;
                    border-radius: 3px;
                    color: #d4d4d4;
                    font-size: 13px;
                }

                .task-form button {
                    padding: 8px 16px;
                    background: #0e639c;
                    border: none;
                    color: #fff;
                    border-radius: 3px;
                    cursor: pointer;
                    font-size: 13px;
                }

                .task-form button:hover {
                    background: #1177bb;
                }

                .history-item {
                    padding: 10px;
                    background: #2d2d30;
                    border-radius: 3px;
                    margin-bottom: 8px;
                    border-left: 3px solid #007acc;
                }

                .history-item.failed {
                    border-left-color: #f48771;
                }

                .history-time {
                    font-size: 11px;
                    color: #858585;
                }

                .history-task-name {
                    font-size: 13px;
                    color: #d4d4d4;
                    margin: 4px 0;
                }
            </style>
        `;

        document.body.appendChild(modal);

        // Setup tab switching
        modal.querySelectorAll('.task-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                modal.querySelectorAll('.task-tab').forEach(t => t.classList.remove('active'));
                modal.querySelectorAll('.task-tab-content').forEach(c => c.classList.remove('active'));
                tab.classList.add('active');
                modal.querySelector(`#${tab.dataset.tab}Tab`).classList.add('active');
            });
        });

        // Close on overlay click
        modal.querySelector('.task-modal-overlay').addEventListener('click', () => {
            modal.remove();
        });
    }

    renderTasksList() {
        if (this.tasks.length === 0) {
            return '<p style="color: #858585;">No tasks found. Create one or open a project with package.json/Makefile.</p>';
        }

        return this.tasks.map(task => `
            <div class="task-item">
                <div class="task-info">
                    <div class="task-name">${task.name}</div>
                    <div class="task-command">${task.command}</div>
                </div>
                <div class="task-actions">
                    <button class="task-btn" onclick="window.taskRunner.runTask('${task.id}'); this.closest('.task-runner-modal').remove();">▶ Run</button>
                    ${task.type === 'custom' ? `<button class="task-btn danger" onclick="window.taskRunner.removeTask('${task.id}'); window.taskRunner.showTaskPanel();">Delete</button>` : ''}
                </div>
            </div>
        `).join('');
    }

    renderHistory() {
        if (this.taskHistory.length === 0) {
            return '<p style="color: #858585;">No task history yet.</p>';
        }

        return this.taskHistory.map(entry => `
            <div class="history-item ${entry.success ? '' : 'failed'}">
                <div class="history-time">${new Date(entry.timestamp).toLocaleString()}</div>
                <div class="history-task-name">${entry.task.name}</div>
                ${entry.error ? `<div style="color: #f48771; font-size: 11px;">${entry.error}</div>` : ''}
            </div>
        `).join('');
    }

    renderCreateForm() {
        return `
            <form class="task-form" onsubmit="event.preventDefault(); window.taskRunner.createTaskFromForm(this);">
                <input type="text" name="name" placeholder="Task name" required>
                <input type="text" name="command" placeholder="Command (e.g., npm run build)" required>
                <select name="type">
                    <option value="custom">Custom</option>
                    <option value="npm">NPM</option>
                    <option value="make">Make</option>
                    <option value="gradle">Gradle</option>
                    <option value="maven">Maven</option>
                    <option value="cargo">Cargo</option>
                    <option value="go">Go</option>
                </select>
                <textarea name="description" placeholder="Description (optional)"></textarea>
                <button type="submit">Create Task</button>
            </form>
        `;
    }

    createTaskFromForm(form) {
        const formData = new FormData(form);
        const task = {
            name: formData.get('name'),
            command: formData.get('command'),
            type: formData.get('type'),
            description: formData.get('description')
        };

        this.addTask(task);
        
        if (window.ide && window.ide.showNotification) {
            window.ide.showNotification(`Task '${task.name}' created`);
        }
        
        this.showTaskPanel(); // Refresh
    }

    generateId() {
        return `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
}

// Create global instance
window.taskRunner = new TaskRunner();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TaskRunner;
}

console.log('[TaskRunner] Task runner initialized');

