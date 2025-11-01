const fs = require('fs');
const path = require('path');

const files = [
    'd:\\mycopilot-plus-plus-ide\\js\\compilerManager.js',
    'd:\\mycopilot-plus-plus-ide\\js\\compilerScanner.js',
    'd:\\mycopilot-plus-plus-ide\\js\\packages\\packageManager.js',
    'd:\\mycopilot-plus-plus-ide\\js\\testing\\testRunner.js',
    'd:\\mycopilot-plus-plus-ide\\js\\ai\\aiRefactorer.js',
    'd:\\mycopilot-plus-plus-ide\\js\\enterprise\\enterprise-manager.js',
    'd:\\mycopilot-plus-plus-ide\\js\\cloud\\cloudSync.js',
    'd:\\mycopilot-plus-plus-ide\\js\\dependencyMonitor.js',
    'd:\\mycopilot-plus-plus-ide\\js\\projectTemplates.js',
    'd:\\mycopilot-plus-plus-ide\\js\\community\\pluginMarketplace.js',
    'd:\\mycopilot-plus-plus-ide\\js\\community\\codeGallery.js',
    'd:\\mycopilot-plus-plus-ide\\js\\community\\codingChallenges.js',
    'd:\\mycopilot-plus-plus-ide\\js\\community\\communitySidebar.js',
    'd:\\mycopilot-plus-plus-ide\\js\\ai\\codeArchaeology.js',
    'd:\\mycopilot-plus-plus-ide\\js\\ai\\testGenerator.js',
    'd:\\mycopilot-plus-plus-ide\\js\\ai\\automationSidebar.js',
    'd:\\mycopilot-plus-plus-ide\\js\\cloud\\deploymentManager.js',
    'd:\\mycopilot-plus-plus-ide\\js\\cloud\\cloudSidebar.js',
    'd:\\mycopilot-plus-plus-ide\\js\\collaboration\\realtimeCollaboration.js',
    'd:\\mycopilot-plus-plus-ide\\js\\collaboration\\teamWorkspace.js',
    'd:\\mycopilot-plus-plus-ide\\js\\monitoring\\performanceMonitor.js',
    'd:\\mycopilot-plus-plus-ide\\js\\packages\\packageTestingSidebar.js',
    'd:\\mycopilot-plus-plus-ide\\js\\testing\\coverageReporter.js',
    'd:\\mycopilot-plus-plus-ide\\js\\polish\\polishSidebar.js',
    'd:\\mycopilot-plus-plus-ide\\js\\polish\\accessibilityManager.js',
    'd:\\mycopilot-plus-plus-ide\\js\\polish\\performanceOptimizer.js',
    'd:\\mycopilot-plus-plus-ide\\js\\polish\\uiEnhancer.js',
    'd:\\mycopilot-plus-plus-ide\\js\\enterprise\\enterpriseSidebar.js',
    'd:\\mycopilot-plus-plus-ide\\js\\advanced\\advancedSidebar.js'
];

files.forEach(file => {
    if (fs.existsSync(file)) {
        let content = fs.readFileSync(file, 'utf8');
        content = content.replace(/\nmodule\.exports\s*=\s*.+;?\s*$/gm, '');
        fs.writeFileSync(file, content);
        console.log('Fixed:', file);
    }
});

console.log('Done!');
