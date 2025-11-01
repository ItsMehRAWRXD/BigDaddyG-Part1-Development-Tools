/**
 * Tab Drag and Reorder Module
 * Enables drag-and-drop tab reordering
 */

class TabDragReorder {
    constructor(tabManager) {
        this.tabManager = tabManager;
        this.draggedTab = null;
        this.draggedElement = null;
        this.dragPlaceholder = null;
        this.dropIndicator = null;
        
        this.init();
    }

    init() {
        console.log('[TabDragReorder] Initializing tab drag-and-drop...');
        this.createDropIndicator();
        this.setupEventListeners();
    }

    createDropIndicator() {
        this.dropIndicator = document.createElement('div');
        this.dropIndicator.className = 'tab-drop-indicator';
        this.dropIndicator.style.cssText = `
            position: absolute;
            width: 2px;
            height: 28px;
            background: #007acc;
            display: none;
            pointer-events: none;
            z-index: 1000;
        `;
        document.body.appendChild(this.dropIndicator);
    }

    setupEventListeners() {
        // Use event delegation on tab bar
        const tabBar = document.getElementById('tabBar');
        if (!tabBar) {
            console.error('[TabDragReorder] Tab bar not found');
            return;
        }

        // Mouse events
        tabBar.addEventListener('mousedown', this.handleMouseDown.bind(this), true);
        document.addEventListener('mousemove', this.handleMouseMove.bind(this));
        document.addEventListener('mouseup', this.handleMouseUp.bind(this));

        // Touch events for mobile
        tabBar.addEventListener('touchstart', this.handleTouchStart.bind(this), true);
        document.addEventListener('touchmove', this.handleTouchMove.bind(this));
        document.addEventListener('touchend', this.handleTouchEnd.bind(this));
    }

    handleMouseDown(e) {
        const tabElement = e.target.closest('.editor-tab');
        if (!tabElement) return;

        // Don't drag if clicking close button
        if (e.target.closest('.tab-close')) return;

        this.startDrag(tabElement, e.clientX, e.clientY);
        e.preventDefault();
    }

    handleTouchStart(e) {
        const tabElement = e.target.closest('.editor-tab');
        if (!tabElement) return;

        // Don't drag if touching close button
        if (e.target.closest('.tab-close')) return;

        const touch = e.touches[0];
        this.startDrag(tabElement, touch.clientX, touch.clientY);
        e.preventDefault();
    }

    startDrag(tabElement, clientX, clientY) {
        const tabId = tabElement.dataset.id;
        this.draggedTab = this.tabManager.tabs.find(t => t.id === tabId);
        
        if (!this.draggedTab) return;

        this.draggedElement = tabElement;
        
        // Add dragging class
        tabElement.classList.add('dragging');
        
        // Create drag placeholder
        this.createDragPlaceholder(tabElement);
        
        // Store initial position
        this.dragStartX = clientX;
        this.dragStartY = clientY;
        
        console.log('[TabDragReorder] Started dragging tab:', this.draggedTab.label);
    }

    createDragPlaceholder(tabElement) {
        this.dragPlaceholder = document.createElement('div');
        this.dragPlaceholder.className = 'tab-drag-placeholder';
        this.dragPlaceholder.textContent = tabElement.querySelector('.tab-label')?.textContent || 'Tab';
        
        this.dragPlaceholder.style.cssText = `
            position: fixed;
            background: #2d2d30;
            color: #ffffff;
            padding: 6px 12px;
            border: 1px solid #007acc;
            border-radius: 3px;
            font-size: 13px;
            pointer-events: none;
            z-index: 10000;
            opacity: 0.9;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
        `;
        
        document.body.appendChild(this.dragPlaceholder);
    }

    handleMouseMove(e) {
        if (!this.draggedTab) return;
        
        this.updateDrag(e.clientX, e.clientY);
        e.preventDefault();
    }

    handleTouchMove(e) {
        if (!this.draggedTab) return;
        
        const touch = e.touches[0];
        this.updateDrag(touch.clientX, touch.clientY);
        e.preventDefault();
    }

    updateDrag(clientX, clientY) {
        // Update placeholder position
        if (this.dragPlaceholder) {
            this.dragPlaceholder.style.left = (clientX + 10) + 'px';
            this.dragPlaceholder.style.top = (clientY + 10) + 'px';
        }

        // Find drop target
        const tabBar = document.getElementById('tabBar');
        if (!tabBar) return;

        const tabs = Array.from(tabBar.querySelectorAll('.editor-tab:not(.dragging)'));
        let dropTarget = null;
        let insertBefore = false;

        for (const tab of tabs) {
            const rect = tab.getBoundingClientRect();
            const midX = rect.left + rect.width / 2;

            if (clientX >= rect.left && clientX <= rect.right) {
                dropTarget = tab;
                insertBefore = clientX < midX;
                break;
            }
        }

        // Update drop indicator
        if (dropTarget) {
            const rect = dropTarget.getBoundingClientRect();
            this.dropIndicator.style.display = 'block';
            
            if (insertBefore) {
                this.dropIndicator.style.left = rect.left + 'px';
            } else {
                this.dropIndicator.style.left = (rect.right - 2) + 'px';
            }
            this.dropIndicator.style.top = rect.top + 'px';
            
            this.currentDropTarget = dropTarget;
            this.currentInsertBefore = insertBefore;
        } else {
            this.dropIndicator.style.display = 'none';
            this.currentDropTarget = null;
        }
    }

    handleMouseUp(e) {
        if (!this.draggedTab) return;
        
        this.endDrag();
        e.preventDefault();
    }

    handleTouchEnd(e) {
        if (!this.draggedTab) return;
        
        this.endDrag();
        e.preventDefault();
    }

    endDrag() {
        // Perform reorder if there's a valid drop target
        if (this.currentDropTarget) {
            const targetTabId = this.currentDropTarget.dataset.id;
            this.performReorder(this.draggedTab.id, targetTabId, this.currentInsertBefore);
        }

        // Cleanup
        if (this.draggedElement) {
            this.draggedElement.classList.remove('dragging');
        }

        if (this.dragPlaceholder) {
            this.dragPlaceholder.remove();
            this.dragPlaceholder = null;
        }

        this.dropIndicator.style.display = 'none';

        this.draggedTab = null;
        this.draggedElement = null;
        this.currentDropTarget = null;
        this.currentInsertBefore = false;
    }

    performReorder(draggedTabId, targetTabId, insertBefore) {
        const draggedIndex = this.tabManager.tabs.findIndex(t => t.id === draggedTabId);
        const targetIndex = this.tabManager.tabs.findIndex(t => t.id === targetTabId);

        if (draggedIndex === -1 || targetIndex === -1) return;
        if (draggedIndex === targetIndex) return;

        console.log(`[TabDragReorder] Reordering: ${draggedIndex} -> ${targetIndex} (${insertBefore ? 'before' : 'after'})`);

        // Remove dragged tab from array
        const [draggedTab] = this.tabManager.tabs.splice(draggedIndex, 1);

        // Calculate new index
        let newIndex = targetIndex;
        if (draggedIndex < targetIndex) {
            newIndex--; // Adjust for removed element
        }
        if (!insertBefore) {
            newIndex++; // Insert after
        }

        // Insert at new position
        this.tabManager.tabs.splice(newIndex, 0, draggedTab);

        // Re-render tabs
        this.tabManager.renderTabs();

        // Restore active state
        this.tabManager.setActiveTab(draggedTabId);

        console.log('[TabDragReorder] Tab reordering complete');
    }

    destroy() {
        if (this.dropIndicator) {
            this.dropIndicator.remove();
        }
        // Event listeners will be cleaned up by garbage collection
    }
}

// Add CSS styles
const style = document.createElement('style');
style.id = 'tabDragReorderStyles';
style.textContent = `
    .editor-tab {
        cursor: grab;
        user-select: none;
        -webkit-user-select: none;
        transition: background-color 0.15s ease, transform 0.15s ease;
    }

    .editor-tab:active {
        cursor: grabbing;
    }

    .editor-tab.dragging {
        opacity: 0.5;
        transform: scale(0.95);
    }

    .tab-drag-placeholder {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica', 'Arial', sans-serif;
    }

    .tab-drop-indicator {
        animation: tabDropPulse 0.8s ease-in-out infinite;
    }

    @keyframes tabDropPulse {
        0%, 100% {
            opacity: 0.6;
            transform: scaleX(1);
        }
        50% {
            opacity: 1;
            transform: scaleX(1.5);
        }
    }

    /* Prevent text selection during drag */
    body.tab-dragging {
        user-select: none;
        -webkit-user-select: none;
    }
`;

if (!document.getElementById('tabDragReorderStyles')) {
    document.head.appendChild(style);
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TabDragReorder;
}

console.log('[TabDragReorder] Tab drag-and-drop module loaded');

