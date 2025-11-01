/**
 * Monaco Editor CDN Fix
 * Replaces unreliable unpkg CDN with jsDelivr
 */

// Override Monaco loader configuration
if (typeof require !== 'undefined' && require.config) {
    require.config({
        paths: {
            'vs': 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs'
        }
    });
}

// Fix for Monaco worker loading
window.MonacoEnvironment = {
    getWorkerUrl: function (moduleId, label) {
        const baseUrl = 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs';
        
        if (label === 'json') {
            return `${baseUrl}/language/json/json.worker.js`;
        }
        if (label === 'css' || label === 'scss' || label === 'less') {
            return `${baseUrl}/language/css/css.worker.js`;
        }
        if (label === 'html' || label === 'handlebars' || label === 'razor') {
            return `${baseUrl}/language/html/html.worker.js`;
        }
        if (label === 'typescript' || label === 'javascript') {
            return `${baseUrl}/language/typescript/ts.worker.js`;
        }
        return `${baseUrl}/editor/editor.worker.js`;
    }
};

// Fallback loader for Monaco
window.loadMonacoSafely = async function() {
    try {
        // Try jsDelivr first
        if (typeof monaco === 'undefined') {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs/loader.js';
            
            return new Promise((resolve, reject) => {
                script.onload = () => {
                    require.config({ paths: { vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs' }});
                    require(['vs/editor/editor.main'], resolve);
                };
                script.onerror = () => {
                    console.warn('[Monaco] jsDelivr failed, trying cdnjs...');
                    // Fallback to cdnjs
                    const fallbackScript = document.createElement('script');
                    fallbackScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs/loader.min.js';
                    fallbackScript.onload = () => {
                        require.config({ paths: { vs: 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs' }});
                        require(['vs/editor/editor.main'], resolve);
                    };
                    fallbackScript.onerror = reject;
                    document.head.appendChild(fallbackScript);
                };
                document.head.appendChild(script);
            });
        }
    } catch (error) {
        console.error('[Monaco] Failed to load:', error);
        throw error;
    }
};

console.log('[Monaco] CDN fix applied - using jsDelivr instead of unpkg');