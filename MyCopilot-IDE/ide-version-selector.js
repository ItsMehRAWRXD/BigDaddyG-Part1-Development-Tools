/**
 * IDE Version Selector & Transparency System
 * Switch between Monaco and OpenGL Quill
 * Control transparency for ALL IDE components
 */

class IDEVersionSelector {
    constructor() {
        this.currentVersion = localStorage.getItem('ideVersion') || 'monaco';
        this.transparencySettings = this.loadTransparencySettings();
        this.glShader = null;
    }

    loadTransparencySettings() {
        const defaults = {
            editor: { background: '#1e1e1e', text: '#d4d4d4', transparency: 1.0 },
            aiPane: { background: '#252526', text: '#d4d4d4', transparency: 1.0 },
            sidebar: { background: '#252526', text: '#ccc', transparency: 1.0 },
            terminal: { background: '#1e1e1e', text: '#d4d4d4', transparency: 1.0 },
            panels: { background: '#252526', text: '#d4d4d4', transparency: 1.0 },
            menuBar: { background: '#3c3c3c', text: '#ccc', transparency: 1.0 },
            statusBar: { background: '#007acc', text: '#fff', transparency: 1.0 }
        };

        const saved = localStorage.getItem('transparencySettings');
        return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
    }

    saveTransparencySettings() {
        localStorage.setItem('transparencySettings', JSON.stringify(this.transparencySettings));
    }

    createSelector() {
        return `
            <div class="ide-version-selector-panel" id="versionSelectorPanel">
                <div class="panel-header">
                    <span class="panel-title">IDE Appearance</span>
                    <button class="panel-close" id="versionSelectorClose">
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                            <path d="M6 4.6L9.3 1.3l1.4 1.4L7.4 6l3.3 3.3-1.4 1.4L6 7.4l-3.3 3.3-1.4-1.4L4.6 6 1.3 2.7 2.7 1.3z"/>
                        </svg>
                    </button>
                </div>

                <!-- Version Selector -->
                <div class="version-selector-section">
                    <h3>Editor Version</h3>
                    <div class="version-buttons">
                        <button class="version-btn ${this.currentVersion === 'monaco' ? 'active' : ''}" data-version="monaco">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2L2 7v10l10 5 10-5V7L12 2zm0 2.2L19 7.5v9l-7 3.5-7-3.5v-9l7-3.3z"/>
                            </svg>
                            <span>Monaco</span>
                            <small>Professional, VS Code editor</small>
                        </button>
                        <button class="version-btn ${this.currentVersion === 'quill' ? 'active' : ''}" data-version="quill">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M20 6L14 12l6 6-1.4 1.4L12 12.8l-6.6 6.6L4 18l6-6L4 6l1.4-1.4L12 11.2l6.6-6.6z"/>
                            </svg>
                            <span>OpenGL Quill</span>
                            <small>Shader effects, full customization</small>
                        </button>
                    </div>
                </div>

                <!-- Transparency Controls -->
                <div class="transparency-section">
                    <h3>Transparency & Colors</h3>
                    <p class="section-description">Make IDE transparent to see through to videos, docs, or other content while coding!</p>
                    
                    ${this.createComponentControls('editor', 'Main Editor')}
                    ${this.createComponentControls('aiPane', 'AI Pane')}
                    ${this.createComponentControls('sidebar', 'Sidebar (Explorer)')}
                    ${this.createComponentControls('terminal', 'Terminal')}
                    ${this.createComponentControls('panels', 'Panels (Git/Search/Debug)')}
                    ${this.createComponentControls('menuBar', 'Menu Bar')}
                    ${this.createComponentControls('statusBar', 'Status Bar')}
                </div>

                <!-- OpenGL Shader Options -->
                <div class="shader-section">
                    <h3>Visual Effects (OpenGL Shaders)</h3>
                    <label class="checkbox-label">
                        <input type="checkbox" id="enableShader" ${this.transparencySettings.enableShader ? 'checked' : ''}>
                        Enable animated background shader
                    </label>
                    <label class="checkbox-label">
                        <input type="checkbox" id="enableBlur" ${this.transparencySettings.enableBlur ? 'checked' : ''}>
                        Blur background behind IDE (Windows 11 acrylic effect)
                    </label>
                    <div class="slider-control">
                        <label>Shader Animation Speed</label>
                        <input type="range" id="shaderSpeed" min="0" max="2" step="0.1" value="${this.transparencySettings.shaderSpeed || 1.0}">
                        <span>${(this.transparencySettings.shaderSpeed || 1.0).toFixed(1)}x</span>
                    </div>
                </div>

                <!-- Presets -->
                <div class="presets-section">
                    <h3>Quick Presets</h3>
                    <div class="preset-buttons">
                        <button class="preset-btn" onclick="versionSelector.applyPreset('opaque')">
                            Opaque (100%)
                        </button>
                        <button class="preset-btn" onclick="versionSelector.applyPreset('slight')">
                            Slight (90%)
                        </button>
                        <button class="preset-btn" onclick="versionSelector.applyPreset('medium')">
                            Medium (75%)
                        </button>
                        <button class="preset-btn" onclick="versionSelector.applyPreset('heavy')">
                            Heavy (50%)
                        </button>
                        <button class="preset-btn" onclick="versionSelector.applyPreset('ghost')">
                            Ghost (25%)
                        </button>
                    </div>
                </div>

                <!-- Action Buttons -->
                <div class="action-buttons">
                    <button class="btn-primary" onclick="versionSelector.applySettings()">Apply Settings</button>
                    <button class="btn-secondary" onclick="versionSelector.resetToDefaults()">Reset to Defaults</button>
                </div>
            </div>
        `;
    }

    createComponentControls(component, label) {
        const settings = this.transparencySettings[component];
        
        return `
            <div class="component-controls">
                <h4>${label}</h4>
                <div class="controls-grid">
                    <div class="slider-control">
                        <label>Background</label>
                        <input type="color" data-component="${component}" data-property="background" value="${settings.background}">
                    </div>
                    <div class="slider-control">
                        <label>Text</label>
                        <input type="color" data-component="${component}" data-property="text" value="${settings.text}">
                    </div>
                    <div class="slider-control">
                        <label>Transparency</label>
                        <div class="slider-with-value">
                            <input type="range" data-component="${component}" data-property="transparency" 
                                   min="0" max="1" step="0.01" value="${settings.transparency}">
                            <span class="slider-value">${Math.round(settings.transparency * 100)}%</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    setupEventListeners() {
        // Version selector buttons
        document.querySelectorAll('.version-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const version = btn.dataset.version;
                this.switchVersion(version);
            });
        });

        // Color pickers
        document.querySelectorAll('input[type="color"]').forEach(input => {
            input.addEventListener('change', (e) => {
                const component = e.target.dataset.component;
                const property = e.target.dataset.property;
                this.transparencySettings[component][property] = e.target.value;
                this.updatePreview();
            });
        });

        // Transparency sliders
        document.querySelectorAll('input[type="range"]').forEach(input => {
            input.addEventListener('input', (e) => {
                const component = e.target.dataset.component;
                const property = e.target.dataset.property;
                
                if (component && property) {
                    this.transparencySettings[component][property] = parseFloat(e.target.value);
                    
                    // Update value display
                    const valueSpan = e.target.parentElement.querySelector('.slider-value');
                    if (valueSpan) {
                        valueSpan.textContent = Math.round(parseFloat(e.target.value) * 100) + '%';
                    }
                    
                    this.updatePreview();
                }
            });
        });

        // Shader controls
        document.getElementById('enableShader')?.addEventListener('change', (e) => {
            this.transparencySettings.enableShader = e.target.checked;
            if (e.target.checked) {
                this.initOpenGLShader();
            } else {
                this.destroyOpenGLShader();
            }
        });

        document.getElementById('enableBlur')?.addEventListener('change', (e) => {
            this.transparencySettings.enableBlur = e.target.checked;
            this.applyBlurEffect(e.target.checked);
        });

        document.getElementById('shaderSpeed')?.addEventListener('input', (e) => {
            this.transparencySettings.shaderSpeed = parseFloat(e.target.value);
            e.target.nextElementSibling.textContent = e.target.value + 'x';
        });

        // Close button
        document.getElementById('versionSelectorClose')?.addEventListener('click', () => {
            document.getElementById('versionSelectorPanel').classList.remove('show');
        });
    }

    switchVersion(version) {
        console.log(`[IDE] Switching to ${version} version`);
        
        this.currentVersion = version;
        localStorage.setItem('ideVersion', version);
        
        // Update UI
        document.querySelectorAll('.version-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.version === version);
        });
        
        // Switch editor
        if (window.ide && window.ide.editorManager) {
            const content = window.ide.editorManager.getValue();
            const language = window.ide.editorManager.currentLanguage;
            const container = document.getElementById('editor-0');
            
            const editorType = version === 'monaco' ? 'monaco' : 'quill';
            window.ide.editorManager.switchEditor(editorType, container, content, language);
        }
        
        this.showNotification(`Switched to ${version} editor`);
    }

    updatePreview() {
        // Apply settings in real-time as preview
        this.applyTransparencyToElement('editor', '.editor-container, .monaco-editor');
        this.applyTransparencyToElement('aiPane', '.ai-pane');
        this.applyTransparencyToElement('sidebar', '.sidebar');
        this.applyTransparencyToElement('terminal', '.terminal-panel');
        this.applyTransparencyToElement('panels', '.search-panel, .git-panel, .debugger-panel');
        this.applyTransparencyToElement('menuBar', '.menu-bar');
        this.applyTransparencyToElement('statusBar', '.status-bar');
    }

    applyTransparencyToElement(component, selector) {
        const settings = this.transparencySettings[component];
        const elements = document.querySelectorAll(selector);
        
        elements.forEach(element => {
            // Convert transparency to alpha channel
            const alpha = Math.round(settings.transparency * 255).toString(16).padStart(2, '0');
            
            element.style.backgroundColor = settings.background + alpha;
            element.style.color = settings.text;
            
            // For transparency < 1, enable backdrop filter for blur effect
            if (settings.transparency < 1 && this.transparencySettings.enableBlur) {
                element.style.backdropFilter = `blur(${(1 - settings.transparency) * 10}px)`;
                element.style.webkitBackdropFilter = `blur(${(1 - settings.transparency) * 10}px)`;
            } else {
                element.style.backdropFilter = 'none';
                element.style.webkitBackdropFilter = 'none';
            }
        });
    }

    applySettings() {
        console.log('[IDE] Applying transparency settings');
        
        // Apply to all components
        Object.keys(this.transparencySettings).forEach(component => {
            if (typeof this.transparencySettings[component] === 'object' && 
                this.transparencySettings[component].transparency !== undefined) {
                this.applyTransparencyToComponent(component);
            }
        });
        
        // Save settings
        this.saveTransparencySettings();
        
        this.showNotification('Settings applied successfully!');
    }

    applyTransparencyToComponent(component) {
        const componentMap = {
            editor: '.editor-container, .monaco-editor, .ql-container',
            aiPane: '.ai-pane',
            sidebar: '.sidebar',
            terminal: '.terminal-panel',
            panels: '.search-panel, .git-panel, .debugger-panel',
            menuBar: '.menu-bar',
            statusBar: '.status-bar'
        };
        
        const selector = componentMap[component];
        if (selector) {
            this.applyTransparencyToElement(component, selector);
        }
    }

    applyPreset(preset) {
        const presets = {
            opaque: 1.0,
            slight: 0.9,
            medium: 0.75,
            heavy: 0.5,
            ghost: 0.25
        };
        
        const transparency = presets[preset];
        
        // Apply to all components
        Object.keys(this.transparencySettings).forEach(component => {
            if (typeof this.transparencySettings[component] === 'object' && 
                this.transparencySettings[component].transparency !== undefined) {
                this.transparencySettings[component].transparency = transparency;
            }
        });
        
        // Update UI sliders
        document.querySelectorAll('input[type="range"][data-property="transparency"]').forEach(slider => {
            slider.value = transparency;
            const valueSpan = slider.parentElement.querySelector('.slider-value');
            if (valueSpan) {
                valueSpan.textContent = Math.round(transparency * 100) + '%';
            }
        });
        
        this.updatePreview();
        this.showNotification(`Applied ${preset} transparency preset`);
    }

    resetToDefaults() {
        if (!confirm('Reset all transparency settings to defaults?')) return;
        
        this.transparencySettings = this.loadTransparencySettings();
        
        // Reload the panel
        const panel = document.getElementById('versionSelectorPanel');
        panel.innerHTML = this.createSelector();
        this.setupEventListeners();
        
        this.applySettings();
    }

    initOpenGLShader() {
        console.log('[IDE] Initializing OpenGL shader');
        
        // Create shader canvas behind everything
        if (document.getElementById('ideShaderCanvas')) return;
        
        const canvas = document.createElement('canvas');
        canvas.id = 'ideShaderCanvas';
        canvas.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            z-index: -1;
            pointer-events: none;
        `;
        
        document.body.insertBefore(canvas, document.body.firstChild);
        
        // Initialize WebGL
        const gl = canvas.getContext('webgl', { alpha: true });
        if (!gl) {
            console.warn('[IDE] WebGL not supported');
            return;
        }
        
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        this.glShader = { canvas, gl };
        this.setupShaderProgram(gl);
        this.startShaderAnimation();
    }

    setupShaderProgram(gl) {
        // Vertex shader
        const vertexShader = `
            attribute vec2 a_position;
            varying vec2 v_uv;
            void main() {
                v_uv = a_position * 0.5 + 0.5;
                gl_Position = vec4(a_position, 0.0, 1.0);
            }
        `;
        
        // Fragment shader - subtle animated gradient
        const fragmentShader = `
            precision mediump float;
            varying vec2 v_uv;
            uniform float u_time;
            uniform float u_speed;
            
            void main() {
                vec2 uv = v_uv;
                
                // Animated gradient
                float wave1 = sin(u_time * u_speed * 0.3 + uv.x * 3.14) * 0.5 + 0.5;
                float wave2 = cos(u_time * u_speed * 0.2 + uv.y * 2.0) * 0.5 + 0.5;
                
                vec3 color1 = vec3(0.05, 0.05, 0.1);
                vec3 color2 = vec3(0.1, 0.05, 0.15);
                
                vec3 finalColor = mix(color1, color2, wave1 * wave2);
                
                gl_FragColor = vec4(finalColor, 0.3);
            }
        `;
        
        // Compile and link
        const vs = gl.createShader(gl.VERTEX_SHADER);
        gl.shaderSource(vs, vertexShader);
        gl.compileShader(vs);
        
        const fs = gl.createShader(gl.FRAGMENT_SHADER);
        gl.shaderSource(fs, fragmentShader);
        gl.compileShader(fs);
        
        const program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        
        this.glShader.program = program;
        this.glShader.positionLoc = gl.getAttribLocation(program, 'a_position');
        this.glShader.timeLoc = gl.getUniformLocation(program, 'u_time');
        this.glShader.speedLoc = gl.getUniformLocation(program, 'u_speed');
        
        // Create buffer
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
            -1, -1, 1, -1, -1, 1,
            -1, 1, 1, -1, 1, 1
        ]), gl.STATIC_DRAW);
        
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    }

    startShaderAnimation() {
        const startTime = Date.now();
        
        const animate = () => {
            if (!this.transparencySettings.enableShader || !this.glShader) return;
            
            const time = (Date.now() - startTime) / 1000;
            const gl = this.glShader.gl;
            const program = this.glShader.program;
            
            gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            
            gl.useProgram(program);
            gl.uniform1f(this.glShader.timeLoc, time);
            gl.uniform1f(this.glShader.speedLoc, this.transparencySettings.shaderSpeed || 1.0);
            
            gl.bindBuffer(gl.ARRAY_BUFFER, this.glShader.buffer);
            gl.enableVertexAttribArray(this.glShader.positionLoc);
            gl.vertexAttribPointer(this.glShader.positionLoc, 2, gl.FLOAT, false, 0, 0);
            
            gl.drawArrays(gl.TRIANGLES, 0, 6);
            
            requestAnimationFrame(animate);
        };
        
        animate();
    }

    destroyOpenGLShader() {
        const canvas = document.getElementById('ideShaderCanvas');
        if (canvas) {
            canvas.remove();
        }
        this.glShader = null;
    }

    applyBlurEffect(enabled) {
        document.body.style.backdropFilter = enabled ? 'blur(20px)' : 'none';
        document.body.style.webkitBackdropFilter = enabled ? 'blur(20px)' : 'none';
    }

    showNotification(message) {
        console.log('[IDE]', message);
        // Could show toast notification
    }
}

// Create global instance
window.versionSelector = new IDEVersionSelector();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = IDEVersionSelector;
}

