/**
 * OpenGL Quill Editor with Transparency and Color Controls
 * Features:
 * - Transparency slider for background
 * - Text color picker
 * - Syntax highlighting with customizable colors
 * - OpenGL rendering for smooth effects
 */

class OpenGLQuillEditor {
    constructor(container, options = {}) {
        this.container = container;
        this.options = {
            transparency: options.transparency || 1.0,
            backgroundColor: options.backgroundColor || '#1e1e1e',
            textColor: options.textColor || '#d4d4d4',
            fontSize: options.fontSize || 14,
            fontFamily: options.fontFamily || 'Consolas, Monaco, monospace',
            syntaxColors: options.syntaxColors || this.getDefaultSyntaxColors(),
            ...options
        };
        
        this.quill = null;
        this.syntaxHighlighter = null;
        this.glCanvas = null;
        this.gl = null;
        
        this.init();
    }

    getDefaultSyntaxColors() {
        return {
            keyword: '#569cd6',      // Blue for keywords
            string: '#ce9178',       // Orange for strings
            number: '#b5cea8',       // Light green for numbers
            comment: '#6a9955',      // Green for comments
            function: '#dcdcaa',     // Yellow for functions
            variable: '#9cdcfe',     // Light blue for variables
            operator: '#d4d4d4',     // White for operators
            type: '#4ec9b0',         // Teal for types
            constant: '#4fc1ff',     // Bright blue for constants
            property: '#9cdcfe'      // Light blue for properties
        };
    }

    init() {
        // Create main container structure
        this.container.innerHTML = `
            <div class="opengl-quill-editor">
                <!-- Control Panel -->
                <div class="editor-controls">
                    <div class="control-group">
                        <label>Transparency</label>
                        <input type="range" id="transparencySlider" min="0" max="1" step="0.01" value="${this.options.transparency}">
                        <span id="transparencyValue">${Math.round(this.options.transparency * 100)}%</span>
                    </div>
                    
                    <div class="control-group">
                        <label>Text Color</label>
                        <input type="color" id="textColorPicker" value="${this.options.textColor}">
                    </div>
                    
                    <div class="control-group">
                        <label>BG Color</label>
                        <input type="color" id="bgColorPicker" value="${this.options.backgroundColor}">
                    </div>
                    
                    <button class="control-btn" id="syntaxColorsBtn">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 2a6 6 0 110 12A6 6 0 018 2zm0 1a5 5 0 100 10A5 5 0 008 3z"/>
                            <path d="M8 5v3l2 2"/>
                        </svg>
                        Syntax Colors
                    </button>
                    
                    <button class="control-btn" id="resetColorsBtn">Reset</button>
                </div>
                
                <!-- OpenGL Canvas (behind editor) -->
                <canvas class="gl-canvas" id="glCanvas"></canvas>
                
                <!-- Quill Editor -->
                <div class="quill-container" id="quillContainer"></div>
            </div>
        `;

        this.initOpenGL();
        this.initQuill();
        this.setupControls();
        this.startRenderLoop();
    }

    initOpenGL() {
        this.glCanvas = document.getElementById('glCanvas');
        const rect = this.container.getBoundingClientRect();
        
        this.glCanvas.width = rect.width;
        this.glCanvas.height = rect.height;
        
        // Get WebGL context
        this.gl = this.glCanvas.getContext('webgl', { alpha: true, premultipliedAlpha: false });
        
        if (!this.gl) {
            console.warn('[OpenGL Quill] WebGL not supported, falling back to regular canvas');
            return;
        }
        
        console.log('[OpenGL Quill] WebGL initialized');
        
        // Initialize shaders for background effects
        this.initShaders();
    }

    initShaders() {
        const gl = this.gl;
        
        // Vertex shader
        const vertexShaderSource = `
            attribute vec2 a_position;
            varying vec2 v_uv;
            
            void main() {
                v_uv = a_position * 0.5 + 0.5;
                gl_Position = vec4(a_position, 0.0, 1.0);
            }
        `;
        
        // Fragment shader with transparency effect
        const fragmentShaderSource = `
            precision mediump float;
            varying vec2 v_uv;
            uniform float u_time;
            uniform float u_transparency;
            uniform vec3 u_bgColor;
            
            void main() {
                // Subtle animated gradient effect
                vec2 uv = v_uv;
                float gradient = uv.y * 0.1 + sin(u_time * 0.5 + uv.x * 3.14) * 0.05;
                
                vec3 color = u_bgColor + vec3(gradient);
                gl_FragColor = vec4(color, u_transparency);
            }
        `;
        
        // Compile shaders
        const vertexShader = this.compileShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
        const fragmentShader = this.compileShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);
        
        // Create program
        this.program = gl.createProgram();
        gl.attachShader(this.program, vertexShader);
        gl.attachShader(this.program, fragmentShader);
        gl.linkProgram(this.program);
        
        if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) {
            console.error('[OpenGL Quill] Program link failed:', gl.getProgramInfoLog(this.program));
            return;
        }
        
        // Get attribute and uniform locations
        this.positionLocation = gl.getAttribLocation(this.program, 'a_position');
        this.timeLocation = gl.getUniformLocation(this.program, 'u_time');
        this.transparencyLocation = gl.getUniformLocation(this.program, 'u_transparency');
        this.bgColorLocation = gl.getUniformLocation(this.program, 'u_bgColor');
        
        // Create full-screen quad
        const positions = new Float32Array([
            -1, -1,
             1, -1,
            -1,  1,
            -1,  1,
             1, -1,
             1,  1
        ]);
        
        this.positionBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.positionBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);
        
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    }

    compileShader(gl, type, source) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            console.error('[OpenGL Quill] Shader compile failed:', gl.getShaderInfoLog(shader));
            gl.deleteShader(shader);
            return null;
        }
        
        return shader;
    }

    initQuill() {
        const quillContainer = document.getElementById('quillContainer');
        
        // Initialize Quill with custom options
        this.quill = new Quill(quillContainer, {
            theme: 'snow',
            modules: {
                syntax: true,
                toolbar: [
                    [{ 'header': [1, 2, 3, false] }],
                    ['bold', 'italic', 'underline', 'code'],
                    [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                    ['code-block'],
                    ['clean']
                ]
            },
            placeholder: 'Start typing...'
        });
        
        // Apply custom styling
        this.updateEditorStyles();
        
        // Setup syntax highlighting
        this.setupSyntaxHighlighting();
        
        console.log('[OpenGL Quill] Quill editor initialized');
    }

    setupSyntaxHighlighting() {
        // Custom syntax highlighter
        this.quill.on('text-change', () => {
            this.highlightSyntax();
        });
    }

    highlightSyntax() {
        const text = this.quill.getText();
        const language = this.detectLanguage(text);
        
        if (!language) return;
        
        // Clear existing highlighting
        this.quill.removeFormat(0, text.length);
        
        // Apply syntax highlighting based on language
        const tokens = this.tokenize(text, language);
        
        tokens.forEach(token => {
            const color = this.options.syntaxColors[token.type];
            if (color) {
                this.quill.formatText(token.start, token.length, {
                    color: color
                });
            }
        });
    }

    detectLanguage(text) {
        // Simple language detection
        if (text.includes('function') || text.includes('const') || text.includes('let')) {
            return 'javascript';
        } else if (text.includes('def ') || text.includes('import ')) {
            return 'python';
        } else if (text.includes('$') && text.includes('-')) {
            return 'powershell';
        }
        return 'plaintext';
    }

    tokenize(text, language) {
        const tokens = [];
        
        // Simple tokenizer (would be more sophisticated in production)
        const patterns = {
            keyword: /\b(function|const|let|var|if|else|for|while|return|class|import|export|def|async|await)\b/g,
            string: /(["'`])(?:(?!\1)[^\\]|\\.)*?\1/g,
            number: /\b\d+\.?\d*\b/g,
            comment: /\/\/.*$|\/\*[\s\S]*?\*\//gm,
            function: /\b([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/g
        };
        
        for (const [type, pattern] of Object.entries(patterns)) {
            let match;
            const regex = new RegExp(pattern);
            regex.lastIndex = 0;
            
            while ((match = regex.exec(text)) !== null) {
                tokens.push({
                    type,
                    start: match.index,
                    length: match[0].length,
                    text: match[0]
                });
            }
        }
        
        // Sort by position
        tokens.sort((a, b) => a.start - b.start);
        
        return tokens;
    }

    setupControls() {
        // Transparency slider
        const transparencySlider = document.getElementById('transparencySlider');
        const transparencyValue = document.getElementById('transparencyValue');
        
        transparencySlider.addEventListener('input', (e) => {
            this.options.transparency = parseFloat(e.target.value);
            transparencyValue.textContent = Math.round(this.options.transparency * 100) + '%';
            this.updateEditorStyles();
        });
        
        // Text color picker
        const textColorPicker = document.getElementById('textColorPicker');
        textColorPicker.addEventListener('change', (e) => {
            this.options.textColor = e.target.value;
            this.updateEditorStyles();
            this.highlightSyntax();
        });
        
        // Background color picker
        const bgColorPicker = document.getElementById('bgColorPicker');
        bgColorPicker.addEventListener('change', (e) => {
            this.options.backgroundColor = e.target.value;
            this.updateEditorStyles();
        });
        
        // Syntax colors button
        document.getElementById('syntaxColorsBtn').addEventListener('click', () => {
            this.showSyntaxColorsDialog();
        });
        
        // Reset button
        document.getElementById('resetColorsBtn').addEventListener('click', () => {
            this.resetColors();
        });
    }

    updateEditorStyles() {
        const editor = this.quill.root;
        
        // Apply transparency and colors
        editor.style.background = `${this.options.backgroundColor}${Math.round(this.options.transparency * 255).toString(16).padStart(2, '0')}`;
        editor.style.color = this.options.textColor;
        editor.style.fontSize = this.options.fontSize + 'px';
        editor.style.fontFamily = this.options.fontFamily;
    }

    showSyntaxColorsDialog() {
        const dialog = document.createElement('div');
        dialog.className = 'syntax-colors-dialog';
        dialog.innerHTML = `
            <div class="dialog-backdrop" onclick="this.parentElement.remove()"></div>
            <div class="dialog-content">
                <h3>Syntax Highlight Colors</h3>
                <div class="color-controls">
                    ${Object.entries(this.options.syntaxColors).map(([type, color]) => `
                        <div class="color-control">
                            <label>${type}</label>
                            <input type="color" data-type="${type}" value="${color}">
                        </div>
                    `).join('')}
                </div>
                <div class="dialog-actions">
                    <button onclick="this.closest('.syntax-colors-dialog').remove()" class="btn-primary">OK</button>
                </div>
            </div>
        `;
        
        // Setup color pickers
        dialog.querySelectorAll('input[type="color"]').forEach(input => {
            input.addEventListener('change', (e) => {
                const type = e.target.dataset.type;
                this.options.syntaxColors[type] = e.target.value;
                this.highlightSyntax();
            });
        });
        
        document.body.appendChild(dialog);
    }

    resetColors() {
        this.options.transparency = 1.0;
        this.options.backgroundColor = '#1e1e1e';
        this.options.textColor = '#d4d4d4';
        this.options.syntaxColors = this.getDefaultSyntaxColors();
        
        document.getElementById('transparencySlider').value = this.options.transparency;
        document.getElementById('transparencyValue').textContent = '100%';
        document.getElementById('textColorPicker').value = this.options.textColor;
        document.getElementById('bgColorPicker').value = this.options.backgroundColor;
        
        this.updateEditorStyles();
        this.highlightSyntax();
    }

    startRenderLoop() {
        if (!this.gl) return;
        
        let startTime = Date.now();
        
        const render = () => {
            const time = (Date.now() - startTime) / 1000;
            
            const gl = this.gl;
            gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            
            gl.useProgram(this.program);
            
            // Set uniforms
            gl.uniform1f(this.timeLocation, time);
            gl.uniform1f(this.transparencyLocation, this.options.transparency);
            
            // Convert hex to RGB
            const bgColor = this.hexToRgb(this.options.backgroundColor);
            gl.uniform3f(this.bgColorLocation, bgColor.r / 255, bgColor.g / 255, bgColor.b / 255);
            
            // Set position attribute
            gl.bindBuffer(gl.ARRAY_BUFFER, this.positionBuffer);
            gl.enableVertexAttribArray(this.positionLocation);
            gl.vertexAttribPointer(this.positionLocation, 2, gl.FLOAT, false, 0, 0);
            
            // Draw
            gl.drawArrays(gl.TRIANGLES, 0, 6);
            
            requestAnimationFrame(render);
        };
        
        render();
    }

    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : { r: 0, g: 0, b: 0 };
    }

    getValue() {
        return this.quill.getText();
    }

    setValue(content) {
        this.quill.setText(content);
        this.highlightSyntax();
    }

    destroy() {
        if (this.quill) {
            // Quill doesn't have a destroy method, just clear the container
        }
        if (this.gl) {
            // Clean up WebGL resources
            this.gl.deleteProgram(this.program);
            this.gl.deleteBuffer(this.positionBuffer);
        }
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = OpenGLQuillEditor;
}

