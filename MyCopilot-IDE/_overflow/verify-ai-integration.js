/**
 * AI Integration Verification Script
 */

console.log('=== AI Integration Verification ===\n');

// Check for AI systems
const checks = {
    'ML Integration': typeof window.mlIntegration !== 'undefined',
    'Advanced Agentic AI': typeof window.advancedAgenticAI !== 'undefined',
    'Unified Compiler': typeof window.unifiedCompilerInterface !== 'undefined',
    'Editor Settings': typeof window.editorSettings !== 'undefined',
    'Monaco Editor': typeof monaco !== 'undefined',
    'Quill Editor': typeof Quill !== 'undefined'
};

console.log('System Status:');
Object.entries(checks).forEach(([name, status]) => {
    console.log(`  ${status ? '✓' : '✗'} ${name}: ${status ? 'Available' : 'Not Available'}`);
});

// Test AI if available
if (window.advancedAgenticAI) {
    console.log('\n=== Testing AI System ===');
    window.advancedAgenticAI.getSystemStatus().then(status => {
        console.log('AI Status:', status);
    }).catch(err => {
        console.error('AI Test Failed:', err);
    });
}

// Test Editor if available
if (window.editorSettings) {
    console.log('\n=== Testing Editor System ===');
    console.log('Current Editor:', window.editorSettings.currentEditor);
    console.log('Settings:', window.editorSettings.settings);
}

console.log('\n=== Verification Complete ===');
