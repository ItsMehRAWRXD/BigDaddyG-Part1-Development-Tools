/**
 * Game Development Panel for MyCopilot++ IDE
 * Complete AAA game development workflow
 */

class GameDevPanel {
    constructor() {
        this.projectPath = null;
        this.buildConfig = {};
        this.init();
    }

    init() {
        console.log('[GAMEDEV] Initializing Game Development Panel...');
        this.createPanel();
        this.setupEventListeners();
    }

    createPanel() {
        const panel = document.createElement('div');
        panel.id = 'gameDevPanel';
        panel.className = 'game-dev-panel';
        panel.style.display = 'none';
        panel.innerHTML = `
            <div class="game-dev-header">
                <h2>🎮 Game Development Pipeline</h2>
                <button class="close-btn" id="closeGameDevBtn">×</button>
            </div>
            
            <div class="game-dev-content">
                <!-- Project Setup -->
                <div class="game-dev-section">
                    <h3>📁 Project Setup</h3>
                    <div class="form-group">
                        <label>Project Path:</label>
                        <div class="input-with-button">
                            <input type="text" id="gameProjectPath" placeholder="D:\\MyGame">
                            <button id="browseGameProject">Browse</button>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Build System:</label>
                        <select id="gameBuildSystem">
                            <option value="Custom">Custom (Omega Compilers)</option>
                            <option value="CMake">CMake</option>
                            <option value="Unreal">Unreal Engine</option>
                            <option value="Unity">Unity</option>
                        </select>
                    </div>
                </div>

                <!-- Asset Pipeline -->
                <div class="game-dev-section">
                    <h3>🎨 Asset Pipeline</h3>
                    <div class="pipeline-options">
                        <label>
                            <input type="checkbox" id="convertTextures" checked>
                            Convert Textures (PNG/JPG → DDS/BC7)
                        </label>
                        <label>
                            <input type="checkbox" id="convertModels" checked>
                            Convert Models (FBX/OBJ → glTF)
                        </label>
                        <label>
                            <input type="checkbox" id="convertAudio" checked>
                            Convert Audio (WAV → OGG/MP3)
                        </label>
                        <label>
                            <input type="checkbox" id="compileShaders" checked>
                            Compile Shaders (HLSL/GLSL → Bytecode)
                        </label>
                    </div>
                </div>

                <!-- Resource Management -->
                <div class="game-dev-section">
                    <h3>📦 Resource Management</h3>
                    <div class="pipeline-options">
                        <label>
                            <input type="checkbox" id="createAssetBundle" checked>
                            Create Asset Bundle (.pak)
                        </label>
                        <label>
                            <input type="checkbox" id="compressAssets" checked>
                            Compress Assets (GZip/LZ4)
                        </label>
                    </div>
                </div>

                <!-- Distribution -->
                <div class="game-dev-section">
                    <h3>🚀 Distribution</h3>
                    <div class="pipeline-options">
                        <label>
                            <input type="checkbox" id="createInstaller" checked>
                            Create Installer (MSI/ZIP)
                        </label>
                        <label>
                            <input type="checkbox" id="publishSteam">
                            Publish to Steam
                        </label>
                    </div>
                    <div class="form-group" id="steamSettings" style="display: none;">
                        <label>Steam App ID:</label>
                        <input type="text" id="steamAppId" placeholder="123456">
                        <label>Steam Depot ID:</label>
                        <input type="text" id="steamDepotId" placeholder="123457">
                    </div>
                </div>

                <!-- Build Actions -->
                <div class="game-dev-actions">
                    <button class="build-btn primary" id="buildCompleteGame">
                        🎮 Build Complete Game
                    </button>
                    <button class="build-btn" id="buildAssetsOnly">
                        🎨 Process Assets Only
                    </button>
                    <button class="build-btn" id="buildCodeOnly">
                        💻 Build Code Only
                    </button>
                    <button class="build-btn" id="packageOnly">
                        📦 Package Only
                    </button>
                </div>

                <!-- Build Output -->
                <div class="game-dev-section">
                    <h3>📊 Build Output</h3>
                    <div id="gameDevOutput" class="build-output"></div>
                </div>

                <!-- Quick Actions -->
                <div class="game-dev-section">
                    <h3>⚡ Quick Actions</h3>
                    <div class="quick-actions">
                        <button class="quick-btn" id="newGameProject">New Game Project</button>
                        <button class="quick-btn" id="importAssets">Import Assets</button>
                        <button class="quick-btn" id="testBuild">Test Build</button>
                        <button class="quick-btn" id="cleanBuild">Clean Build</button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(panel);
    }

    setupEventListeners() {
        // Close button
        document.getElementById('closeGameDevBtn')?.addEventListener('click', () => {
            this.toggle();
        });

        // Browse project
        document.getElementById('browseGameProject')?.addEventListener('click', async () => {
            const path = await window.electronAPI?.invoke('show-open-dialog', {
                properties: ['openDirectory']
            });
            if (path && !path.canceled) {
                document.getElementById('gameProjectPath').value = path.filePaths[0];
                this.projectPath = path.filePaths[0];
            }
        });

        // Steam settings toggle
        document.getElementById('publishSteam')?.addEventListener('change', (e) => {
            document.getElementById('steamSettings').style.display = 
                e.target.checked ? 'block' : 'none';
        });

        // Build actions
        document.getElementById('buildCompleteGame')?.addEventListener('click', () => {
            this.buildCompleteGame();
        });

        document.getElementById('buildAssetsOnly')?.addEventListener('click', () => {
            this.buildAssets();
        });

        document.getElementById('buildCodeOnly')?.addEventListener('click', () => {
            this.buildCode();
        });

        document.getElementById('packageOnly')?.addEventListener('click', () => {
            this.packageGame();
        });

        // Quick actions
        document.getElementById('newGameProject')?.addEventListener('click', () => {
            this.createNewProject();
        });

        document.getElementById('importAssets')?.addEventListener('click', () => {
            this.importAssets();
        });

        document.getElementById('testBuild')?.addEventListener('click', () => {
            this.testBuild();
        });

        document.getElementById('cleanBuild')?.addEventListener('click', () => {
            this.cleanBuild();
        });
    }

    async buildCompleteGame() {
        const projectPath = document.getElementById('gameProjectPath').value;
        if (!projectPath) {
            this.log('ERROR: Please select a project path', 'error');
            return;
        }

        this.log('🎮 Starting complete game build pipeline...', 'info');

        const config = {
            BuildSystem: document.getElementById('gameBuildSystem').value,
            ConvertTextures: document.getElementById('convertTextures').checked,
            ConvertModels: document.getElementById('convertModels').checked,
            ConvertAudio: document.getElementById('convertAudio').checked,
            CompileShaders: document.getElementById('compileShaders').checked,
            CreateAssetBundle: document.getElementById('createAssetBundle').checked,
            CompressAssets: document.getElementById('compressAssets').checked,
            CreateInstaller: document.getElementById('createInstaller').checked,
            PublishToSteam: document.getElementById('publishSteam').checked,
            SteamAppId: document.getElementById('steamAppId').value,
            SteamDepotId: document.getElementById('steamDepotId').value
        };

        try {
            // Call PowerShell game dev pipeline
            const result = await window.electronAPI?.invoke('game-dev-build', {
                projectPath,
                config
            });

            if (result.success) {
                this.log('✅ BUILD COMPLETE!', 'success');
                this.log(`Output: ${result.outputPath}`, 'info');
                this.log(`Installer: ${result.installer}`, 'info');
                this.log(`Total Time: ${result.buildTime}s`, 'info');
            } else {
                this.log(`❌ Build failed: ${result.error}`, 'error');
            }
        } catch (error) {
            this.log(`❌ Error: ${error.message}`, 'error');
        }
    }

    async buildAssets() {
        this.log('🎨 Processing assets...', 'info');
        
        const projectPath = document.getElementById('gameProjectPath').value;
        if (!projectPath) {
            this.log('ERROR: Please select a project path', 'error');
            return;
        }

        try {
            const result = await window.electronAPI?.invoke('game-dev-assets', {
                projectPath,
                textures: document.getElementById('convertTextures').checked,
                models: document.getElementById('convertModels').checked,
                audio: document.getElementById('convertAudio').checked,
                shaders: document.getElementById('compileShaders').checked
            });

            if (result.success) {
                this.log('✅ Assets processed successfully', 'success');
            }
        } catch (error) {
            this.log(`❌ Error: ${error.message}`, 'error');
        }
    }

    async buildCode() {
        this.log('💻 Building game code...', 'info');
        
        const projectPath = document.getElementById('gameProjectPath').value;
        const buildSystem = document.getElementById('gameBuildSystem').value;
        
        try {
            const result = await window.electronAPI?.invoke('game-dev-code', {
                projectPath,
                buildSystem
            });

            if (result.success) {
                this.log('✅ Code built successfully', 'success');
            }
        } catch (error) {
            this.log(`❌ Error: ${error.message}`, 'error');
        }
    }

    async packageGame() {
        this.log('📦 Packaging game...', 'info');
        
        const projectPath = document.getElementById('gameProjectPath').value;
        
        try {
            const result = await window.electronAPI?.invoke('game-dev-package', {
                projectPath,
                createBundle: document.getElementById('createAssetBundle').checked,
                compress: document.getElementById('compressAssets').checked,
                createInstaller: document.getElementById('createInstaller').checked
            });

            if (result.success) {
                this.log('✅ Game packaged successfully', 'success');
                this.log(`Package: ${result.packagePath}`, 'info');
            }
        } catch (error) {
            this.log(`❌ Error: ${error.message}`, 'error');
        }
    }

    async createNewProject() {
        const name = await window.ide?.showInputDialog('Enter game project name:', 'MyAwesomeGame');
        if (!name) return;

        const path = await window.electronAPI?.invoke('show-open-dialog', {
            properties: ['openDirectory']
        });

        if (path && !path.canceled) {
            const projectPath = `${path.filePaths[0]}\\${name}`;
            
            this.log(`Creating new game project: ${name}`, 'info');
            
            // Create project structure
            const structure = {
                projectPath,
                folders: ['Source', 'Assets/Textures', 'Assets/Models', 'Assets/Audio', 'Shaders', 'Bin', 'Build']
            };

            const result = await window.electronAPI?.invoke('create-game-project', structure);
            
            if (result.success) {
                this.log('✅ Project created successfully', 'success');
                document.getElementById('gameProjectPath').value = projectPath;
                this.projectPath = projectPath;
            }
        }
    }

    async importAssets() {
        const paths = await window.electronAPI?.invoke('show-open-dialog', {
            properties: ['openFile', 'multiSelections'],
            filters: [
                { name: 'Assets', extensions: ['png', 'jpg', 'fbx', 'obj', 'wav', 'mp3', 'hlsl', 'glsl'] }
            ]
        });

        if (paths && !paths.canceled) {
            this.log(`Importing ${paths.filePaths.length} asset(s)...`, 'info');
            // Copy to project assets folder
            for (const file of paths.filePaths) {
                this.log(`  ✓ ${file}`, 'success');
            }
        }
    }

    async testBuild() {
        this.log('🧪 Running test build...', 'info');
        // Quick build for testing
        await this.buildCode();
    }

    async cleanBuild() {
        const projectPath = document.getElementById('gameProjectPath').value;
        if (!projectPath) return;

        this.log('🧹 Cleaning build artifacts...', 'info');
        
        const result = await window.electronAPI?.invoke('clean-game-build', { projectPath });
        
        if (result.success) {
            this.log('✅ Build cleaned', 'success');
        }
    }

    log(message, type = 'info') {
        const output = document.getElementById('gameDevOutput');
        if (!output) return;

        const entry = document.createElement('div');
        entry.className = `log-entry log-${type}`;
        
        const timestamp = new Date().toLocaleTimeString();
        entry.innerHTML = `<span class="log-time">[${timestamp}]</span> ${message}`;
        
        output.appendChild(entry);
        output.scrollTop = output.scrollHeight;
    }

    toggle() {
        const panel = document.getElementById('gameDevPanel');
        if (panel) {
            panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
        }
    }
}

// Initialize
if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.gameDevPanel = new GameDevPanel();
        });
    } else {
        window.gameDevPanel = new GameDevPanel();
    }
}

