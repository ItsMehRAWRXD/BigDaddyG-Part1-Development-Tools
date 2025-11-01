/**
 * Click Debugger - Comprehensive Click Event Debugging
 * Logs all click events with detailed context and error handling
 */

class ClickDebugger {
    constructor() {
        this.clickLog = [];
        this.maxLogSize = 1000;
        this.debugMode = true; // Always on for comprehensive debugging
        this.init();
    }

    init() {
        console.log('[ClickDebugger] 🔍 Initializing comprehensive click debugging...');
        
        // Wrap all existing click handlers
        this.wrapExistingHandlers();
        
        // Monitor for new elements
        this.observeNewElements();
        
        // Add global click listener for all clicks
        this.addGlobalClickListener();
        
        console.log('[ClickDebugger] ✅ Click debugging active');
    }

    wrapExistingHandlers() {
        // Find all elements with click handlers or clickable attributes
        const clickableElements = document.querySelectorAll(`
            button, 
            [onclick], 
            [role="button"], 
            .clickable, 
            .menu-item, 
            .dropdown-item, 
            .icon-btn, 
            .panel-icon, 
            .sidebar-action-btn,
            .ai-action-btn,
            .terminal-close,
            .browser-btn,
            a[href],
            input[type="submit"],
            input[type="button"]
        `);

        console.log(`[ClickDebugger] Found ${clickableElements.length} clickable elements`);
        
        clickableElements.forEach((el, index) => {
            this.instrumentElement(el, index);
        });
    }

    instrumentElement(element, index) {
        // Skip if already instrumented
        if (element.dataset.clickDebugInstrumented) return;
        
        const elementInfo = this.getElementInfo(element);
        
        // Mark as instrumented
        element.dataset.clickDebugInstrumented = 'true';
        
        // Store original onclick if exists
        if (element.onclick) {
            const originalOnclick = element.onclick;
            element.onclick = (e) => {
                this.logClick(element, 'onclick attribute', elementInfo);
                try {
                    const result = originalOnclick.call(element, e);
                    this.logSuccess(element, 'onclick', result);
                    return result;
                } catch (error) {
                    this.logError(element, 'onclick', error);
                    throw error;
                }
            };
        }

        // Add debugging click listener
        element.addEventListener('click', (e) => {
            this.logClick(element, 'addEventListener', elementInfo, e);
        }, true); // Use capture phase
    }

    getElementInfo(element) {
        return {
            tag: element.tagName.toLowerCase(),
            id: element.id || 'no-id',
            classes: element.className || 'no-classes',
            text: (element.textContent || '').trim().substring(0, 50),
            onclick: !!element.onclick,
            listeners: this.getListenerCount(element),
            disabled: element.disabled,
            hidden: element.hidden || element.style.display === 'none',
            ariaLabel: element.getAttribute('aria-label'),
            dataAction: element.dataset.action,
            href: element.href
        };
    }

    getListenerCount(element) {
        // Try to get listener count (works in some browsers with DevTools)
        if (typeof getEventListeners === 'function') {
            try {
                const listeners = getEventListeners(element);
                return listeners.click ? listeners.click.length : 0;
            } catch (e) {
                // getEventListeners might not be available
            }
        }
        
        // Fallback: Check for common patterns
        if (element._clickListeners) {
            return element._clickListeners.length;
        }
        
        // Check if element has event handlers via different methods
        let count = 0;
        if (element.onclick) count++;
        if (element.dataset.action) count++; // IDE uses data-action
        if (element.classList.contains('menu-item')) count++; // Menu items have delegation
        if (element.classList.contains('dropdown-item')) count++; // Dropdown items have handlers
        
        return count > 0 ? count : 'unknown';
    }

    logClick(element, source, elementInfo, event = null) {
        const logEntry = {
            timestamp: new Date().toISOString(),
            source,
            element: elementInfo,
            mouseButton: event ? event.button : null,
            ctrlKey: event ? event.ctrlKey : null,
            shiftKey: event ? event.shiftKey : null,
            altKey: event ? event.altKey : null,
            target: event ? this.getElementInfo(event.target) : null
        };

        this.clickLog.push(logEntry);
        if (this.clickLog.length > this.maxLogSize) {
            this.clickLog.shift();
        }

        // Console log with styling
        console.group(
            `%c[CLICK] ${elementInfo.tag}${elementInfo.id !== 'no-id' ? '#' + elementInfo.id : ''}`,
            'background: #0066cc; color: white; padding: 2px 8px; border-radius: 3px; font-weight: bold;'
        );
        
        console.log('%cElement Info:', 'color: #4fc3f7; font-weight: bold;', elementInfo);
        console.log('%cClick Source:', 'color: #81c784; font-weight: bold;', source);
        
        if (elementInfo.disabled) {
            console.warn('%c⚠️ DISABLED', 'color: #ff9800; font-weight: bold;', 'Element is disabled!');
        }
        
        if (elementInfo.hidden) {
            console.warn('%c⚠️ HIDDEN', 'color: #ff9800; font-weight: bold;', 'Element is hidden!');
        }
        
        if (elementInfo.listeners === 0) {
            console.warn('%c⚠️ NO LISTENERS', 'color: #f44336; font-weight: bold;', 'No click listeners found!');
        } else if (elementInfo.listeners !== 'unknown') {
            console.log('%c✅ Listeners:', 'color: #4caf50; font-weight: bold;', elementInfo.listeners);
        }

        // Try to identify what function will be called
        this.identifyClickHandler(element);

        console.groupEnd();
    }

    identifyClickHandler(element) {
        const handlers = [];

        // Check onclick attribute
        if (element.onclick) {
            handlers.push({
                type: 'onclick',
                code: element.onclick.toString().substring(0, 100) + '...'
            });
        }

        // Check data-action
        if (element.dataset.action) {
            handlers.push({
                type: 'data-action',
                value: element.dataset.action
            });
        }

        // Check if it's a menu item (uses event delegation)
        if (element.classList.contains('menu-item')) {
            const menuName = element.dataset.menu;
            handlers.push({
                type: 'Menu Item (Event Delegation)',
                menu: menuName,
                note: 'Dropdown opens via setupMenus()'
            });
        }

        // Check if it's a dropdown item (has action via IDE)
        if (element.classList.contains('dropdown-item')) {
            handlers.push({
                type: 'Dropdown Item',
                action: element.dataset.action,
                note: 'Handler attached in setupMenus()'
            });
        }

        // Check if it's part of IDE core
        if (element.id && window.ide) {
            const methodName = this.guessMethodName(element.id);
            if (methodName && typeof window.ide[methodName] === 'function') {
                handlers.push({
                    type: 'IDE method',
                    method: methodName,
                    exists: true
                });
            }
        }

        // Check for common button patterns
        if (element.tagName === 'BUTTON' && !element.id) {
            const parent = element.closest('[data-action], .menu-item, .toolbar');
            if (parent) {
                handlers.push({
                    type: 'Parent-delegated',
                    parent: parent.className || parent.id
                });
            }
        }

        if (handlers.length > 0) {
            console.log('%c🎯 Identified Handlers:', 'color: #9c27b0; font-weight: bold;', handlers);
        } else {
            // Check if our button handler system is active
            if (window.buttonHandlerSystem && window.buttonHandlerSystem.handlers.has(element.id)) {
                console.log('%c✅ Button Handler System Active:', 'color: #4caf50; font-weight: bold;', 
                    `Handler found for ${element.id}`);
            } else {
                console.warn('%c⚠️ No handlers identified!', 'color: #f44336; font-weight: bold;');
                console.log('%c💡 Tip:', 'color: #2196f3; font-weight: bold;', 
                    'Element might use event delegation or handler was added after instrumentation');
            }
        }
    }

    guessMethodName(id) {
        // Convert button IDs to method names
        const mapping = {
            'toggleSidebarBtn': 'toggleExplorer',
            'togglePanelBtn': 'toggleTerminal',
            'toggleAIPaneBtn': 'toggleAIPane',
            'toggleBrowserBtn': 'toggleBrowser',
            'openSettingsBtn': 'openSettings',
            'aiSendBtn': 'sendAIMessage',
            'aiClearBtn': 'clearAIChat',
            'newFileBtn': 'newFile',
            'newFolderBtn': 'newFolder',
            'refreshBtn': 'loadWorkspace'
        };

        return mapping[id] || null;
    }

    logSuccess(element, handler, result) {
        console.log(
            `%c[CLICK SUCCESS] ${this.getElementInfo(element).tag}`,
            'background: #4caf50; color: white; padding: 2px 8px; border-radius: 3px; font-weight: bold;',
            { handler, result }
        );
    }

    logError(element, handler, error) {
        const elementInfo = this.getElementInfo(element);
        
        console.group(
            `%c[CLICK ERROR] ${elementInfo.tag}${elementInfo.id !== 'no-id' ? '#' + elementInfo.id : ''}`,
            'background: #f44336; color: white; padding: 2px 8px; border-radius: 3px; font-weight: bold;'
        );
        
        console.error('%cHandler:', 'font-weight: bold;', handler);
        console.error('%cError:', 'font-weight: bold;', error);
        console.error('%cStack:', 'font-weight: bold;', error.stack);
        console.log('%cElement:', 'font-weight: bold;', elementInfo);
        
        // Suggest fix
        console.log('%c💡 Troubleshooting:', 'color: #2196f3; font-weight: bold;');
        
        if (error.message.includes('undefined')) {
            console.log('  • Check if required object/method exists');
            console.log('  • Verify IDE is fully initialized');
        }
        
        if (error.message.includes('not a function')) {
            console.log('  • Method might not be defined');
            console.log('  • Check for typos in method name');
        }
        
        console.groupEnd();

        // Also send to error handler if available
        if (window.errorHandler) {
            window.errorHandler.handleError(error, `Click Handler: ${elementInfo.tag}#${elementInfo.id}`, 'click-debugger');
        }
    }

    addGlobalClickListener() {
        document.addEventListener('click', (e) => {
            const element = e.target;
            
            // Check if click actually reached an element
            if (!element.dataset.clickDebugInstrumented) {
                const elementInfo = this.getElementInfo(element);
                console.log(
                    '%c[UNINSTRUMENTED CLICK]',
                    'background: #ff9800; color: white; padding: 2px 8px; border-radius: 3px;',
                    elementInfo
                );
            }

            // Check for propagation issues
            if (e.defaultPrevented) {
                console.warn(
                    '%c[CLICK PREVENTED]',
                    'background: #f44336; color: white; padding: 2px 8px; border-radius: 3px;',
                    'Default action was prevented', e.target
                );
            }

            if (e.cancelBubble || !e.bubbles) {
                console.warn(
                    '%c[CLICK STOPPED]',
                    'background: #f44336; color: white; padding: 2px 8px; border-radius: 3px;',
                    'Event propagation was stopped', e.target
                );
            }
        }, true);
    }

    observeNewElements() {
        // Watch for dynamically added elements
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1) { // Element node
                        // Check the node itself
                        if (this.isClickable(node)) {
                            this.instrumentElement(node, 'dynamic');
                        }
                        
                        // Check children
                        const clickableChildren = node.querySelectorAll ? node.querySelectorAll(`
                            button, [onclick], [role="button"], .clickable, 
                            .menu-item, .dropdown-item, .icon-btn
                        `) : [];
                        
                        clickableChildren.forEach(child => {
                            this.instrumentElement(child, 'dynamic');
                        });
                    }
                });
            });
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        console.log('[ClickDebugger] 👁️ Observing DOM for new clickable elements');
        
        // Re-instrument after IDE is ready (to catch event listeners added during init)
        if (window.ideReady) {
            this.reinstrumentAll();
        } else {
            // Wait for IDE to be ready
            const checkReady = setInterval(() => {
                if (window.ideReady) {
                    clearInterval(checkReady);
                    setTimeout(() => this.reinstrumentAll(), 100);
                }
            }, 100);
        }
    }

    reinstrumentAll() {
        console.log('[ClickDebugger] 🔄 Re-instrumenting all elements after IDE initialization...');
        
        // Clear instrumentation flags
        document.querySelectorAll('[data-click-debug-instrumented]').forEach(el => {
            delete el.dataset.clickDebugInstrumented;
        });
        
        // Re-instrument
        this.wrapExistingHandlers();
        
        console.log('[ClickDebugger] ✅ Re-instrumentation complete');
    }

    isClickable(element) {
        return element.tagName === 'BUTTON' ||
               element.onclick ||
               element.getAttribute('role') === 'button' ||
               element.classList.contains('clickable') ||
               element.classList.contains('menu-item') ||
               element.classList.contains('icon-btn');
    }

    getClickLog() {
        return this.clickLog;
    }

    getRecentClicks(count = 10) {
        return this.clickLog.slice(-count);
    }

    exportLog() {
        const log = JSON.stringify(this.clickLog, null, 2);
        console.log('[ClickDebugger] Full click log:', log);
        return log;
    }

    clearLog() {
        this.clickLog = [];
        console.log('[ClickDebugger] Click log cleared');
    }
}

// Global utility functions
window.getClickLog = () => window.clickDebugger?.getClickLog() || [];
window.getRecentClicks = (count) => window.clickDebugger?.getRecentClicks(count) || [];
window.exportClickLog = () => window.clickDebugger?.exportLog() || '';
window.clearClickLog = () => window.clickDebugger?.clearLog();

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.clickDebugger = new ClickDebugger();
    });
} else {
    window.clickDebugger = new ClickDebugger();
}

console.log('[ClickDebugger] 🎯 Click debugging system loaded');
console.log('[ClickDebugger] Commands: getClickLog(), getRecentClicks(10), exportClickLog(), clearClickLog()');

