/**
 * Build Tasks System (like VS Code tasks.json)
 */

class BuildTasksSystem {
    constructor() {
        this.tasks = [];
        this.tasksFile = '.mycopilot/tasks.json';
        this.init();
    }

    async init() {
        console.log('[BuildTasks] Initializing...');
        await this.loadTasks();
        this.createUI();
        console.log('[BuildTasks] Ready');
    }

    async loadTasks() {
        try {
            // Check if running in Electron environment
            if (window.electronAPI && window.electronAPI.invoke) {
                // Try to load tasks.json from workspace
                const tasksPath = await window.electronAPI.invoke('path-join', [
                    await window.electronAPI.invoke('get-workspace-path'),
                    this.tasksFile
                ]);

                const exists = await window.electronAPI.invoke('path-exists', tasksPath);
                
                if (exists) {
                    const content = await window.electronAPI.invoke('read-file', tasksPath);
                    const tasksConfig = JSON.parse(content);
                    this.tasks = tasksConfig.tasks || [];
                    console.log(`[BuildTasks] Loaded ${this.tasks.length} tasks`);
                } else {
                    // Create default tasks
                    this.tasks = this.getDefaultTasks();
                    await this.saveTasks();
                }
            } else {
                // Browser fallback - use localStorage
                const stored = localStorage.getItem('buildTasks');
                if (stored) {
                    const tasksConfig = JSON.parse(stored);
                    this.tasks = tasksConfig.tasks || [];
                    console.log(`[BuildTasks] Loaded ${this.tasks.length} tasks from browser storage`);
                } else {
                    this.tasks = this.getDefaultTasks();
                    await this.saveTasks();
                }
            }
        } catch (error) {
            console.error('[BuildTasks] Failed to load tasks:', error);
            this.tasks = this.getDefaultTasks();
        }
    }

    async saveTasks() {
        try {
            const tasksConfig = {
                version: "2.0.0",
                tasks: this.tasks
            };

            // Check if running in Electron environment
            if (window.electronAPI && window.electronAPI.invoke) {
                const tasksPath = await window.electronAPI.invoke('path-join', [
                    await window.electronAPI.invoke('get-workspace-path'),
                    this.tasksFile
                ]);

                // Ensure .mycopilot directory exists
                const dir = tasksPath.substring(0, tasksPath.lastIndexOf('\\'));
                await window.electronAPI.invoke('create-directory', dir);

                await window.electronAPI.invoke('write-file', tasksPath, JSON.stringify(tasksConfig, null, 2));
                console.log('[BuildTasks] Tasks saved to file system');
            } else {
                // Browser fallback - use localStorage
                localStorage.setItem('buildTasks', JSON.stringify(tasksConfig, null, 2));
                console.log('[BuildTasks] Tasks saved to browser storage');
            }
        } catch (error) {
            console.error('[BuildTasks] Failed to save tasks:', error);
        }
    }

    getDefaultTasks() {
        return [
            {
                label: "Build C Project",
                type: "compiler",
                command: "Invoke-UniversalCompiler",
                args: ["-Language", "c", "-SourceFile", "${file}", "-Output", "${fileDirname}\\${fileBasenameNoExtension}.exe"],
                group: {
                    kind: "build",
                    isDefault: true
                },
                problemMatcher: []
            },
            {
                label: "Build Rust Project",
                type: "compiler",
                command: "Invoke-UniversalCompiler",
                args: ["-Language", "rust", "-SourceFile", "${file}", "-Output", "${fileDirname}\\${fileBasenameNoExtension}.exe"],
                group: "build",
                problemMatcher: []
            },
            {
                label: "Build Python to EXE",
                type: "compiler",
                command: "Invoke-UniversalCompiler",
                args: ["-Language", "python", "-SourceFile", "${file}", "-Output", "${fileDirname}\\${fileBasenameNoExtension}.exe"],
                group: "build",
                problemMatcher: []
            },
            {
                label: "Run PowerShell Script",
                type: "shell",
                command: "pwsh",
                args: ["-File", "${file}"],
                group: "test",
                problemMatcher: []
            }
        ];
    }

    createUI() {
        // Add "Configure Tasks" to menu
        if (window.ide && window.ide.menu) {
            // This would be integrated into the menu system
        }
    }

    async runTask(taskLabel) {
        const task = this.tasks.find(t => t.label === taskLabel);
        if (!task) {
            console.error(`[BuildTasks] Task not found: ${taskLabel}`);
            return;
        }

        console.log(`[BuildTasks] Running task: ${taskLabel}`);
        
        // Show output console
        if (window.outputConsole) {
            window.outputConsole.show();
            window.outputConsole.clear();
            window.outputConsole.logBuild(`Running task: ${task.label}`);
        }

        try {
            // Replace variables
            const resolvedArgs = await this.resolveVariables(task.args || []);
            const resolvedCommand = await this.resolveVariables([task.command])[0];

            if (task.type === 'compiler') {
                await this.runCompilerTask(resolvedCommand, resolvedArgs);
            } else if (task.type === 'shell') {
                await this.runShellTask(resolvedCommand, resolvedArgs);
            }
        } catch (error) {
            if (window.outputConsole) {
                window.outputConsole.logError(`Task failed: ${error.message}`);
            }
            console.error('[BuildTasks] Task execution failed:', error);
        }
    }

    async runCompilerTask(command, args) {
        // Extract language and source file from args
        const langIndex = args.indexOf('-Language') + 1;
        const sourceIndex = args.indexOf('-SourceFile') + 1;
        const outputIndex = args.indexOf('-Output') + 1;

        if (langIndex > 0 && sourceIndex > 0 && outputIndex > 0) {
            const language = args[langIndex];
            const sourceFile = args[sourceIndex];
            const outputFile = args[outputIndex];

            const sourceContent = await window.electronAPI.invoke('read-file', sourceFile);

            const result = await window.electronAPI.invoke('compile-code', {
                language,
                source: sourceContent,
                target: 'Win64',
                outputFile
            });

            if (window.outputConsole) {
                if (result.success) {
                    window.outputConsole.logSuccess(`Compilation successful: ${result.output || outputFile}`);
                } else {
                    window.outputConsole.logError(`Compilation failed: ${result.error}`);
                }
            }
        }
    }

    async runShellTask(command, args) {
        const script = `${command} ${args.join(' ')}`;
        
        if (window.outputConsole) {
            window.outputConsole.logBuild(`Executing: ${script}`);
        }

        const result = await window.electronAPI.invoke('run-powershell', { script });

        if (window.outputConsole) {
            if (result.success) {
                window.outputConsole.logSuccess('Command executed successfully');
                if (result.output) {
                    window.outputConsole.log(result.output, 'info');
                }
            } else {
                window.outputConsole.logError(`Command failed: ${result.error}`);
            }
        }
    }

    async resolveVariables(strings) {
        const activeFile = window.ide?.editorManager?.getCurrentFile?.() || '';
        const workspaceRoot = await window.electronAPI.invoke('get-workspace-path');

        const variables = {
            '${file}': activeFile,
            '${fileBasename}': activeFile.split('\\').pop() || '',
            '${fileBasenameNoExtension}': (activeFile.split('\\').pop() || '').replace(/\.[^/.]+$/, ''),
            '${fileDirname}': activeFile.substring(0, activeFile.lastIndexOf('\\')) || '',
            '${workspaceFolder}': workspaceRoot,
            '${workspaceFolderBasename}': workspaceRoot.split('\\').pop() || ''
        };

        return strings.map(str => {
            let result = str;
            for (const [key, value] of Object.entries(variables)) {
                result = result.replace(new RegExp(key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), value);
            }
            return result;
        });
    }

    async createTask(taskConfig) {
        this.tasks.push(taskConfig);
        await this.saveTasks();
        console.log(`[BuildTasks] Task created: ${taskConfig.label}`);
    }

    async deleteTask(taskLabel) {
        this.tasks = this.tasks.filter(t => t.label !== taskLabel);
        await this.saveTasks();
        console.log(`[BuildTasks] Task deleted: ${taskLabel}`);
    }

    getTasksByGroup(groupKind) {
        return this.tasks.filter(t => t.group?.kind === groupKind || t.group === groupKind);
    }

    getDefaultBuildTask() {
        return this.tasks.find(t => t.group?.isDefault === true);
    }

    async runDefaultBuildTask() {
        const defaultTask = this.getDefaultBuildTask();
        if (defaultTask) {
            await this.runTask(defaultTask.label);
        } else {
            // Run first build task
            const buildTasks = this.getTasksByGroup('build');
            if (buildTasks.length > 0) {
                await this.runTask(buildTasks[0].label);
            } else {
                console.warn('[BuildTasks] No build task found');
            }
        }
    }
}

// Initialize
if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', async () => {
            window.buildTasks = new BuildTasksSystem();
        });
    } else {
        (async () => {
            window.buildTasks = new BuildTasksSystem();
        })();
    }
}

