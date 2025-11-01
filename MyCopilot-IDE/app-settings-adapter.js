/**
 * App Settings Adapter
 * Bridges window.settingsManager and window.settingsPanel into unified window.appSettings API
 */

class AppSettingsAdapter {
    constructor() {
        this.ready = false;
        this.init();
    }

    async init() {
        // Wait for both components to be available
        await this.waitForComponents();
        this.ready = true;
        console.log('[AppSettings] Unified API ready');
    }

    async waitForComponents() {
        let attempts = 0;
        while ((!window.settingsManager || !window.settingsPanel) && attempts < 50) {
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
        }
    }

    // Unified get method
    get(path) {
        return window.settingsManager?.get(path);
    }

    // Unified set method
    set(path, value) {
        return window.settingsManager?.set(path, value);
    }

    // Open settings panel
    open() {
        return window.settingsPanel?.open();
    }

    // Close settings panel
    close() {
        return window.settingsPanel?.close();
    }

    // Save settings
    save() {
        return window.settingsManager?.saveSettings();
    }

    // Reset to defaults
    reset() {
        return window.settingsManager?.reset();
    }

    // Export settings
    export() {
        return window.settingsManager?.export();
    }

    // Import settings
    import(json) {
        return window.settingsManager?.import(json);
    }

    // Listen for changes
    onChange(listener) {
        return window.settingsManager?.onChange(listener);
    }
}

// Create global instance
window.appSettings = new AppSettingsAdapter();