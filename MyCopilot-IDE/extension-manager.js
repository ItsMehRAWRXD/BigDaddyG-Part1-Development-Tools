/**
 * Extension Manager - Handles VSIX installation, updates, and management
 */

const fs = require('fs').promises;
const path = require('path');
const JSZip = require('jszip');
const { glob } = require('glob');
const https = require('https');
const http = require('http');

class ExtensionManager {
    constructor(extensionsPath) {
        this.extensionsPath = extensionsPath;
        this.extensions = new Map();
    }

    async initialize() {
        console.log('[EXTENSION-MANAGER] Initializing...');
        
        // Scan for installed extensions
        await this.scanExtensions();
        
        console.log(`[EXTENSION-MANAGER] Found ${this.extensions.size} extensions`);
    }

    /**
     * Scan extensions directory
     */
    async scanExtensions() {
        try {
            const dirs = await fs.readdir(this.extensionsPath);
            
            for (const dir of dirs) {
                const extensionPath = path.join(this.extensionsPath, dir);
                const stats = await fs.stat(extensionPath);
                
                if (stats.isDirectory()) {
                    try {
                        const extension = await this.loadExtension(extensionPath);
                        if (extension) {
                            this.extensions.set(extension.id, extension);
                        }
                    } catch (error) {
                        console.error(`[EXTENSION-MANAGER] Failed to load ${dir}:`, error.message);
                    }
                }
            }
        } catch (error) {
            if (error.code !== 'ENOENT') {
                console.error('[EXTENSION-MANAGER] Scan failed:', error);
            }
        }
    }

    /**
     * Load extension from directory
     */
    async loadExtension(extensionPath) {
        const packagePath = path.join(extensionPath, 'package.json');
        
        try {
            const packageJson = JSON.parse(await fs.readFile(packagePath, 'utf8'));
            
            // Validate required fields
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
                packageJson
            };

            return extension;
        } catch (error) {
            console.error(`[EXTENSION-MANAGER] Error loading ${extensionPath}:`, error.message);
            return null;
        }
    }

    /**
     * Install VSIX file
     */
    async installVSIX(vsixPath) {
        console.log(`[EXTENSION-MANAGER] Installing VSIX: ${vsixPath}`);

        try {
            // Read VSIX file
            const vsixData = await fs.readFile(vsixPath);
            const zip = await JSZip.loadAsync(vsixData);

            // Extract package.json
            const packageFile = zip.file('extension/package.json');
            if (!packageFile) {
                throw new Error('Invalid VSIX: package.json not found');
            }

            const packageJson = JSON.parse(await packageFile.async('string'));
            
            // Generate extension ID
            const extensionId = packageJson.publisher ? 
                `${packageJson.publisher}.${packageJson.name}` : 
                packageJson.name;

            // Check if already installed
            if (this.extensions.has(extensionId)) {
                const existing = this.extensions.get(extensionId);
                if (this.compareVersions(existing.version, packageJson.version) >= 0) {
                    throw new Error(`Extension ${extensionId} version ${existing.version} is already installed`);
                }
                console.log(`[EXTENSION-MANAGER] Upgrading ${extensionId} from ${existing.version} to ${packageJson.version}`);
                await this.uninstallExtension(extensionId);
            }

            // Create extension directory
            const extensionPath = path.join(this.extensionsPath, `${extensionId}-${packageJson.version}`);
            await fs.mkdir(extensionPath, { recursive: true });

            // Extract all files
            const files = Object.keys(zip.files);
            for (const file of files) {
                if (file.startsWith('extension/')) {
                    const zipEntry = zip.files[file];
                    const relativePath = file.substring('extension/'.length);
                    const targetPath = path.join(extensionPath, relativePath);

                    if (zipEntry.dir) {
                        await fs.mkdir(targetPath, { recursive: true });
                    } else {
                        const content = await zipEntry.async('nodebuffer');
                        await fs.mkdir(path.dirname(targetPath), { recursive: true });
                        await fs.writeFile(targetPath, content);
                    }
                }
            }

            // Load the extension
            const extension = await this.loadExtension(extensionPath);
            if (!extension) {
                throw new Error('Failed to load installed extension');
            }

            this.extensions.set(extensionId, extension);
            console.log(`[EXTENSION-MANAGER] Successfully installed ${extensionId}`);

            return extension;

        } catch (error) {
            console.error('[EXTENSION-MANAGER] Installation failed:', error);
            throw error;
        }
    }

    /**
     * Uninstall extension
     */
    async uninstallExtension(extensionId) {
        const extension = this.extensions.get(extensionId);
        if (!extension) {
            throw new Error(`Extension ${extensionId} not found`);
        }

        console.log(`[EXTENSION-MANAGER] Uninstalling ${extensionId}...`);

        try {
            // Delete extension directory
            await this.deleteDirectory(extension.path);
            
            // Remove from map
            this.extensions.delete(extensionId);
            
            console.log(`[EXTENSION-MANAGER] ${extensionId} uninstalled`);
        } catch (error) {
            console.error(`[EXTENSION-MANAGER] Uninstall failed:`, error);
            throw error;
        }
    }

    /**
     * Get all installed extensions
     */
    async getInstalledExtensions() {
        return Array.from(this.extensions.values());
    }

    /**
     * Get extension by ID
     */
    async getExtension(extensionId) {
        return this.extensions.get(extensionId);
    }

    /**
     * Enable/disable extension
     */
    async setExtensionEnabled(extensionId, enabled) {
        const extension = this.extensions.get(extensionId);
        if (extension) {
            extension.enabled = enabled;
            return true;
        }
        return false;
    }

    /**
     * Clear extension cache
     */
    async clearCache() {
        // Clear any cached data
        console.log('[EXTENSION-MANAGER] Cache cleared');
    }

    /**
     * Compare version strings
     */
    compareVersions(v1, v2) {
        const parts1 = v1.split('.').map(Number);
        const parts2 = v2.split('.').map(Number);
        
        for (let i = 0; i < Math.max(parts1.length, parts2.length); i++) {
            const p1 = parts1[i] || 0;
            const p2 = parts2[i] || 0;
            
            if (p1 > p2) return 1;
            if (p1 < p2) return -1;
        }
        
        return 0;
    }

    /**
     * Recursively delete directory
     */
    async deleteDirectory(dirPath) {
        const entries = await fs.readdir(dirPath, { withFileTypes: true });
        
        for (const entry of entries) {
            const fullPath = path.join(dirPath, entry.name);
            
            if (entry.isDirectory()) {
                await this.deleteDirectory(fullPath);
            } else {
                await fs.unlink(fullPath);
            }
        }
        
        await fs.rmdir(dirPath);
    }

    /**
     * Search VS Code marketplace
     */
    async searchMarketplace(query, pageSize = 50) {
        console.log(`[EXTENSION-MANAGER] Searching marketplace for: ${query}`);
        
        try {
            const searchUrl = 'https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery';
            
            const postData = JSON.stringify({
                filters: [{
                    criteria: [
                        { filterType: 8, value: 'Microsoft.VisualStudio.Code' },
                        { filterType: 10, value: query || '' }
                    ],
                    pageSize: pageSize,
                    pageNumber: 1,
                    sortBy: 0,
                    sortOrder: 0
                }],
                assetTypes: [],
                flags: 914
            });

            const options = {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json;api-version=6.1-preview.1',
                    'Content-Length': postData.length
                }
            };

            const response = await this.httpsRequest(searchUrl, options, postData);
            const data = JSON.parse(response);
            
            if (!data.results || !data.results[0]) {
                return [];
            }

            const extensions = data.results[0].extensions.map(ext => {
                const versions = ext.versions[0];
                const publisher = ext.publisher.publisherName;
                const extensionName = ext.extensionName;
                
                return {
                    id: `${publisher}.${extensionName}`,
                    publisher: publisher,
                    name: extensionName,
                    displayName: ext.displayName,
                    description: ext.shortDescription || '',
                    version: versions.version,
                    lastUpdated: versions.lastUpdated,
                    installs: ext.statistics?.find(s => s.statisticName === 'install')?.value || 0,
                    rating: ext.statistics?.find(s => s.statisticName === 'averagerating')?.value || 0,
                    downloadUrl: versions.files?.find(f => f.assetType === 'Microsoft.VisualStudio.Services.VSIXPackage')?.source,
                    iconUrl: versions.files?.find(f => f.assetType === 'Microsoft.VisualStudio.Services.Icons.Default')?.source
                };
            });

            console.log(`[EXTENSION-MANAGER] Found ${extensions.length} extensions`);
            return extensions;

        } catch (error) {
            console.error('[EXTENSION-MANAGER] Marketplace search failed:', error.message);
            return [];
        }
    }

    /**
     * Download extension from marketplace
     */
    async downloadFromMarketplace(extensionId, version = 'latest') {
        console.log(`[EXTENSION-MANAGER] Downloading ${extensionId} from marketplace...`);
        
        try {
            const [publisher, name] = extensionId.split('.');
            if (!publisher || !name) {
                throw new Error('Invalid extension ID format. Expected: publisher.name');
            }

            // Search for the extension to get download URL
            const results = await this.searchMarketplace(name);
            const extension = results.find(ext => ext.id === extensionId);
            
            if (!extension) {
                throw new Error(`Extension ${extensionId} not found in marketplace`);
            }

            if (!extension.downloadUrl) {
                throw new Error(`No download URL available for ${extensionId}`);
            }

            // Download the VSIX file
            const vsixPath = path.join(this.extensionsPath, `${extensionId}-${extension.version}.vsix`);
            await fs.mkdir(this.extensionsPath, { recursive: true });

            console.log(`[EXTENSION-MANAGER] Downloading from: ${extension.downloadUrl}`);
            await this.downloadFile(extension.downloadUrl, vsixPath);
            
            console.log(`[EXTENSION-MANAGER] Downloaded to: ${vsixPath}`);
            
            // Install the downloaded VSIX
            const installedExtension = await this.installVSIX(vsixPath);
            
            // Clean up VSIX file
            try {
                await fs.unlink(vsixPath);
            } catch (e) {
                console.warn(`[EXTENSION-MANAGER] Could not delete temporary VSIX: ${e.message}`);
            }

            return installedExtension;

        } catch (error) {
            console.error('[EXTENSION-MANAGER] Download failed:', error.message);
            throw error;
        }
    }

    /**
     * Helper: Make HTTPS request
     */
    httpsRequest(url, options = {}, postData = null) {
        return new Promise((resolve, reject) => {
            const urlObj = new URL(url);
            const protocol = urlObj.protocol === 'https:' ? https : http;
            
            const requestOptions = {
                hostname: urlObj.hostname,
                path: urlObj.pathname + urlObj.search,
                method: options.method || 'GET',
                headers: options.headers || {}
            };

            const req = protocol.request(requestOptions, (res) => {
                let data = '';

                res.on('data', (chunk) => {
                    data += chunk;
                });

                res.on('end', () => {
                    if (res.statusCode >= 200 && res.statusCode < 300) {
                        resolve(data);
                    } else {
                        reject(new Error(`HTTP ${res.statusCode}: ${res.statusMessage}`));
                    }
                });
            });

            req.on('error', (error) => {
                reject(error);
            });

            if (postData) {
                req.write(postData);
            }

            req.end();
        });
    }

    /**
     * Helper: Download file to disk
     */
    downloadFile(url, outputPath) {
        return new Promise((resolve, reject) => {
            const urlObj = new URL(url);
            const protocol = urlObj.protocol === 'https:' ? https : http;

            const file = require('fs').createWriteStream(outputPath);
            
            const request = protocol.get(url, (response) => {
                // Handle redirects
                if (response.statusCode === 301 || response.statusCode === 302) {
                    file.close();
                    require('fs').unlinkSync(outputPath);
                    return this.downloadFile(response.headers.location, outputPath)
                        .then(resolve)
                        .catch(reject);
                }

                if (response.statusCode !== 200) {
                    file.close();
                    require('fs').unlinkSync(outputPath);
                    return reject(new Error(`HTTP ${response.statusCode}: ${response.statusMessage}`));
                }

                response.pipe(file);

                file.on('finish', () => {
                    file.close();
                    resolve(outputPath);
                });
            });

            request.on('error', (error) => {
                file.close();
                require('fs').unlinkSync(outputPath);
                reject(error);
            });

            file.on('error', (error) => {
                file.close();
                require('fs').unlinkSync(outputPath);
                reject(error);
            });
        });
    }

    /**
     * Activate an extension
     */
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

        // Mark as active
        extension.active = true;
        
        // Simulate activation (in a real implementation, this would run extension code)
        console.log(`[EXTENSION-MANAGER] Extension ${extensionId} activated successfully`);
        
        return extension;
    }

    /**
     * Deactivate an extension
     */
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

        // Mark as inactive
        extension.active = false;
        
        console.log(`[EXTENSION-MANAGER] Extension ${extensionId} deactivated successfully`);
    }

    /**
     * Get all extensions (installed)
     */
    async getAllExtensions() {
        return Array.from(this.extensions.values());
    }

    /**
     * Execute an extension command
     */
    async executeCommand(commandId, args = []) {
        console.log(`[EXTENSION-MANAGER] Executing command: ${commandId}`);
        
        // Parse command ID (format: extension.command)
        const [extensionId, command] = commandId.split('.');
        
        if (!extensionId || !command) {
            throw new Error(`Invalid command ID format: ${commandId}`);
        }

        const extension = this.extensions.get(extensionId);
        if (!extension) {
            throw new Error(`Extension ${extensionId} not found for command ${commandId}`);
        }

        if (!extension.active) {
            // Auto-activate if needed
            await this.activateExtension(extensionId);
        }

        // In a real implementation, this would dispatch to the extension's command handler
        console.log(`[EXTENSION-MANAGER] Command ${commandId} executed with args:`, args);
        
        return {
            success: true,
            commandId,
            extensionId,
            timestamp: new Date().toISOString()
        };
    }
}

module.exports = ExtensionManager;

