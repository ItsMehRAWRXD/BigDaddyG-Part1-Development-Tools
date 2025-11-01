// Button Test Script - Run this in browser console to test all buttons
(function() {
    'use strict';
    
    console.log('🧪 [Button Test Script] Starting comprehensive button test...');
    
    function testButtonHandlers() {
        if (!window.comprehensiveButtonHandlers) {
            console.error('❌ [Button Test Script] Comprehensive button handlers not found!');
            return;
        }
        
        console.log('✅ [Button Test Script] Found comprehensive button handlers');
        
        // Test all handlers
        const results = window.comprehensiveButtonHandlers.testAllHandlers();
        console.log(`📊 [Button Test Script] Handler Test Results:`, results);
        
        // Get statistics
        const stats = window.getButtonHandlerStats();
        console.log(`📈 [Button Test Script] Handler Statistics:`, stats);
        
        return results;
    }
    
    function testSpecificButtons() {
        console.log('🎯 [Button Test Script] Testing specific buttons...');
        
        const testButtons = [
            'newTabBtn', 'openBtn', 'saveBtn', 'runBtn', 'debugBtn', 
            'terminalBtn', 'settingsBtn', 'fileBtn', 'editBtn', 'helpBtn',
            'addAgentBtn', 'openBrowserBtn', 'splitDownBtn'
        ];
        
        let successCount = 0;
        let errorCount = 0;
        
        testButtons.forEach(buttonId => {
            const button = document.getElementById(buttonId);
            if (button) {
                console.log(`🔍 [Button Test Script] Testing button: ${buttonId}`);
                try {
                    button.click();
                    successCount++;
                    console.log(`✅ [Button Test Script] ${buttonId} clicked successfully`);
                } catch (error) {
                    console.error(`❌ [Button Test Script] Error clicking ${buttonId}:`, error);
                    errorCount++;
                }
            } else {
                console.log(`⚠️ [Button Test Script] Button not found: ${buttonId}`);
            }
        });
        
        console.log(`📊 [Button Test Script] Button Click Results: ${successCount} success, ${errorCount} errors`);
        return { success: successCount, errors: errorCount };
    }
    
    function testTextBasedButtons() {
        console.log('📝 [Button Test Script] Testing text-based buttons...');
        
        const testTexts = [
            'New Tab', 'Open File', 'Save', 'Run', 'Debug', 
            'Terminal', 'Settings', 'File', 'Edit', 'Help',
            'Add Agent', 'Open Browser'
        ];
        
        let successCount = 0;
        let errorCount = 0;
        
        testTexts.forEach(text => {
            const buttons = document.querySelectorAll('button');
            let found = false;
            
            buttons.forEach(button => {
                if (button.textContent.trim() === text) {
                    found = true;
                    console.log(`🔍 [Button Test Script] Testing text-based button: "${text}"`);
                    try {
                        button.click();
                        successCount++;
                        console.log(`✅ [Button Test Script] "${text}" clicked successfully`);
                    } catch (error) {
                        console.error(`❌ [Button Test Script] Error clicking "${text}":`, error);
                        errorCount++;
                    }
                }
            });
            
            if (!found) {
                console.log(`⚠️ [Button Test Script] Text-based button not found: "${text}"`);
            }
        });
        
        console.log(`📊 [Button Test Script] Text-based Button Results: ${successCount} success, ${errorCount} errors`);
        return { success: successCount, errors: errorCount };
    }
    
    function showButtonStatus() {
        console.log('📋 [Button Test Script] Button Status Report:');
        
        const allButtons = document.querySelectorAll('button');
        const boundButtons = document.querySelectorAll('[data-comprehensive-bound]');
        
        console.log(`📊 Total buttons found: ${allButtons.length}`);
        console.log(`🔗 Bound buttons: ${boundButtons.length}`);
        console.log(`⚠️ Unbound buttons: ${allButtons.length - boundButtons.length}`);
        
        if (allButtons.length - boundButtons.length > 0) {
            console.log('🔍 Unbound buttons:');
            allButtons.forEach(button => {
                if (!button.hasAttribute('data-comprehensive-bound')) {
                    console.log(`  - ID: ${button.id || 'none'}, Text: "${button.textContent.trim()}", Classes: ${Array.from(button.classList).join(', ')}`);
                }
            });
        }
    }
    
    // Main test function
    function runAllTests() {
        console.log('🚀 [Button Test Script] Running all button tests...');
        
        const handlerResults = testButtonHandlers();
        const buttonResults = testSpecificButtons();
        const textResults = testTextBasedButtons();
        showButtonStatus();
        
        const totalSuccess = (handlerResults?.success || 0) + (buttonResults?.success || 0) + (textResults?.success || 0);
        const totalErrors = (handlerResults?.errors || 0) + (buttonResults?.errors || 0) + (textResults?.errors || 0);
        
        console.log(`🎉 [Button Test Script] FINAL RESULTS:`);
        console.log(`✅ Total Successes: ${totalSuccess}`);
        console.log(`❌ Total Errors: ${totalErrors}`);
        console.log(`📊 Success Rate: ${totalSuccess > 0 ? Math.round((totalSuccess / (totalSuccess + totalErrors)) * 100) : 0}%`);
        
        return {
            handlerResults,
            buttonResults,
            textResults,
            totalSuccess,
            totalErrors,
            successRate: totalSuccess > 0 ? Math.round((totalSuccess / (totalSuccess + totalErrors)) * 100) : 0
        };
    }
    
    // Export functions to global scope for manual testing
    window.testButtonHandlers = testButtonHandlers;
    window.testSpecificButtons = testSpecificButtons;
    window.testTextBasedButtons = testTextBasedButtons;
    window.showButtonStatus = showButtonStatus;
    window.runAllButtonTests = runAllTests;
    
    console.log('🎯 [Button Test Script] Test functions available:');
    console.log('  - testButtonHandlers() - Test all handler functions');
    console.log('  - testSpecificButtons() - Test buttons by ID');
    console.log('  - testTextBasedButtons() - Test buttons by text content');
    console.log('  - showButtonStatus() - Show button binding status');
    console.log('  - runAllButtonTests() - Run all tests');
    
    // Auto-run tests if requested
    if (window.location.search.includes('autotest=true')) {
        setTimeout(runAllTests, 2000);
    }
    
})();
