/**
 * Debug Helper - Mouse Position & Element Inspector
 * Shows mouse position and element info in F12 console and overlay
 */

class DebugHelper {
    constructor() {
        this.enabled = false;
        this.overlay = null;
        this.lastElement = null;
        this.mouseX = 0;
        this.mouseY = 0;
        
        // Store bound functions for proper event listener removal
        this.boundMouseMove = this.handleMouseMove.bind(this);
        this.boundClick = this.handleClick.bind(this);
        
        // Enable with Ctrl+Shift+F12
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'F12') {
                e.preventDefault();
                this.toggle();
            }
        });
        
        console.log('[Debug Helper] Loaded - Press Ctrl+Shift+F12 to toggle debug mode');
    }
    
    toggle() {
        this.enabled = !this.enabled;
        
        if (this.enabled) {
            this.enable();
        } else {
            this.disable();
        }
    }
    
    enable() {
        console.log('%c[DEBUG MODE ENABLED]', 'background: #00ff00; color: black; font-size: 16px; font-weight: bold; padding: 4px;');
        console.log('Move mouse over elements to see debug info');
        console.log('Click on elements to log full details');
        
        // Create overlay
        this.createOverlay();
        
        // Add event listeners with stored bound functions
        document.addEventListener('mousemove', this.boundMouseMove);
        document.addEventListener('click', this.boundClick, true);
        
        console.log('[Debug Helper] Event listeners attached');
        
        // Show notification
        this.showNotification('DEBUG MODE: ON', '#00ff00');
    }
    
    disable() {
        console.log('%c[DEBUG MODE DISABLED]', 'background: #ff0000; color: white; font-size: 16px; font-weight: bold; padding: 4px;');
        
        // Remove overlay
        if (this.overlay) {
            this.overlay.remove();
            this.overlay = null;
        }
        
        // Remove event listeners using stored bound functions
        document.removeEventListener('mousemove', this.boundMouseMove);
        document.removeEventListener('click', this.boundClick, true);
        
        console.log('[Debug Helper] Event listeners removed');
        
        // Show notification
        this.showNotification('DEBUG MODE: OFF', '#ff0000');
    }
    
    createOverlay() {
        this.overlay = document.createElement('div');
        this.overlay.id = 'debug-overlay';
        this.overlay.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            background: rgba(0, 0, 0, 0.9);
            color: #00ff00;
            padding: 12px;
            border-radius: 8px;
            font-family: 'Consolas', 'Courier New', monospace;
            font-size: 12px;
            z-index: 999999;
            pointer-events: none;
            min-width: 300px;
            box-shadow: 0 4px 12px rgba(0, 255, 0, 0.3);
            border: 1px solid #00ff00;
        `;
        
        this.overlay.innerHTML = `
            <div style="color: #00ff00; font-weight: bold; margin-bottom: 8px; border-bottom: 1px solid #00ff00; padding-bottom: 4px;">
                🔍 DEBUG MODE
            </div>
            <div id="debug-mouse">Mouse: (0, 0)</div>
            <div id="debug-element" style="margin-top: 8px;">Element: None</div>
            <div id="debug-classes" style="margin-top: 4px; color: #ffaa00;">Classes: None</div>
            <div id="debug-id" style="margin-top: 4px; color: #00aaff;">ID: None</div>
            <div id="debug-events" style="margin-top: 4px; color: #ff00ff;">Events: None</div>
            <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid #00ff00; color: #888; font-size: 10px;">
                Ctrl+Shift+F12: Toggle | Click: Log Full Details
            </div>
        `;
        
        document.body.appendChild(this.overlay);
    }
    
    handleMouseMove(e) {
        if (!this.enabled) return;
        
        this.mouseX = e.clientX;
        this.mouseY = e.clientY;
        
        const element = e.target;
        
        // Update overlay
        if (this.overlay && this.overlay.isConnected) {
            const mouseEl = this.overlay.querySelector('#debug-mouse');
            if (mouseEl) {
                mouseEl.textContent = `Mouse: (${this.mouseX}, ${this.mouseY})`;
            }
            
            if (element !== this.lastElement) {
                this.lastElement = element;
                this.updateElementInfo(element);
            }
        } else if (this.enabled) {
            // Overlay was removed, recreate it
            console.warn('[Debug Helper] Overlay missing, recreating...');
            this.createOverlay();
        }
    }
    
    updateElementInfo(element) {
        if (!this.overlay || !this.overlay.isConnected) return;
        
        const tagName = element.tagName.toLowerCase();
        const classes = element.className ? `.${element.className.split(' ').join('.')}` : 'None';
        const id = element.id ? `#${element.id}` : 'None';
        
        // Get event listeners (approximate)
        const events = this.getEventListeners(element);
        
        const elementEl = this.overlay.querySelector('#debug-element');
        const classesEl = this.overlay.querySelector('#debug-classes');
        const idEl = this.overlay.querySelector('#debug-id');
        const eventsEl = this.overlay.querySelector('#debug-events');
        
        if (elementEl) {
            elementEl.innerHTML = `Element: <span style="color: #00ffff;">&lt;${tagName}&gt;</span>`;
        }
        
        if (classesEl) {
            classesEl.innerHTML = `Classes: <span style="color: ${classes === 'None' ? '#666' : '#ffaa00'}">${classes}</span>`;
        }
        
        if (idEl) {
            idEl.innerHTML = `ID: <span style="color: ${id === 'None' ? '#666' : '#00aaff'}">${id}</span>`;
        }
        
        if (eventsEl) {
            eventsEl.innerHTML = `Events: <span style="color: ${events === 'None' ? '#666' : '#ff00ff'}">${events}</span>`;
        }
        
        // Console log (throttled)
        if (!this._lastLogTime || Date.now() - this._lastLogTime > 500) {
            console.log('%c[HOVER]', 'background: #00aaff; color: black; padding: 2px 4px; font-weight: bold;', {
                tag: tagName,
                id: element.id || null,
                classes: element.className || null,
                textContent: element.textContent?.substring(0, 50) || '',
                element: element
            });
            this._lastLogTime = Date.now();
        }
    }
    
    getEventListeners(element) {
        const events = [];
        
        // Check for common event attributes
        const eventAttrs = ['onclick', 'onmouseover', 'onmouseout', 'onmousedown', 'onmouseup', 'ondblclick', 'onchange', 'onsubmit'];
        
        eventAttrs.forEach(attr => {
            if (element[attr]) {
                events.push(attr.substring(2)); // Remove 'on' prefix
            }
        });
        
        // Check for data-action attribute (common pattern)
        if (element.dataset?.action) {
            events.push(`data-action="${element.dataset.action}"`);
        }
        
        // Check if element has event listeners via getEventListeners (Chrome DevTools API)
        if (typeof getEventListeners === 'function') {
            const listeners = getEventListeners(element);
            Object.keys(listeners).forEach(type => {
                if (listeners[type].length > 0) {
                    events.push(`${type}(${listeners[type].length})`);
                }
            });
        }
        
        return events.length > 0 ? events.join(', ') : 'None';
    }
    
    handleClick(e) {
        if (!this.enabled) return;
        
        e.preventDefault();
        e.stopPropagation();
        
        const element = e.target;
        
        console.group('%c🎯 CLICKED ELEMENT', 'background: #ff00ff; color: white; font-size: 14px; font-weight: bold; padding: 4px;');
        
        console.log('%cElement Details:', 'color: #00ffff; font-weight: bold;');
        console.log('Tag:', element.tagName);
        console.log('ID:', element.id || '(none)');
        console.log('Classes:', element.className || '(none)');
        console.log('Text Content:', element.textContent?.substring(0, 100) || '(empty)');
        
        console.log('%nAttributes:', 'color: #ffaa00; font-weight: bold;');
        Array.from(element.attributes).forEach(attr => {
            console.log(`  ${attr.name}: ${attr.value}`);
        });
        
        console.log('%nData Attributes:', 'color: #00ff00; font-weight: bold;');
        Object.keys(element.dataset).forEach(key => {
            console.log(`  data-${key}: ${element.dataset[key]}`);
        });
        
        console.log('%nComputed Styles (Key):', 'color: #ff00aa; font-weight: bold;');
        const computed = window.getComputedStyle(element);
        const keyStyles = ['display', 'position', 'z-index', 'opacity', 'pointer-events', 'cursor', 'visibility'];
        keyStyles.forEach(prop => {
            console.log(`  ${prop}: ${computed.getPropertyValue(prop)}`);
        });
        
        console.log('%nParent Chain:', 'color: #aaff00; font-weight: bold;');
        let parent = element.parentElement;
        let depth = 1;
        while (parent && depth <= 5) {
            console.log(`  ${depth}. <${parent.tagName.toLowerCase()}>${parent.id ? ` #${parent.id}` : ''}${parent.className ? ` .${parent.className.split(' ').join('.')}` : ''}`);
            parent = parent.parentElement;
            depth++;
        }
        
        console.log('%nEvent Listeners:', 'color: #ff0000; font-weight: bold;');
        if (typeof getEventListeners === 'function') {
            const listeners = getEventListeners(element);
            if (Object.keys(listeners).length > 0) {
                Object.keys(listeners).forEach(type => {
                    console.log(`  ${type}:`, listeners[type]);
                });
            } else {
                console.log('  No event listeners found (via getEventListeners)');
            }
        } else {
            console.log('  getEventListeners not available (use Chrome DevTools)');
        }
        
        // Check for inline handlers
        const inlineHandlers = ['onclick', 'onmouseover', 'onmouseout', 'onmousedown', 'onmouseup'];
        const foundHandlers = [];
        inlineHandlers.forEach(handler => {
            if (element[handler]) {
                foundHandlers.push(handler);
            }
        });
        if (foundHandlers.length > 0) {
            console.log('  Inline handlers:', foundHandlers.join(', '));
        }
        
        console.log('%nDirect Element Reference:', 'color: #00ffff; font-weight: bold;');
        console.log(element);
        
        console.log('%nSuggested Fix Selector:', 'color: #00ff00; font-weight: bold; font-size: 12px;');
        const selector = this.generateSelector(element);
        console.log(`  document.querySelector('${selector}')`);
        
        console.groupEnd();
        
        // Flash the element
        this.flashElement(element);
    }
    
    generateSelector(element) {
        if (element.id) {
            return `#${element.id}`;
        }
        
        if (element.className && typeof element.className === 'string') {
            const classes = element.className.trim().split(/\s+/).join('.');
            return `${element.tagName.toLowerCase()}.${classes}`;
        }
        
        if (element.dataset?.action) {
            return `[data-action="${element.dataset.action}"]`;
        }
        
        return element.tagName.toLowerCase();
    }
    
    flashElement(element) {
        const original = element.style.outline;
        const originalBg = element.style.background;
        
        element.style.outline = '3px solid #ff00ff';
        element.style.background = 'rgba(255, 0, 255, 0.2)';
        
        setTimeout(() => {
            element.style.outline = '3px solid #00ff00';
            element.style.background = 'rgba(0, 255, 0, 0.2)';
            
            setTimeout(() => {
                element.style.outline = original;
                element.style.background = originalBg;
            }, 200);
        }, 200);
    }
    
    showNotification(message, color) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: ${color};
            color: ${color === '#00ff00' ? 'black' : 'white'};
            padding: 20px 40px;
            border-radius: 8px;
            font-family: 'Consolas', monospace;
            font-size: 24px;
            font-weight: bold;
            z-index: 9999999;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
            animation: fadeInOut 2s ease-in-out;
        `;
        
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 2000);
    }
}

// Auto-initialize
if (typeof window !== 'undefined') {
    window.debugHelper = new DebugHelper();
    
    // Add CSS animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeInOut {
            0% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
            20% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
            80% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
            100% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
        }
    `;
    document.head.appendChild(style);
}

