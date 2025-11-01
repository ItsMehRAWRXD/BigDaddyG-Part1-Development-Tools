/**
 * Rollup Configuration
 * Code Splitting, Tree Shaking, and Module Bundling
 */

import { terser } from 'rollup-plugin-terser';
import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import { visualizer } from 'rollup-plugin-visualizer';

export default {
    input: {
        // Multiple entry points for code splitting
        'ide-core': 'ide-core.js',
        'editor-modules': 'editor-modules.js',
        'lazy-loader': 'lazy-loader.js',
        'monaco-cache-loader': 'monaco-cache-loader.js',
        'dynamic-import-manager': 'dynamic-import-manager.js',
        'cdn-optimizer': 'cdn-optimizer.js',
        'lazy-image-loader': 'lazy-image-loader.js',
        'virtual-scroller': 'virtual-scroller.js',
        'worker-pool': 'worker-pool.js',
        'pwa-manager': 'pwa-manager.js',
        'service-worker': 'service-worker.js'
    },
    
    output: {
        dir: 'dist/bundles',
        format: 'es',           // ES modules for tree shaking
        sourcemap: true,         // Generate source maps
        chunkFileNames: 'chunks/[name]-[hash].js',  // Code split chunks
        entryFileNames: '[name].bundle.js',
        manualChunks: {
            // Manually split vendors
            'vendor-monaco': ['monaco-editor'],
            'vendor-utils': ['lodash', 'axios']  // Add if used
        }
    },
    
    plugins: [
        // Resolve node_modules
        resolve({
            browser: true,
            preferBuiltins: false
        }),
        
        // Convert CommonJS to ES6
        commonjs(),
        
        // Minification with tree shaking
        terser({
            compress: {
                drop_console: false,  // Keep console for debugging
                drop_debugger: true,
                pure_funcs: ['console.debug'],  // Remove console.debug
                passes: 2,              // Multiple optimization passes
                unsafe: false,
                warnings: false
            },
            mangle: {
                safari10: true,         // Safari 10 compatibility
                toplevel: false,
                properties: false
            },
            format: {
                comments: false,        // Remove comments
                ecma: 2020             // Target modern browsers
            }
        }),
        
        // Bundle analyzer
        visualizer({
            filename: 'dist/bundle-stats.html',
            open: false,
            gzipSize: true,
            brotliSize: true
        })
    ],
    
    // Tree shaking configuration
    treeshake: {
        moduleSideEffects: false,    // Assume modules have no side effects
        propertyReadSideEffects: false,
        tryCatchDeoptimization: false,
        unknownGlobalSideEffects: false,
        annotations: true,            // Respect /*#__PURE__*/ annotations
        correctVarValueBeforeDeclaration: false
    },
    
    // External dependencies (don't bundle)
    external: [
        'electron',
        'fs',
        'path',
        'child_process'
    ]
};

