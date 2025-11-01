/**
 * Extension Marketplace for MyCopilot-IDE
 * VS Code extension compatibility and marketplace system
 */

class ExtensionMarketplace {
    constructor() {
        this.extensions = new Map();
        this.installedExtensions = new Map();
        this.extensionHost = null;
        this.marketplaceAPI = 'https://marketplace.visualstudio.com/_apis/public/gallery';
        this.initializeMarketplace();
    }

    initializeMarketplace() {
        console.log('[EXTENSION MARKETPLACE] Initializing...');
        
        // Initialize extension host
        this.initializeExtensionHost();
        
        // Load built-in extensions
        this.loadBuiltInExtensions();
        
        // Load installed extensions
        this.loadInstalledExtensions();
        
        console.log('[EXTENSION MARKETPLACE] Initialized successfully');
    }

    initializeExtensionHost() {
        // Create extension host for running extensions
        this.extensionHost = {
            context: {},
            commands: new Map(),
            languages: new Map(),
            themes: new Map(),
            providers: new Map(),
            subscriptions: new Set()
        };
    }

    loadBuiltInExtensions() {
        // Load essential built-in extensions
        const builtInExtensions = [
            {
                id: 'builtin-javascript',
                name: 'JavaScript Language Support',
                version: '1.0.0',
                description: 'Built-in JavaScript language support',
                publisher: 'MyCopilot-IDE',
                builtin: true,
                capabilities: ['languages', 'syntax-highlighting', 'intellisense']
            },
            {
                id: 'builtin-typescript',
                name: 'TypeScript Language Support',
                version: '1.0.0',
                description: 'Built-in TypeScript language support',
                publisher: 'MyCopilot-IDE',
                builtin: true,
                capabilities: ['languages', 'type-checking', 'intellisense']
            },
            {
                id: 'builtin-python',
                name: 'Python Language Support',
                version: '1.0.0',
                description: 'Built-in Python language support',
                publisher: 'MyCopilot-IDE',
                builtin: true,
                capabilities: ['languages', 'debugging', 'intellisense']
            },
            {
                id: 'builtin-git',
                name: 'Git Integration',
                version: '1.0.0',
                description: 'Built-in Git integration',
                publisher: 'MyCopilot-IDE',
                builtin: true,
                capabilities: ['scm', 'git', 'version-control']
            },
            {
                id: 'builtin-themes',
                name: 'Built-in Themes',
                version: '1.0.0',
                description: 'Built-in theme collection',
                publisher: 'MyCopilot-IDE',
                builtin: true,
                capabilities: ['themes', 'ui']
            }
        ];

        for (const extension of builtInExtensions) {
            this.extensions.set(extension.id, extension);
            this.installedExtensions.set(extension.id, extension);
        }
    }

    async loadInstalledExtensions() {
        try {
            // Load installed extensions from local storage
            const installedData = localStorage.getItem('mycopilot-installed-extensions');
            if (installedData) {
                const installed = JSON.parse(installedData);
                for (const extension of installed) {
                    this.installedExtensions.set(extension.id, extension);
                }
            }
        } catch (error) {
            console.warn('[EXTENSION MARKETPLACE] Failed to load installed extensions:', error);
        }
    }

    // === Extension Management ===
    async searchExtensions(query, options = {}) {
        const { category = 'all', sortBy = 'relevance', maxResults = 50 } = options;
        
        try {
            // For demo purposes, return mock results
            // In a real implementation, this would query the VS Code marketplace API
            const mockResults = this.generateMockSearchResults(query, maxResults);
            
            return {
                success: true,
                extensions: mockResults,
                totalCount: mockResults.length,
                query: query,
                filters: { category, sortBy }
            };
        } catch (error) {
            console.error('[EXTENSION MARKETPLACE] Search failed:', error);
            return {
                success: false,
                error: error.message,
                extensions: []
            };
        }
    }

    async installExtension(extensionId, options = {}) {
        try {
            console.log(`[EXTENSION MARKETPLACE] Installing extension: ${extensionId}`);
            
            // Check if already installed
            if (this.installedExtensions.has(extensionId)) {
                return {
                    success: false,
                    error: 'Extension already installed',
                    extensionId: extensionId
                };
            }

            // Get extension details
            const extension = this.extensions.get(extensionId);
            if (!extension) {
                // Try to fetch from marketplace
                const fetched = await this.fetchExtensionFromMarketplace(extensionId);
                if (!fetched) {
                    throw new Error(`Extension ${extensionId} not found`);
                }
                extension = fetched;
            }

            // Download and install extension
            const installResult = await this.downloadAndInstallExtension(extension);
            
            if (installResult.success) {
                // Add to installed extensions
                this.installedExtensions.set(extensionId, extension);
                
                // Save to local storage
                await this.saveInstalledExtensions();
                
                // Activate extension
                await this.activateExtension(extensionId);
                
                console.log(`[EXTENSION MARKETPLACE] Successfully installed: ${extensionId}`);
            }

            return installResult;

        } catch (error) {
            console.error(`[EXTENSION MARKETPLACE] Installation failed for ${extensionId}:`, error);
            return {
                success: false,
                error: error.message,
                extensionId: extensionId
            };
        }
    }

    async uninstallExtension(extensionId) {
        try {
            console.log(`[EXTENSION MARKETPLACE] Uninstalling extension: ${extensionId}`);
            
            // Check if extension is installed
            if (!this.installedExtensions.has(extensionId)) {
                return {
                    success: false,
                    error: 'Extension not installed',
                    extensionId: extensionId
                };
            }

            // Deactivate extension first
            await this.deactivateExtension(extensionId);

            // Remove from installed extensions
            this.installedExtensions.delete(extensionId);
            
            // Save to local storage
            await this.saveInstalledExtensions();
            
            // Remove extension files
            await this.removeExtensionFiles(extensionId);

            console.log(`[EXTENSION MARKETPLACE] Successfully uninstalled: ${extensionId}`);
            
            return {
                success: true,
                extensionId: extensionId
            };

        } catch (error) {
            console.error(`[EXTENSION MARKETPLACE] Uninstallation failed for ${extensionId}:`, error);
            return {
                success: false,
                error: error.message,
                extensionId: extensionId
            };
        }
    }

    async updateExtension(extensionId) {
        try {
            console.log(`[EXTENSION MARKETPLACE] Updating extension: ${extensionId}`);
            
            // Get current extension
            const currentExtension = this.installedExtensions.get(extensionId);
            if (!currentExtension) {
                throw new Error('Extension not installed');
            }

            // Check for updates
            const latestVersion = await this.getLatestVersion(extensionId);
            if (!latestVersion || latestVersion === currentExtension.version) {
                return {
                    success: false,
                    error: 'Extension is already up to date',
                    extensionId: extensionId,
                    currentVersion: currentExtension.version
                };
            }

            // Download and install latest version
            const updateResult = await this.downloadAndInstallExtension({
                ...currentExtension,
                version: latestVersion
            });

            if (updateResult.success) {
                // Update installed extension
                this.installedExtensions.set(extensionId, {
                    ...currentExtension,
                    version: latestVersion
                });
                
                // Save to local storage
                await this.saveInstalledExtensions();
                
                console.log(`[EXTENSION MARKETPLACE] Successfully updated: ${extensionId}`);
            }

            return updateResult;

        } catch (error) {
            console.error(`[EXTENSION MARKETPLACE] Update failed for ${extensionId}:`, error);
            return {
                success: false,
                error: error.message,
                extensionId: extensionId
            };
        }
    }

    // === Extension Activation ===
    async activateExtension(extensionId) {
        try {
            const extension = this.installedExtensions.get(extensionId);
            if (!extension) {
                throw new Error(`Extension ${extensionId} not found`);
            }

            // Load extension manifest
            const manifest = await this.loadExtensionManifest(extensionId);
            
            // Create extension context
            const context = this.createExtensionContext(extension, manifest);
            
            // Load extension main file
            const extensionModule = await this.loadExtensionModule(extensionId);
            
            // Activate extension
            if (extensionModule && typeof extensionModule.activate === 'function') {
                await extensionModule.activate(context);
                console.log(`[EXTENSION MARKETPLACE] Activated extension: ${extensionId}`);
            }

            return {
                success: true,
                extensionId: extensionId,
                context: context
            };

        } catch (error) {
            console.error(`[EXTENSION MARKETPLACE] Activation failed for ${extensionId}:`, error);
            return {
                success: false,
                error: error.message,
                extensionId: extensionId
            };
        }
    }

    async deactivateExtension(extensionId) {
        try {
            // Get extension module
            const extensionModule = this.getExtensionModule(extensionId);
            
            // Deactivate extension
            if (extensionModule && typeof extensionModule.deactivate === 'function') {
                await extensionModule.deactivate();
                console.log(`[EXTENSION MARKETPLACE] Deactivated extension: ${extensionId}`);
            }

            return {
                success: true,
                extensionId: extensionId
            };

        } catch (error) {
            console.error(`[EXTENSION MARKETPLACE] Deactivation failed for ${extensionId}:`, error);
            return {
                success: false,
                error: error.message,
                extensionId: extensionId
            };
        }
    }

    // === Extension Host API ===
    createExtensionContext(extension, manifest) {
        return {
            extension: extension,
            manifest: manifest,
            subscriptions: new Set(),
            extensionPath: this.getExtensionPath(extension.id),
            globalState: this.createGlobalState(extension.id),
            workspaceState: this.createWorkspaceState(extension.id),
            secrets: this.createSecretsAPI(extension.id),
            extensionUri: this.getExtensionUri(extension.id),
            
            // Extension API methods
            subscriptions: {
                add: (subscription) => {
                    this.extensionHost.subscriptions.add(subscription);
                }
            },
            
            // Commands API
            registerCommand: (command, handler) => {
                this.extensionHost.commands.set(command, handler);
            },
            
            // Languages API
            registerLanguageProvider: (language, provider) => {
                this.extensionHost.languages.set(language, provider);
            },
            
            // Themes API
            registerTheme: (theme) => {
                this.extensionHost.themes.set(theme.id, theme);
            }
        };
    }

    // === VS Code Extension Compatibility ===
    async loadVSCodeExtension(extensionPath) {
        try {
            // Load VS Code extension package.json
            const packageJson = await this.loadPackageJson(extensionPath);
            
            // Check compatibility
            const compatibility = this.checkVSCodeCompatibility(packageJson);
            
            if (!compatibility.compatible) {
                throw new Error(`Extension not compatible: ${compatibility.reason}`);
            }

            // Convert VS Code extension to MyCopilot format
            const convertedExtension = this.convertVSCodeExtension(packageJson, extensionPath);
            
            // Install converted extension
            return await this.installExtension(convertedExtension.id, {
                source: 'vscode',
                originalPath: extensionPath
            });

        } catch (error) {
            console.error('[EXTENSION MARKETPLACE] VS Code extension loading failed:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    checkVSCodeCompatibility(packageJson) {
        const { engines } = packageJson;
        
        // Check VS Code version compatibility
        if (engines && engines.vscode) {
            const vscodeVersion = engines.vscode;
            // Basic compatibility check
            if (vscodeVersion.includes('^1.') || vscodeVersion.includes('^2.')) {
                return { compatible: true, reason: 'Compatible VS Code version' };
            }
        }

        // Check for unsupported features
        const unsupportedFeatures = this.checkUnsupportedFeatures(packageJson);
        if (unsupportedFeatures.length > 0) {
            return {
                compatible: false,
                reason: `Unsupported features: ${unsupportedFeatures.join(', ')}`,
                unsupportedFeatures: unsupportedFeatures
            };
        }

        return { compatible: true, reason: 'Compatible extension' };
    }

    checkUnsupportedFeatures(packageJson) {
        const unsupported = [];
        
        // Check for unsupported contribution points
        const unsupportedContributions = [
            'debuggers',
            'terminal',
            'taskProviders',
            'outputChannels'
        ];

        if (packageJson.contributes) {
            for (const contribution of unsupportedContributions) {
                if (packageJson.contributes[contribution]) {
                    unsupported.push(contribution);
                }
            }
        }

        return unsupported;
    }

    // === Utility Methods ===
    generateMockSearchResults(query, maxResults) {
        const mockExtensions = [
            {
                id: 'ms-python.python',
                name: 'Python',
                displayName: 'Python',
                description: 'Python language support',
                version: '2023.1.0',
                publisher: 'Microsoft',
                downloadCount: 15000000,
                rating: 4.8,
                categories: ['Programming Languages', 'Linters']
            },
            {
                id: 'ms-vscode.vscode-typescript-next',
                name: 'TypeScript Importer',
                displayName: 'TypeScript Importer',
                description: 'Automatic TypeScript imports',
                version: '1.0.0',
                publisher: 'pmneo',
                downloadCount: 500000,
                rating: 4.5,
                categories: ['Other']
            },
            {
                id: 'esbenp.prettier-vscode',
                name: 'Prettier',
                displayName: 'Prettier - Code formatter',
                description: 'Code formatter using prettier',
                version: '9.0.0',
                publisher: 'Prettier',
                downloadCount: 8000000,
                rating: 4.7,
                categories: ['Formatters']
            },
            {
                id: 'ms-vscode.vscode-json',
                name: 'JSON',
                displayName: 'JSON Language Features',
                description: 'JSON language support',
                version: '1.0.0',
                publisher: 'Microsoft',
                downloadCount: 12000000,
                rating: 4.6,
                categories: ['Programming Languages']
            },
            {
                id: 'bradlc.vscode-tailwindcss',
                name: 'Tailwind CSS IntelliSense',
                displayName: 'Tailwind CSS IntelliSense',
                description: 'IntelliSense for Tailwind CSS',
                version: '0.8.0',
                publisher: 'Tailwind Labs',
                downloadCount: 2000000,
                rating: 4.9,
                categories: ['Other']
            }
        ];

        // Filter by query
        const filtered = mockExtensions.filter(ext => 
            ext.name.toLowerCase().includes(query.toLowerCase()) ||
            ext.description.toLowerCase().includes(query.toLowerCase())
        );

        return filtered.slice(0, maxResults);
    }

    async fetchExtensionFromMarketplace(extensionId) {
        // Mock implementation - in real app would fetch from VS Code marketplace
        return null;
    }

    async downloadAndInstallExtension(extension) {
        // Mock implementation - in real app would download and install
        return { success: true, extension: extension };
    }

    async removeExtensionFiles(extensionId) {
        // Mock implementation - in real app would remove files
        return { success: true };
    }

    async getLatestVersion(extensionId) {
        // Mock implementation - in real app would check marketplace
        return null;
    }

    async loadExtensionManifest(extensionId) {
        // Mock implementation - in real app would load manifest
        return { name: extensionId, version: '1.0.0' };
    }

    async loadExtensionModule(extensionId) {
        // Mock implementation - in real app would load extension code
        return {
            activate: async (context) => {
                console.log(`Extension ${extensionId} activated`);
            },
            deactivate: async () => {
                console.log(`Extension ${extensionId} deactivated`);
            }
        };
    }

    getExtensionModule(extensionId) {
        // Return cached extension module
        return this.extensionHost.context[extensionId];
    }

    getExtensionPath(extensionId) {
        return `/extensions/${extensionId}`;
    }

    getExtensionUri(extensionId) {
        return `file://${this.getExtensionPath(extensionId)}`;
    }

    createGlobalState(extensionId) {
        return {
            get: (key) => {
                return localStorage.getItem(`extension-${extensionId}-global-${key}`);
            },
            set: (key, value) => {
                localStorage.setItem(`extension-${extensionId}-global-${key}`, value);
            }
        };
    }

    createWorkspaceState(extensionId) {
        return {
            get: (key) => {
                return localStorage.getItem(`extension-${extensionId}-workspace-${key}`);
            },
            set: (key, value) => {
                localStorage.setItem(`extension-${extensionId}-workspace-${key}`, value);
            }
        };
    }

    createSecretsAPI(extensionId) {
        return {
            get: async (key) => {
                // In a real implementation, this would use secure storage
                return localStorage.getItem(`extension-${extensionId}-secret-${key}`);
            },
            set: async (key, value) => {
                localStorage.setItem(`extension-${extensionId}-secret-${key}`, value);
            },
            delete: async (key) => {
                localStorage.removeItem(`extension-${extensionId}-secret-${key}`);
            }
        };
    }

    async saveInstalledExtensions() {
        const installed = Array.from(this.installedExtensions.values());
        localStorage.setItem('mycopilot-installed-extensions', JSON.stringify(installed));
    }

    convertVSCodeExtension(packageJson, extensionPath) {
        return {
            id: packageJson.name,
            name: packageJson.displayName || packageJson.name,
            version: packageJson.version,
            description: packageJson.description,
            publisher: packageJson.publisher,
            builtin: false,
            capabilities: this.extractCapabilities(packageJson),
            vscodeExtension: true,
            originalPath: extensionPath
        };
    }

    extractCapabilities(packageJson) {
        const capabilities = [];
        
        if (packageJson.contributes) {
            if (packageJson.contributes.languages) capabilities.push('languages');
            if (packageJson.contributes.grammars) capabilities.push('syntax-highlighting');
            if (packageJson.contributes.commands) capabilities.push('commands');
            if (packageJson.contributes.keybindings) capabilities.push('keybindings');
            if (packageJson.contributes.themes) capabilities.push('themes');
            if (packageJson.contributes.debuggers) capabilities.push('debugging');
        }

        return capabilities;
    }

    async loadPackageJson(extensionPath) {
        // Mock implementation - in real app would load package.json
        return {
            name: 'example-extension',
            displayName: 'Example Extension',
            version: '1.0.0',
            description: 'Example VS Code extension',
            publisher: 'example',
            engines: { vscode: '^1.0.0' }
        };
    }

    // === Public API ===
    getInstalledExtensions() {
        return Array.from(this.installedExtensions.values());
    }

    getExtension(extensionId) {
        return this.installedExtensions.get(extensionId);
    }

    isInstalled(extensionId) {
        return this.installedExtensions.has(extensionId);
    }

    getExtensionHost() {
        return this.extensionHost;
    }
}

// Create global instance
const extensionMarketplace = new ExtensionMarketplace();

// Export for use in the main IDE
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ExtensionMarketplace, extensionMarketplace };
}

// Make available globally for the IDE
if (typeof window !== 'undefined') {
    window.ExtensionMarketplace = ExtensionMarketplace;
    window.extensionMarketplace = extensionMarketplace;
}

console.log('[EXTENSION MARKETPLACE] Loaded successfully');
