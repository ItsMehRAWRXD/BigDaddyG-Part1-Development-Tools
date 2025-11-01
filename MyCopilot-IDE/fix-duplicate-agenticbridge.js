// Fix duplicate AgenticBridge declaration
(function() {
    'use strict';
    
    console.log('🔧 Checking for duplicate AgenticBridge...');
    
    // Check if AgenticBridge already exists
    if (window.AgenticBridge) {
        console.log('⚠️ AgenticBridge already exists, skipping duplicate');
        return;
    }
    
    // Find and remove duplicate script tags
    const scripts = document.querySelectorAll('script[src*="agenticBridge"]');
    if (scripts.length > 1) {
        console.log(`🔧 Found ${scripts.length} agenticBridge scripts, removing duplicates`);
        
        // Keep only the first one
        for (let i = 1; i < scripts.length; i++) {
            scripts[i].remove();
            console.log(`🗑️ Removed duplicate script: ${scripts[i].src}`);
        }
    }
    
    console.log('✅ AgenticBridge duplicate check complete');
})();