/**
 * Virtual Scroller
 * Render only visible items for massive performance with large lists
 */

class VirtualScroller {
    constructor(container, options = {}) {
        this.container = container;
        this.options = {
            itemHeight: 24,              // Height of each item
            bufferSize: 10,              // Extra items to render above/below viewport
            renderChunk: 50,             // Number of items to render at once
            estimatedItemHeight: 24,     // For variable height items
            overscan: 5,                 // Items to render outside viewport
            ...options
        };

        this.items = [];
        this.visibleItems = [];
        this.scrollTop = 0;
        this.viewportHeight = 0;
        this.totalHeight = 0;
        this.startIndex = 0;
        this.endIndex = 0;

        this.renderFunction = options.renderItem || this.defaultRenderItem;
        
        this.init();
    }

    /**
     * Initialize virtual scroller
     */
    init() {
        // Setup container styles
        this.container.style.position = 'relative';
        this.container.style.overflow = 'auto';
        this.container.style.height = this.options.height || '100%';

        // Create viewport
        this.viewport = document.createElement('div');
        this.viewport.style.position = 'relative';
        this.viewport.style.width = '100%';
        this.container.appendChild(this.viewport);

        // Create content container
        this.content = document.createElement('div');
        this.content.style.position = 'absolute';
        this.content.style.top = '0';
        this.content.style.left = '0';
        this.content.style.right = '0';
        this.viewport.appendChild(this.content);

        // Add scroll listener
        this.container.addEventListener('scroll', () => this.onScroll());

        // Observe resize
        if ('ResizeObserver' in window) {
            this.resizeObserver = new ResizeObserver(() => this.updateViewportHeight());
            this.resizeObserver.observe(this.container);
        }

        this.updateViewportHeight();
        
        console.log('[VirtualScroller] 📜 Initialized');
    }

    /**
     * Set items to display
     */
    setItems(items) {
        this.items = items;
        this.totalHeight = items.length * this.options.itemHeight;
        this.viewport.style.height = `${this.totalHeight}px`;
        
        this.render();
        
        console.log(`[VirtualScroller] Set ${items.length} items`);
    }

    /**
     * Update viewport height
     */
    updateViewportHeight() {
        this.viewportHeight = this.container.clientHeight;
        this.render();
    }

    /**
     * Handle scroll event
     */
    onScroll() {
        this.scrollTop = this.container.scrollTop;
        this.render();
    }

    /**
     * Calculate visible range
     */
    calculateVisibleRange() {
        const itemHeight = this.options.itemHeight;
        const bufferSize = this.options.bufferSize;
        const overscan = this.options.overscan;

        // Calculate which items should be visible
        let startIndex = Math.floor(this.scrollTop / itemHeight) - bufferSize - overscan;
        let endIndex = Math.ceil((this.scrollTop + this.viewportHeight) / itemHeight) + bufferSize + overscan;

        // Clamp to valid range
        startIndex = Math.max(0, startIndex);
        endIndex = Math.min(this.items.length, endIndex);

        return { startIndex, endIndex };
    }

    /**
     * Render visible items
     */
    render() {
        if (this.items.length === 0) {
            this.content.innerHTML = '';
            return;
        }

        const { startIndex, endIndex } = this.calculateVisibleRange();

        // Only re-render if range changed
        if (startIndex === this.startIndex && endIndex === this.endIndex) {
            return;
        }

        this.startIndex = startIndex;
        this.endIndex = endIndex;

        // Clear content
        this.content.innerHTML = '';

        // Position content container
        this.content.style.transform = `translateY(${startIndex * this.options.itemHeight}px)`;

        // Render visible items
        const fragment = document.createDocumentFragment();
        
        for (let i = startIndex; i < endIndex; i++) {
            const item = this.items[i];
            const element = this.renderFunction(item, i);
            
            // Set fixed height
            element.style.height = `${this.options.itemHeight}px`;
            element.dataset.index = i;
            
            fragment.appendChild(element);
        }

        this.content.appendChild(fragment);

        console.log(`[VirtualScroller] Rendered ${endIndex - startIndex} items (${startIndex}-${endIndex})`);
    }

    /**
     * Default render function
     */
    defaultRenderItem(item, index) {
        const div = document.createElement('div');
        div.textContent = typeof item === 'object' ? JSON.stringify(item) : item;
        div.style.padding = '4px 8px';
        div.style.borderBottom = '1px solid #3c3c3c';
        return div;
    }

    /**
     * Scroll to index
     */
    scrollToIndex(index) {
        const scrollTop = index * this.options.itemHeight;
        this.container.scrollTop = scrollTop;
    }

    /**
     * Get item at index
     */
    getItem(index) {
        return this.items[index];
    }

    /**
     * Update single item
     */
    updateItem(index, newItem) {
        this.items[index] = newItem;
        
        // Re-render if visible
        if (index >= this.startIndex && index < this.endIndex) {
            const element = this.content.querySelector(`[data-index="${index}"]`);
            if (element) {
                const newElement = this.renderFunction(newItem, index);
                newElement.style.height = `${this.options.itemHeight}px`;
                newElement.dataset.index = index;
                element.replaceWith(newElement);
            }
        }
    }

    /**
     * Add item
     */
    addItem(item) {
        this.items.push(item);
        this.totalHeight = this.items.length * this.options.itemHeight;
        this.viewport.style.height = `${this.totalHeight}px`;
        this.render();
    }

    /**
     * Remove item
     */
    removeItem(index) {
        this.items.splice(index, 1);
        this.totalHeight = this.items.length * this.options.itemHeight;
        this.viewport.style.height = `${this.totalHeight}px`;
        this.render();
    }

    /**
     * Clear all items
     */
    clear() {
        this.items = [];
        this.totalHeight = 0;
        this.viewport.style.height = '0px';
        this.content.innerHTML = '';
    }

    /**
     * Get statistics
     */
    getStats() {
        return {
            totalItems: this.items.length,
            visibleItems: this.endIndex - this.startIndex,
            startIndex: this.startIndex,
            endIndex: this.endIndex,
            scrollTop: this.scrollTop,
            viewportHeight: this.viewportHeight,
            totalHeight: this.totalHeight,
            renderRatio: this.items.length > 0 
                ? ((this.endIndex - this.startIndex) / this.items.length * 100).toFixed(2) + '%'
                : '0%'
        };
    }

    /**
     * Destroy scroller
     */
    destroy() {
        if (this.resizeObserver) {
            this.resizeObserver.disconnect();
        }
        this.container.innerHTML = '';
    }
}

// Export
window.VirtualScroller = VirtualScroller;

console.log('[VirtualScroller] 📜 Virtual Scroller ready');

