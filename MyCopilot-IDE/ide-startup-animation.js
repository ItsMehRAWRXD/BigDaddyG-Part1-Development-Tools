/**
 * Professional IDE Startup Animation
 * Beautiful loading experience with progress tracking
 */

class IDEStartupAnimation {
    constructor() {
        this.steps = [
            { name: 'Initializing IDE Core', weight: 0.10 },
            { name: 'Loading Monaco Editor', weight: 0.30 },
            { name: 'Setting up File Explorer', weight: 0.15 },
            { name: 'Initializing Tab Manager', weight: 0.10 },
            { name: 'Configuring Menus', weight: 0.10 },
            { name: 'Setting up Terminal', weight: 0.10 },
            { name: 'Loading Workspace', weight: 0.15 }
        ];
        this.currentStep = 0;
        this.progress = 0;
        this.overlay = null;
    }

    show() {
        // Remove any existing overlay
        const existing = document.getElementById('ideStartupAnimation');
        if (existing) existing.remove();

        // Create overlay
        this.overlay = document.createElement('div');
        this.overlay.id = 'ideStartupAnimation';
        this.overlay.innerHTML = `
            <div class="startup-container">
                <!-- Logo -->
                <div class="startup-logo">
                    <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
                        <defs>
                            <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" style="stop-color:#007acc;stop-opacity:1" />
                                <stop offset="100%" style="stop-color:#4ec9b0;stop-opacity:1" />
                            </linearGradient>
                        </defs>
                        <!-- Code brackets icon -->
                        <path d="M 30 20 L 10 60 L 30 100" stroke="url(#logoGradient)" stroke-width="6" stroke-linecap="round" fill="none" class="bracket-left"/>
                        <path d="M 90 20 L 110 60 L 90 100" stroke="url(#logoGradient)" stroke-width="6" stroke-linecap="round" fill="none" class="bracket-right"/>
                        <!-- Plus signs -->
                        <path d="M 52 45 L 68 45 M 60 37 L 60 53" stroke="url(#logoGradient)" stroke-width="5" stroke-linecap="round" class="plus-1"/>
                        <path d="M 52 70 L 68 70 M 60 62 L 60 78" stroke="url(#logoGradient)" stroke-width="5" stroke-linecap="round" class="plus-2"/>
                    </svg>
                </div>

                <!-- Title -->
                <h1 class="startup-title">MyCopilot<span class="plus">++</span> IDE</h1>
                <p class="startup-subtitle">Complete Edition with AI</p>

                <!-- Progress Bar -->
                <div class="progress-container">
                    <div class="progress-bar">
                        <div class="progress-fill" id="startupProgress"></div>
                    </div>
                    <div class="progress-text">
                        <span id="startupStepName">Initializing...</span>
                        <span id="startupPercent">0%</span>
                    </div>
                </div>

                <!-- Loading Dots -->
                <div class="loading-dots">
                    <div class="dot"></div>
                    <div class="dot"></div>
                    <div class="dot"></div>
                </div>

                <!-- Features Carousel -->
                <div class="features-carousel">
                    <div class="feature active">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2z"/>
                        </svg>
                        50+ Programming Languages
                    </div>
                    <div class="feature">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2L2 7v10l10 5 10-5V7L12 2z"/>
                        </svg>
                        Monaco & Quill Editors
                    </div>
                    <div class="feature">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2z"/>
                        </svg>
                        Offline AI with Ollama
                    </div>
                    <div class="feature">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/>
                        </svg>
                        Full PowerShell Compiler
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(this.overlay);
        this.startFeatureCarousel();
        this.animateLogo();
    }

    startFeatureCarousel() {
        const features = this.overlay.querySelectorAll('.feature');
        let currentIndex = 0;

        setInterval(() => {
            features[currentIndex].classList.remove('active');
            currentIndex = (currentIndex + 1) % features.length;
            features[currentIndex].classList.add('active');
        }, 2000);
    }

    animateLogo() {
        // Logo animation is handled by CSS animations
    }

    updateStep(stepName, additionalProgress = 0) {
        if (this.currentStep < this.steps.length) {
            const step = this.steps[this.currentStep];
            this.progress += step.weight + additionalProgress;
            this.currentStep++;
        }

        const progressFill = document.getElementById('startupProgress');
        const stepNameEl = document.getElementById('startupStepName');
        const percentEl = document.getElementById('startupPercent');

        if (progressFill && stepNameEl && percentEl) {
            progressFill.style.width = `${Math.min(this.progress * 100, 100)}%`;
            stepNameEl.textContent = stepName;
            percentEl.textContent = `${Math.round(Math.min(this.progress * 100, 100))}%`;
        }
    }

    complete() {
        this.updateStep('Ready!', 1.0 - this.progress);
        
        // Immediately remove overlay (no animation delay)
        if (this.overlay) {
            this.overlay.style.opacity = '0';
            this.overlay.style.transition = 'opacity 0.3s ease';
            setTimeout(() => {
                if (this.overlay && this.overlay.parentNode) {
                    this.overlay.parentNode.removeChild(this.overlay);
                    this.overlay = null;
                }
            }, 300);
        }
        
        // Failsafe: Force remove by ID after 1 second
        setTimeout(() => {
            const overlay = document.getElementById('ideStartupAnimation');
            if (overlay && overlay.parentNode) {
                overlay.parentNode.removeChild(overlay);
            }
        }, 1000);
    }

    error(message) {
        if (this.overlay) {
            this.overlay.innerHTML = `
                <div class="startup-container">
                    <div style="color: #f48771; font-size: 48px; margin-bottom: 20px;">⚠</div>
                    <h1 class="startup-title" style="color: #f48771;">Initialization Failed</h1>
                    <p class="startup-subtitle">${message}</p>
                    <button onclick="location.reload()" style="
                        padding: 12px 24px;
                        background: #007acc;
                        color: white;
                        border: none;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 14px;
                        margin-top: 20px;
                        font-family: 'Segoe UI', sans-serif;
                    ">
                        Reload IDE
                    </button>
                </div>
            `;
        }
    }
}

// Export
window.IDEStartupAnimation = IDEStartupAnimation;

