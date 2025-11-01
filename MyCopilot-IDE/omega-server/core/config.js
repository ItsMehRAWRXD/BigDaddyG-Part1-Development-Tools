/**
 * Omega IDE Configuration Manager
 * Handles all configuration loading and management
 */

const fs = require('fs');
const path = require('path');

class Config {
    constructor() {
        this.config = new Map();
        this.loadConfiguration();
    }
    
    loadConfiguration() {
        // Load from environment variables first
        this.loadFromEnv();
        
        // Load from config files
        this.loadFromFile();
        
        // Set defaults
        this.setDefaults();
    }
    
    loadFromEnv() {
        // Database
        this.set('DB_PATH', process.env.DB_PATH);
        this.set('DB_TYPE', process.env.DB_TYPE || 'sqlite');
        
        // Server
        this.set('PORT', process.env.PORT);
        this.set('HOST', process.env.HOST);
        this.set('NODE_ENV', process.env.NODE_ENV);
        
        // CORS
        this.set('CORS_ORIGIN', process.env.CORS_ORIGIN);
        
        // AI API Keys
        this.set('OPENAI_API_KEY', process.env.OPENAI_API_KEY);
        this.set('ANTHROPIC_API_KEY', process.env.ANTHROPIC_API_KEY);
        this.set('GEMINI_API_KEY', process.env.GEMINI_API_KEY);
        
        // Security
        this.set('JWT_SECRET', process.env.JWT_SECRET);
        this.set('SESSION_SECRET', process.env.SESSION_SECRET);
        
        // Features
        this.set('ENABLE_COLLABORATION', process.env.ENABLE_COLLABORATION !== 'false');
        this.set('ENABLE_CUSTOM_MODELS', process.env.ENABLE_CUSTOM_MODELS !== 'false');
        this.set('ENABLE_ANALYTICS', process.env.ENABLE_ANALYTICS !== 'false');
        
        // Limits
        this.set('MAX_CONCURRENT_REQUESTS', process.env.MAX_CONCURRENT_REQUESTS);
        this.set('MAX_REQUEST_SIZE', process.env.MAX_REQUEST_SIZE);
        this.set('RATE_LIMIT_WINDOW', process.env.RATE_LIMIT_WINDOW);
        this.set('RATE_LIMIT_MAX', process.env.RATE_LIMIT_MAX);
    }
    
    loadFromFile() {
        const configPaths = [
            path.join(__dirname, '..', 'config.json'),
            path.join(__dirname, '..', 'config.local.json'),
            path.join(process.cwd(), 'config.json'),
            path.join(process.cwd(), 'config.local.json')
        ];
        
        for (const configPath of configPaths) {
            if (fs.existsSync(configPath)) {
                try {
                    const fileConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
                    for (const [key, value] of Object.entries(fileConfig)) {
                        this.set(key, value);
                    }
                    console.log(`Loaded configuration from: ${configPath}`);
                } catch (error) {
                    console.warn(`Failed to load config file ${configPath}:`, error.message);
                }
            }
        }
    }
    
    setDefaults() {
        // Server defaults
        this.setDefault('PORT', 3001);
        this.setDefault('HOST', 'localhost');
        this.setDefault('NODE_ENV', 'development');
        
        // Database defaults
        this.setDefault('DB_PATH', path.join(__dirname, '..', 'data', 'omega.db'));
        this.setDefault('DB_TYPE', 'sqlite');
        
        // CORS defaults
        this.setDefault('CORS_ORIGIN', '*');
        
        // Security defaults
        this.setDefault('JWT_SECRET', 'omega-ide-secret-key-change-in-production');
        this.setDefault('SESSION_SECRET', 'omega-session-secret-change-in-production');
        
        // Feature defaults
        this.setDefault('ENABLE_COLLABORATION', true);
        this.setDefault('ENABLE_CUSTOM_MODELS', true);
        this.setDefault('ENABLE_ANALYTICS', true);
        
        // Limit defaults
        this.setDefault('MAX_CONCURRENT_REQUESTS', 10);
        this.setDefault('MAX_REQUEST_SIZE', '50mb');
        this.setDefault('RATE_LIMIT_WINDOW', 15 * 60 * 1000); // 15 minutes
        this.setDefault('RATE_LIMIT_MAX', 100); // 100 requests per window
        
        // AI model defaults
        this.setDefault('DEFAULT_MODEL', 'gpt-4');
        this.setDefault('FALLBACK_MODEL', 'ollama');
        
        // Collaboration defaults
        this.setDefault('MAX_SESSION_PARTICIPANTS', 10);
        this.setDefault('SESSION_TIMEOUT', 30 * 60 * 1000); // 30 minutes
        
        // Usage tracking defaults
        this.setDefault('USAGE_RETENTION_DAYS', 90);
        this.setDefault('ANALYTICS_BATCH_SIZE', 100);
    }
    
    setDefault(key, value) {
        if (!this.config.has(key)) {
            this.set(key, value);
        }
    }
    
    set(key, value) {
        this.config.set(key, value);
    }
    
    get(key, defaultValue = null) {
        return this.config.has(key) ? this.config.get(key) : defaultValue;
    }
    
    has(key) {
        return this.config.has(key);
    }
    
    delete(key) {
        return this.config.delete(key);
    }
    
    getAll() {
        const result = {};
        for (const [key, value] of this.config) {
            result[key] = value;
        }
        return result;
    }
    
    // Convenience methods
    isProduction() {
        return this.get('NODE_ENV') === 'production';
    }
    
    isDevelopment() {
        return this.get('NODE_ENV') === 'development';
    }
    
    getDatabasePath() {
        return this.get('DB_PATH');
    }
    
    getServerPort() {
        return parseInt(this.get('PORT'), 10);
    }
    
    getServerHost() {
        return this.get('HOST');
    }
    
    getCORSOrigin() {
        return this.get('CORS_ORIGIN');
    }
    
    getAPIKey(provider) {
        const keyMap = {
            'openai': 'OPENAI_API_KEY',
            'anthropic': 'ANTHROPIC_API_KEY',
            'gemini': 'GEMINI_API_KEY'
        };
        return this.get(keyMap[provider.toLowerCase()]);
    }
    
    isFeatureEnabled(feature) {
        return this.get(feature, false) === true;
    }
    
    getRateLimit() {
        return {
            windowMs: this.get('RATE_LIMIT_WINDOW'),
            max: this.get('RATE_LIMIT_MAX')
        };
    }
    
    getMaxConcurrentRequests() {
        return parseInt(this.get('MAX_CONCURRENT_REQUESTS'), 10);
    }
    
    getMaxRequestSize() {
        return this.get('MAX_REQUEST_SIZE');
    }
    
    // Validation
    validate() {
        const errors = [];
        
        // Check required settings
        if (!this.get('JWT_SECRET') || this.get('JWT_SECRET').length < 32) {
            errors.push('JWT_SECRET must be at least 32 characters long');
        }
        
        if (!this.get('SESSION_SECRET') || this.get('SESSION_SECRET').length < 32) {
            errors.push('SESSION_SECRET must be at least 32 characters long');
        }
        
        // Check port
        const port = this.getServerPort();
        if (isNaN(port) || port < 1 || port > 65535) {
            errors.push('PORT must be a valid port number (1-65535)');
        }
        
        // Check database path
        const dbPath = this.getDatabasePath();
        if (!dbPath) {
            errors.push('DB_PATH must be specified');
        }
        
        return {
            valid: errors.length === 0,
            errors
        };
    }
    
    // Export configuration (without secrets)
    export() {
        const exported = this.getAll();
        
        // Remove sensitive data
        delete exported.JWT_SECRET;
        delete exported.SESSION_SECRET;
        delete exported.OPENAI_API_KEY;
        delete exported.ANTHROPIC_API_KEY;
        delete exported.GEMINI_API_KEY;
        
        return exported;
    }
}

// Create singleton instance
const config = new Config();

// Validate configuration
const validation = config.validate();
if (!validation.valid) {
    console.error('Configuration validation failed:');
    validation.errors.forEach(error => console.error(`  - ${error}`));
    process.exit(1);
}

module.exports = config;
