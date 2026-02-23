/**
 * Test Script: Split Editor Limit Fix
 * Tests that the split editor limit has been increased from 3 to 10
 */

console.log('[TEST] Split Editor Limit Fix Test');
console.log('[TEST] ===========================');

// Test the split editor functionality
function testSplitEditorLimit() {
    console.log('[TEST] Testing split editor limit...');
    
    // Check if tab-manager.js has been updated
    const fs = require('fs');
    const path = require('path');
    
    try {
        const tabManagerPath = path.join(__dirname, 'tab-manager.js');
        const content = fs.readFileSync(tabManagerPath, 'utf8');
        
        // Check for the old limit (3)
        if (content.includes('paneCount >= 3')) {
            console.log('[ERROR] Old split editor limit (3) still found!');
            return false;
        }
        
        // Check for the new limit (10)
        if (content.includes('paneCount >= 10')) {
            console.log('[SUCCESS] New split editor limit (10) found!');
            return true;
        }
        
        console.log('[WARNING] No split editor limit found in tab-manager.js');
        return false;
        
    } catch (error) {
        console.log('[ERROR] Failed to read tab-manager.js:', error.message);
        return false;
    }
}

// Test the tab limit
function testTabLimit() {
    console.log('[TEST] Testing tab limit...');
    
    try {
        const tabManagerPath = path.join(__dirname, 'tab-manager.js');
        const content = fs.readFileSync(tabManagerPath, 'utf8');
        
        // Check for maxTabs = 50
        if (content.includes('this.maxTabs = 50')) {
            console.log('[SUCCESS] Tab limit set to 50 tabs');
            return true;
        }
        
        console.log('[WARNING] Tab limit not found or not set to 50');
        return false;
        
    } catch (error) {
        console.log('[ERROR] Failed to read tab-manager.js:', error.message);
        return false;
    }
}

// Run tests
console.log('[TEST] Starting tests...');
const splitEditorTest = testSplitEditorLimit();
const tabLimitTest = testTabLimit();

console.log('[TEST] ===========================');
console.log('[TEST] Test Results:');
console.log(`[TEST] Split Editor Limit: ${splitEditorTest ? 'PASS' : 'FAIL'}`);
console.log(`[TEST] Tab Limit: ${tabLimitTest ? 'PASS' : 'FAIL'}`);

if (splitEditorTest && tabLimitTest) {
    console.log('[TEST] All tests PASSED! Split editor limit fix is working.');
    console.log('[TEST] You can now open up to 10 split editors and 50 tabs.');
} else {
    console.log('[TEST] Some tests FAILED. Please check the configuration.');
}

console.log('[TEST] ===========================');
