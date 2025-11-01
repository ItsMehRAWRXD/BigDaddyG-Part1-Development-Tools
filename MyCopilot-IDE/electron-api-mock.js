// Mock Electron API for browser compatibility
// This provides fallbacks when running in browser instead of Electron

window.electronAPI = {
    // Mock getPath method for marketplace
    async getPath(type) {
        console.log(`[ElectronAPI Mock] getPath called with type: ${type}`);
        switch(type) {
            case 'userData':
                return '/mock/userdata';
            case 'home':
                return '/mock/home';
            case 'desktop':
                return '/mock/desktop';
            default:
                return '/mock/path';
        }
    },

    // Mock invoke method for compiler panel and build tasks
    async invoke(channel, ...args) {
        console.log(`[ElectronAPI Mock] invoke called with channel: ${channel}`, args);
        
        switch(channel) {
            case 'list-compilers':
                return {
                    Languages: [
                        { name: 'JavaScript', command: 'node', args: ['%file'] },
                        { name: 'Python', command: 'python', args: ['%file'] },
                        { name: 'C++', command: 'g++', args: ['%file', '-o', '%fileNoExt'] },
                        { name: 'Java', command: 'javac', args: ['%file'] },
                        { name: 'Go', command: 'go', command: 'go run', args: ['%file'] }
                    ]
                };
                
            case 'path-join':
                return args[0].join('/');
                
            case 'get-workspace-path':
                return '/mock/workspace';
                
            case 'path-exists':
                return false; // Mock as non-existent for now
                
            case 'read-file':
                return '{}'; // Return empty JSON
                
            case 'write-file':
                return true; // Mock success
                
            case 'create-directory':
                return true; // Mock success
                
            case 'extract-zip':
                return true; // Mock success
                
            default:
                console.warn(`[ElectronAPI Mock] Unknown channel: ${channel}`);
                return null;
        }
    },

    // Mock file system methods
    async fileExists(path) {
        console.log(`[ElectronAPI Mock] fileExists called with: ${path}`);
        return false; // Mock as non-existent
    },

    async readFile(path) {
        console.log(`[ElectronAPI Mock] readFile called with: ${path}`);
        return '{}'; // Return empty JSON
    },

    async writeFile(path, data) {
        console.log(`[ElectronAPI Mock] writeFile called with: ${path}`);
        return true; // Mock success
    },

    // Mock extension methods
    async extractZip(zipPath, targetDir) {
        console.log(`[ElectronAPI Mock] extractZip called with: ${zipPath} -> ${targetDir}`);
        return true; // Mock success
    },

    // Mock notification
    async showNotification(title, body) {
        console.log(`[ElectronAPI Mock] Notification: ${title} - ${body}`);
        // In browser, we could use the Notification API
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, { body });
        }
    }
};

console.log('[ElectronAPI Mock] Electron API mock initialized for browser compatibility');
