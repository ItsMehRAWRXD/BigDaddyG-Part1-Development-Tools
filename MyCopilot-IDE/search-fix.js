/**
 * Search Functionality Fix
 * Prevents repeated "Please enter a search term" errors
 */

// Fix search validation to prevent spam
window.handleSearch = function(searchTerm) {
    // Validate search term
    if (!searchTerm || typeof searchTerm !== 'string' || searchTerm.trim() === '') {
        return; // Don't log error repeatedly
    }
    
    // Perform actual search
    console.log('[Search] Searching for:', searchTerm.trim());
    
    // Your search logic here
    const results = performSearch(searchTerm.trim());
    displaySearchResults(results);
};

function performSearch(term) {
    // Implement your search logic
    return [];
}

function displaySearchResults(results) {
    // Display results in UI
    console.log('[Search] Results:', results);
}

// Fix performance monitor loading error
window.loadPerformanceMonitor = function() {
    try {
        // Lazy load performance monitor
        if (!window.performanceMonitor) {
            console.log('[Performance] Loading performance monitor...');
            // Your performance monitor initialization
        }
    } catch (error) {
        console.warn('[Performance] Failed to load performance monitor:', error);
    }
};

console.log('[SearchFix] Search functionality fixes applied');