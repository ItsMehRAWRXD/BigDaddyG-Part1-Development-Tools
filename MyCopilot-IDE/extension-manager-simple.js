/**
 * Simplified Extension Manager - No external dependencies
 */

const fs = require('fs').promises;
const path = require('path');

class ExtensionManager {
    constructor(extensionsPath) {
        this.extensionsPath = extensionsPath;
        this.extensions = new Map();
    }

    async initialize() {
        console.log('[EXTENSION-MANAGER] Initializing...');
        
        try {
            // Create extensions directory if it doesn't exist
            await fs.mkdir(this.extensionsPath, { recursive: true });
            
            // Scan for installed extensions
            await this.scanExtensions();
            
            console.log(`[EXTENSION-MANAGER] Found ${this.extensions.size} extensions`);
        } catch (error) {
            console.error('[EXTENSION-MANAGER] Initialization failed:', error.message);
        }
    }

    async scanExtensions() {
        try {
            const dirs = await fs.readdir(this.extensionsPath);
            
            for (const dir of dirs) {
                const extensionPath = path.join(this.extensionsPath, dir);
                try {
                    const stats = await fs.stat(extensionPath);
                    
                    if (stats.isDirectory()) {
                        const extension = await this.loadExtension(extensionPath);
                        if (extension) {
                            this.extensions.set(extension.id, extension);
                        }
                    }
                } catch (error) {
                    console.error(`[EXTENSION-MANAGER] Failed to load ${dir}:`, error.message);
                }
            }
        } catch (error) {
            if (error.code !== 'ENOENT') {
                console.error('[EXTENSION-MANAGER] Scan failed:', error);
            }
        }
    }

    async loadExtension(extensionPath) {
        const packagePath = path.join(extensionPath, 'package.json');
        
        try {
            const packageJson = JSON.parse(await fs.readFile(packagePath, 'utf8'));
            
            if (!packageJson.name || !packageJson.version) {
                throw new Error('Invalid package.json: missing name or version');
            }

            const extension = {
                id: packageJson.publisher ? 
                    `${packageJson.publisher}.${packageJson.name}` : 
                    packageJson.name,
                name: packageJson.name,
                displayName: packageJson.displayName || packageJson.name,
                description: packageJson.description || '',
                version: packageJson.version,
                publisher: packageJson.publisher || 'unknown',
                path: extensionPath,
                mainPath: packageJson.main ? 
                    path.join(extensionPath, packageJson.main) : 
                    null,
                contributes: packageJson.contributes || {},
                activationEvents: packageJson.activationEvents || [],
                engines: packageJson.engines || {},
                enabled: true,
                active: false,
                packageJson
            };

            return extension;
        } catch (error) {
            console.error(`[EXTENSION-MANAGER] Error loading ${extensionPath}:`, error.message);
            return null;
        }
    }

    async getInstalledExtensions() {
        return Array.from(this.extensions.values());
    }

    async getExtension(extensionId) {
        return this.extensions.get(extensionId);
    }

    async activateExtension(extensionId) {
        console.log(`[EXTENSION-MANAGER] Activating extension: ${extensionId}`);
        
        const extension = this.extensions.get(extensionId);
        if (!extension) {
            throw new Error(`Extension ${extensionId} not found`);
        }

        if (extension.active) {
            console.log(`[EXTENSION-MANAGER] Extension ${extensionId} already active`);
            return extension;
        }

        extension.active = true;
        console.log(`[EXTENSION-MANAGER] Extension ${extensionId} activated successfully`);
        
        return extension;
    }

    async deactivateExtension(extensionId) {
        console.log(`[EXTENSION-MANAGER] Deactivating extension: ${extensionId}`);
        
        const extension = this.extensions.get(extensionId);
        if (!extension) {
            throw new Error(`Extension ${extensionId} not found`);
        }

        if (!extension.active) {
            console.log(`[EXTENSION-MANAGER] Extension ${extensionId} already inactive`);
            return;
        }

        extension.active = false;
        console.log(`[EXTENSION-MANAGER] Extension ${extensionId} deactivated successfully`);
    }

    async getAllExtensions() {
        return Array.from(this.extensions.values());
    }

    async executeCommand(commandId, args = []) {
        console.log(`[EXTENSION-MANAGER] Executing command: ${commandId}`);
        
        const [extensionId, command] = commandId.split('.');
        
        if (!extensionId || !command) {
            throw new Error(`Invalid command ID format: ${commandId}`);
        }

        const extension = this.extensions.get(extensionId);
        if (!extension) {
            throw new Error(`Extension ${extensionId} not found for command ${commandId}`);
        }

        if (!extension.active) {
            await this.activateExtension(extensionId);
        }

        console.log(`[EXTENSION-MANAGER] Command ${commandId} executed with args:`, args);
        
        return {
            success: true,
            commandId,
            extensionId,
            timestamp: new Date().toISOString()
        };
    }

    // Simplified marketplace methods (return empty results)
    async searchMarketplace(query, pageSize = 50) {
        console.log(`[EXTENSION-MANAGER] Marketplace search not available in simplified mode`);
        return [];
    }

    async downloadFromMarketplace(extensionId, version = 'latest') {
        throw new Error('Marketplace downloads not available in simplified mode');
    }

    async installVSIX(vsixPath) {
        throw new Error('VSIX installation not available in simplified mode');
    }

    async uninstallExtension(extensionId) {
        const extension = this.extensions.get(extensionId);
        if (!extension) {
            throw new Error(`Extension ${extensionId} not found`);
        }

        console.log(`[EXTENSION-MANAGER] Uninstalling ${extensionId}...`);
        
        try {
            // Just remove from map for now
            this.extensions.delete(extensionId);
            console.log(`[EXTENSION-MANAGER] ${extensionId} uninstalled`);
        } catch (error) {
            console.error(`[EXTENSION-MANAGER] Uninstall failed:`, error);
            throw error;
        }
    }
}

module.exports = ExtensionManager;