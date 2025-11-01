/**
 * Extension Marketplace - VSIX support for MyCopilot++ IDE
 * Compatible with VS Code, Cursor, and JetBrains marketplaces
 */

class ExtensionMarketplace {
    constructor() {
        this.marketplaces = {
            vscode: {
                name: 'VS Code Marketplace',
                apiUrl: 'https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery',
                webUrl: 'https://marketplace.visualstudio.com/items?itemName=',
                enabled: true
            },
            openvsx: {
                name: 'Open VSX Registry',
                apiUrl: 'https://open-vsx.org/api/-/search',
                webUrl: 'https://open-vsx.org/extension/',
                enabled: true
            },
            jetbrains: {
                name: 'JetBrains Marketplace',
                apiUrl: 'https://plugins.jetbrains.com/api/searchPlugins',
                webUrl: 'https://plugins.jetbrains.com/plugin/',
                enabled: true
            }
        };
        
        this.installedExtensions = [];
        this.searchResults = [];
        this.categories = [
            'All', 'Programming Languages', 'Snippets', 'Linters', 
            'Themes', 'Debuggers', 'Formatters', 'Keymaps', 
            'SCM Providers', 'Other', 'Extension Packs'
        ];
        
        this.init();
    }
    
    async init() {
        console.log('[Marketplace] Initializing extension marketplace...');
        await this.loadInstalledExtensions();
        this.setupUI();
        console.log('[Marketplace] Extension marketplace ready');
    }
    
    setupUI() {
        const marketplaceHTML = `
            <div id="marketplacePanel" class="marketplace-panel" style="display: none;">
                <div class="marketplace-header">
                    <div class="marketplace-search">
                        <input type="text" id="marketplaceSearch" placeholder="Search extensions..." />
                        <button id="marketplaceSearchBtn">
                            <i class="icon-search"></i> Search
                        </button>
                    </div>
                    <div class="marketplace-filters">
                        <select id="marketplaceCategory">
                            ${this.categories.map(cat => `<option value="${cat}">${cat}</option>`).join('')}
                        </select>
                        <select id="marketplaceSource">
                            <option value="all">All Sources</option>
                            <option value="vscode">VS Code</option>
                            <option value="openvsx">Open VSX</option>
                            <option value="jetbrains">JetBrains</option>
                        </select>
                        <button id="marketplaceRefresh">
                            <i class="icon-refresh"></i> Refresh
                        </button>
                    </div>
                </div>
                
                <div class="marketplace-tabs">
                    <button class="marketplace-tab active" data-tab="featured">Featured</button>
                    <button class="marketplace-tab" data-tab="installed">Installed</button>
                    <button class="marketplace-tab" data-tab="recommended">Recommended</button>
                    <button class="marketplace-tab" data-tab="trending">Trending</button>
                </div>
                
                <div class="marketplace-content">
                    <div id="marketplaceResults" class="marketplace-results"></div>
                    <div id="marketplaceDetail" class="marketplace-detail" style="display: none;"></div>
                </div>
                
                <div class="marketplace-status">
                    <span id="marketplaceStatusText">Ready</span>
                </div>
            </div>
        `;
        
        // Add to IDE
        const container = document.querySelector('.ide-container') || document.body;
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = marketplaceHTML;
        container.appendChild(tempDiv.firstElementChild);
        
        this.bindEvents();
        this.loadFeaturedExtensions();
    }
    
    bindEvents() {
        // Search
        document.getElementById('marketplaceSearchBtn')?.addEventListener('click', () => this.search());
        document.getElementById('marketplaceSearch')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.search();
        });
        
        // Tabs
        document.querySelectorAll('.marketplace-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                document.querySelectorAll('.marketplace-tab').forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');
                this.switchTab(e.target.dataset.tab);
            });
        });
        
        // Filters
        document.getElementById('marketplaceCategory')?.addEventListener('change', () => this.applyFilters());
        document.getElementById('marketplaceSource')?.addEventListener('change', () => this.applyFilters());
        document.getElementById('marketplaceRefresh')?.addEventListener('click', () => this.refresh());
    }
    
    async search() {
        const query = document.getElementById('marketplaceSearch')?.value || '';
        if (!query.trim()) {
            this.showNotification('Please enter a search term', 'warning');
            return;
        }
        
        this.updateStatus('Searching...');
        this.searchResults = [];
        
        // Search VS Code Marketplace
        if (this.marketplaces.vscode.enabled) {
            const vsCodeResults = await this.searchVSCode(query);
            this.searchResults.push(...vsCodeResults);
        }
        
        // Search Open VSX
        if (this.marketplaces.openvsx.enabled) {
            const openVSXResults = await this.searchOpenVSX(query);
            this.searchResults.push(...openVSXResults);
        }
        
        // Search JetBrains
        if (this.marketplaces.jetbrains.enabled) {
            const jetbrainsResults = await this.searchJetBrains(query);
            this.searchResults.push(...jetbrainsResults);
        }
        
        this.displayResults(this.searchResults);
        this.updateStatus(`Found ${this.searchResults.length} extensions`);
    }
    
    async searchVSCode(query) {
        const requestBody = {
            filters: [{
                criteria: [
                    { filterType: 8, value: 'Microsoft.VisualStudio.Code' },
                    { filterType: 10, value: query }
                ],
                pageSize: 50
            }],
            flags: 914
        };
        
        try {
            const response = await fetch(this.marketplaces.vscode.apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json;api-version=6.1-preview.1'
                },
                body: JSON.stringify(requestBody)
            });
            
            const data = await response.json();
            const results = data.results?.[0]?.extensions || [];
            
            return results.map(ext => ({
                id: ext.extensionId,
                name: ext.displayName || ext.extensionName,
                publisher: ext.publisher.displayName || ext.publisher.publisherName,
                description: ext.shortDescription || '',
                version: ext.versions?.[0]?.version || '0.0.0',
                installs: ext.statistics?.find(s => s.statisticName === 'install')?.value || 0,
                rating: ext.statistics?.find(s => s.statisticName === 'averagerating')?.value || 0,
                icon: ext.versions?.[0]?.files?.find(f => f.assetType === 'Microsoft.VisualStudio.Services.Icons.Default')?.source || '',
                source: 'vscode',
                vsixUrl: ext.versions?.[0]?.files?.find(f => f.assetType === 'Microsoft.VisualStudio.Services.VSIXPackage')?.source || ''
            }));
        } catch (error) {
            console.error('[Marketplace] VS Code search failed:', error);
            return [];
        }
    }
    
    async searchOpenVSX(query) {
        try {
            const response = await fetch(`${this.marketplaces.openvsx.apiUrl}?query=${encodeURIComponent(query)}&size=50`);
            const data = await response.json();
            
            return (data.extensions || []).map(ext => ({
                id: `${ext.namespace}.${ext.name}`,
                name: ext.displayName || ext.name,
                publisher: ext.namespace,
                description: ext.description || '',
                version: ext.version,
                installs: ext.downloadCount || 0,
                rating: ext.averageRating || 0,
                icon: ext.files?.icon || '',
                source: 'openvsx',
                vsixUrl: ext.files?.download || ''
            }));
        } catch (error) {
            console.error('[Marketplace] Open VSX search failed:', error);
            return [];
        }
    }
    
    async searchJetBrains(query) {
        try {
            const response = await fetch(`${this.marketplaces.jetbrains.apiUrl}?search=${encodeURIComponent(query)}&max=50`);
            const data = await response.json();
            
            return (data || []).map(plugin => ({
                id: plugin.id?.toString() || '',
                name: plugin.name || '',
                publisher: plugin.organization || plugin.vendor || 'Unknown',
                description: plugin.description || '',
                version: plugin.version || '0.0.0',
                installs: plugin.downloads || 0,
                rating: plugin.rating || 0,
                icon: plugin.icon || '',
                source: 'jetbrains',
                vsixUrl: plugin.link || ''
            }));
        } catch (error) {
            console.error('[Marketplace] JetBrains search failed:', error);
            return [];
        }
    }
    
    displayResults(results) {
        const container = document.getElementById('marketplaceResults');
        if (!container) return;
        
        if (results.length === 0) {
            container.innerHTML = '<div class="marketplace-empty">No extensions found</div>';
            return;
        }
        
        container.innerHTML = results.map(ext => `
            <div class="marketplace-item" data-ext-id="${ext.id}">
                <img src="${ext.icon || 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2280%22><rect fill=%22%23333%22 width=%22100%25%22 height=%22100%25%22/></svg>'}" 
                     class="ext-icon" 
                     onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2280%22><rect fill=%22%23333%22 width=%22100%25%22 height=%22100%25%22/></svg>'" />
                <div class="ext-info">
                    <div class="ext-name">${ext.name}</div>
                    <div class="ext-publisher">${ext.publisher}</div>
                    <div class="ext-description">${ext.description}</div>
                    <div class="ext-stats">
                        <span><i class="icon-download"></i> ${this.formatNumber(ext.installs)}</span>
                        <span><i class="icon-star"></i> ${ext.rating.toFixed(1)}</span>
                        <span class="ext-source">${ext.source.toUpperCase()}</span>
                    </div>
                </div>
                <div class="ext-actions">
                    <button class="ext-install-btn" onclick="window.marketplace.install('${ext.id}', '${ext.vsixUrl}')">
                        Install
                    </button>
                    <button class="ext-detail-btn" onclick="window.marketplace.showDetail('${ext.id}')">
                        Details
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    async install(extensionId, vsixUrl) {
        this.updateStatus(`Installing ${extensionId}...`);
        
        try {
            // Download VSIX
            const response = await fetch(vsixUrl);
            const blob = await response.blob();
            const arrayBuffer = await blob.arrayBuffer();
            
            // Save to extensions directory
            const extensionDir = await window.electronAPI.getPath('userData');
            const vsixPath = `${extensionDir}/extensions/${extensionId}.vsix`;
            
            await window.electronAPI.writeFile(vsixPath, Buffer.from(arrayBuffer));
            
            // Extract VSIX (it's a ZIP file)
            await this.extractVSIX(vsixPath, `${extensionDir}/extensions/${extensionId}`);
            
            // Add to installed extensions
            this.installedExtensions.push({
                id: extensionId,
                path: `${extensionDir}/extensions/${extensionId}`,
                enabled: true
            });
            
            await this.saveInstalledExtensions();
            
            this.showNotification(`${extensionId} installed successfully!`, 'success');
            this.updateStatus('Ready');
        } catch (error) {
            console.error('[Marketplace] Install failed:', error);
            this.showNotification(`Failed to install ${extensionId}`, 'error');
            this.updateStatus('Ready');
        }
    }
    
    async extractVSIX(vsixPath, targetDir) {
        // VSIX is a ZIP - use JSZip or similar
        // For now, use Electron's built-in support
        if (window.electronAPI.extractZip) {
            await window.electronAPI.extractZip(vsixPath, targetDir);
        }
    }
    
    async loadInstalledExtensions() {
        try {
            // Check if running in Electron environment
            if (window.electronAPI && window.electronAPI.getPath) {
                const userData = await window.electronAPI.getPath('userData');
                const extensionsFile = `${userData}/extensions.json`;
                
                if (await window.electronAPI.fileExists(extensionsFile)) {
                    const data = await window.electronAPI.readFile(extensionsFile);
                    this.installedExtensions = JSON.parse(data);
                }
            } else {
                // Browser fallback - use localStorage
                const stored = localStorage.getItem('installedExtensions');
                if (stored) {
                    this.installedExtensions = JSON.parse(stored);
                } else {
                    this.installedExtensions = [];
                }
                console.log('[Marketplace] Using browser storage for extensions');
            }
        } catch (error) {
            console.error('[Marketplace] Failed to load installed extensions:', error);
            this.installedExtensions = [];
        }
    }
    
    async saveInstalledExtensions() {
        try {
            const userData = await window.electronAPI.getPath('userData');
            const extensionsFile = `${userData}/extensions.json`;
            await window.electronAPI.writeFile(extensionsFile, JSON.stringify(this.installedExtensions, null, 2));
        } catch (error) {
            console.error('[Marketplace] Failed to save installed extensions:', error);
        }
    }
    
    async loadFeaturedExtensions() {
        const featured = [
            'ms-python.python',
            'dbaeumer.vscode-eslint',
            'esbenp.prettier-vscode',
            'ms-vscode.cpptools',
            'rust-lang.rust-analyzer',
            'golang.go'
        ];
        
        this.updateStatus('Loading featured extensions...');
        
        for (const id of featured) {
            await this.search(id);
        }
    }
    
    switchTab(tab) {
        switch(tab) {
            case 'installed':
                this.displayResults(this.installedExtensions.map(ext => ({
                    id: ext.id,
                    name: ext.id,
                    publisher: 'Installed',
                    description: ext.path,
                    version: '1.0.0',
                    installs: 0,
                    rating: 0,
                    icon: '',
                    source: 'local'
                })));
                break;
            case 'featured':
                this.loadFeaturedExtensions();
                break;
            case 'recommended':
                this.showNotification('Recommended extensions coming soon!', 'info');
                break;
            case 'trending':
                this.showNotification('Trending extensions coming soon!', 'info');
                break;
        }
    }
    
    applyFilters() {
        const category = document.getElementById('marketplaceCategory')?.value;
        const source = document.getElementById('marketplaceSource')?.value;
        
        let filtered = this.searchResults;
        
        if (source !== 'all') {
            filtered = filtered.filter(ext => ext.source === source);
        }
        
        this.displayResults(filtered);
        this.updateStatus(`Showing ${filtered.length} extensions`);
    }
    
    refresh() {
        this.searchResults = [];
        this.loadFeaturedExtensions();
    }
    
    showDetail(extensionId) {
        const ext = this.searchResults.find(e => e.id === extensionId);
        if (!ext) return;
        
        const detailPanel = document.getElementById('marketplaceDetail');
        if (!detailPanel) return;
        
        detailPanel.innerHTML = `
            <button class="detail-back" onclick="window.marketplace.closeDetail()">← Back</button>
            <div class="detail-header">
                <img src="${ext.icon}" class="detail-icon" />
                <div class="detail-title">
                    <h2>${ext.name}</h2>
                    <p>${ext.publisher}</p>
                </div>
            </div>
            <div class="detail-description">${ext.description}</div>
            <div class="detail-stats">
                <span>Version: ${ext.version}</span>
                <span>Installs: ${this.formatNumber(ext.installs)}</span>
                <span>Rating: ${ext.rating.toFixed(1)}/5</span>
            </div>
            <button class="detail-install" onclick="window.marketplace.install('${ext.id}', '${ext.vsixUrl}')">
                Install
            </button>
        `;
        
        detailPanel.style.display = 'block';
        document.getElementById('marketplaceResults').style.display = 'none';
    }
    
    closeDetail() {
        document.getElementById('marketplaceDetail').style.display = 'none';
        document.getElementById('marketplaceResults').style.display = 'block';
    }
    
    updateStatus(message) {
        const statusEl = document.getElementById('marketplaceStatusText');
        if (statusEl) statusEl.textContent = message;
        console.log(`[Marketplace] ${message}`);
    }
    
    showNotification(message, type = 'info') {
        if (window.ide?.showNotification) {
            window.ide.showNotification(message);
        } else {
            console.log(`[Marketplace] ${type.toUpperCase()}: ${message}`);
        }
    }
    
    formatNumber(num) {
        if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
        if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
        return num.toString();
    }
    
    toggle() {
        const panel = document.getElementById('marketplacePanel');
        if (panel) {
            panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
        }
    }
}

// Initialize marketplace
if (typeof window !== 'undefined') {
    window.marketplace = new ExtensionMarketplace();
    console.log('[Marketplace] Global marketplace instance created');
}

