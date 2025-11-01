/**
 * Omega IDE Database Manager
 * Handles all database operations with SQLite
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const Config = require('./config');
const Logger = require('./logger');

class DatabaseManager {
    constructor() {
        this.db = null;
        this.initialized = false;
        this.dbPath = Config.getDatabasePath();
    }
    
    async initialize() {
        try {
            Logger.info('Initializing database...');
            
            // Ensure data directory exists
            const dataDir = path.dirname(this.dbPath);
            if (!fs.existsSync(dataDir)) {
                fs.mkdirSync(dataDir, { recursive: true });
                Logger.info(`Created data directory: ${dataDir}`);
            }
            
            // Connect to database
            this.db = new Database(this.dbPath);
            
            // Enable WAL mode for better concurrency
            this.db.pragma('journal_mode = WAL');
            
            // Set timeout for locks
            this.db.pragma('busy_timeout = 30000');
            
            // Create tables
            await this.createTables();
            
            // Create indexes
            await this.createIndexes();
            
            // Insert initial data
            await this.insertInitialData();
            
            this.initialized = true;
            Logger.info('Database initialized successfully');
            
        } catch (error) {
            Logger.error('Failed to initialize database:', error);
            throw error;
        }
    }
    
    async createTables() {
        Logger.info('Creating database tables...');
        
        // Users table
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                api_keys TEXT, -- JSON object of API keys
                preferences TEXT, -- JSON object of user preferences
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                last_active DATETIME DEFAULT CURRENT_TIMESTAMP,
                is_active BOOLEAN DEFAULT 1
            )
        `);
        
        // Sessions table
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS sessions (
                id TEXT PRIMARY KEY,
                user_id INTEGER,
                name TEXT NOT NULL,
                description TEXT,
                files TEXT, -- JSON array of file paths and content
                participants TEXT, -- JSON array of participant info
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                last_activity DATETIME DEFAULT CURRENT_TIMESTAMP,
                is_active BOOLEAN DEFAULT 1,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        `);
        
        // AI models table
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS ai_models (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT UNIQUE NOT NULL,
                provider TEXT NOT NULL,
                model_id TEXT NOT NULL,
                config TEXT, -- JSON configuration
                capabilities TEXT, -- JSON array of capabilities
                is_available BOOLEAN DEFAULT 1,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // Custom models table
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS custom_models (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                name TEXT NOT NULL,
                model_path TEXT NOT NULL,
                training_data TEXT, -- JSON array of training samples
                config TEXT, -- JSON configuration
                performance TEXT, -- JSON performance metrics
                status TEXT DEFAULT 'training', -- training, completed, failed
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        `);
        
        // AI agents table
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS ai_agents (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                name TEXT NOT NULL,
                type TEXT NOT NULL, -- code-generator, bug-hunter, etc.
                config TEXT, -- JSON configuration
                capabilities TEXT, -- JSON array of capabilities
                is_active BOOLEAN DEFAULT 1,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        `);
        
        // Usage tracking table
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS usage_tracking (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                session_id TEXT,
                model_name TEXT NOT NULL,
                request_type TEXT NOT NULL, -- generate, analyze, etc.
                input_tokens INTEGER DEFAULT 0,
                output_tokens INTEGER DEFAULT 0,
                total_tokens INTEGER DEFAULT 0,
                duration_ms INTEGER DEFAULT 0,
                cost REAL DEFAULT 0,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id),
                FOREIGN KEY (session_id) REFERENCES sessions (id)
            )
        `);
        
        // Code analysis table
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS code_analysis (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                session_id TEXT,
                file_path TEXT NOT NULL,
                language TEXT NOT NULL,
                analysis_type TEXT NOT NULL, -- bug-check, refactor, security, etc.
                issues TEXT, -- JSON array of issues found
                suggestions TEXT, -- JSON array of suggestions
                metrics TEXT, -- JSON object of code metrics
                result TEXT, -- JSON object of analysis result
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id),
                FOREIGN KEY (session_id) REFERENCES sessions (id)
            )
        `);
        
        // Collaboration events table
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS collaboration_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL,
                user_id INTEGER,
                event_type TEXT NOT NULL, -- file-change, cursor-update, chat-message, etc.
                event_data TEXT, -- JSON object of event data
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (session_id) REFERENCES sessions (id),
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        `);
        
        // System logs table
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS system_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                level TEXT NOT NULL, -- info, warn, error, debug
                component TEXT NOT NULL, -- api, ai, db, websocket, etc.
                message TEXT NOT NULL,
                data TEXT, -- JSON object of additional data
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // API keys table (encrypted storage)
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS api_keys (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                provider TEXT NOT NULL, -- openai, anthropic, gemini, etc.
                key_hash TEXT NOT NULL, -- encrypted API key
                is_active BOOLEAN DEFAULT 1,
                last_used DATETIME,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        `);
        
        Logger.info('Database tables created successfully');
    }
    
    async createIndexes() {
        Logger.info('Creating database indexes...');
        
        // Usage tracking indexes
        this.db.exec(`
            CREATE INDEX IF NOT EXISTS idx_usage_user_timestamp 
            ON usage_tracking (user_id, timestamp)
        `);
        
        this.db.exec(`
            CREATE INDEX IF NOT EXISTS idx_usage_model_timestamp 
            ON usage_tracking (model_name, timestamp)
        `);
        
        // Sessions indexes
        this.db.exec(`
            CREATE INDEX IF NOT EXISTS idx_sessions_user_active 
            ON sessions (user_id, is_active)
        `);
        
        // Code analysis indexes
        this.db.exec(`
            CREATE INDEX IF NOT EXISTS idx_code_analysis_user_file 
            ON code_analysis (user_id, file_path)
        `);
        
        // Collaboration events indexes
        this.db.exec(`
            CREATE INDEX IF NOT EXISTS idx_collab_events_session 
            ON collaboration_events (session_id, timestamp)
        `);
        
        // System logs indexes
        this.db.exec(`
            CREATE INDEX IF NOT EXISTS idx_system_logs_component_level 
            ON system_logs (component, level, timestamp)
        `);
        
        Logger.info('Database indexes created successfully');
    }
    
    async insertInitialData() {
        Logger.info('Inserting initial data...');
        
        // Insert default AI models
        const defaultModels = [
            {
                name: 'GPT-4',
                provider: 'openai',
                model_id: 'gpt-4o',
                config: JSON.stringify({
                    maxTokens: 4096,
                    temperature: 0.7,
                    contextWindow: 128000
                }),
                capabilities: JSON.stringify(['text-generation', 'code-generation', 'analysis', 'chat'])
            },
            {
                name: 'Claude-3',
                provider: 'anthropic',
                model_id: 'claude-3-sonnet-20240229',
                config: JSON.stringify({
                    maxTokens: 4096,
                    temperature: 0.7,
                    contextWindow: 200000
                }),
                capabilities: JSON.stringify(['text-generation', 'code-generation', 'analysis', 'chat'])
            },
            {
                name: 'Gemini Pro',
                provider: 'google',
                model_id: 'gemini-pro',
                config: JSON.stringify({
                    maxTokens: 4096,
                    temperature: 0.7,
                    contextWindow: 1000000
                }),
                capabilities: JSON.stringify(['text-generation', 'code-generation', 'analysis', 'chat'])
            },
            {
                name: 'Ollama',
                provider: 'ollama',
                model_id: 'llama2',
                config: JSON.stringify({
                    maxTokens: 4096,
                    temperature: 0.7,
                    contextWindow: 100000,
                    baseUrl: 'http://localhost:11434'
                }),
                capabilities: JSON.stringify(['text-generation', 'code-generation', 'analysis', 'chat'])
            }
        ];
        
        for (const model of defaultModels) {
            try {
                this.db.prepare(`
                    INSERT OR IGNORE INTO ai_models (name, provider, model_id, config, capabilities)
                    VALUES (?, ?, ?, ?, ?)
                `).run(model.name, model.provider, model.model_id, model.config, model.capabilities);
            } catch (error) {
                Logger.warn(`Failed to insert model ${model.name}:`, error.message);
            }
        }
        
        // Insert default AI agents
        const defaultAgents = [
            {
                name: 'Code Generator',
                type: 'code-generator',
                config: JSON.stringify({
                    model: 'gpt-4',
                    temperature: 0.3,
                    maxTokens: 2048
                }),
                capabilities: JSON.stringify(['code-generation', 'documentation'])
            },
            {
                name: 'Bug Hunter',
                type: 'bug-hunter',
                config: JSON.stringify({
                    model: 'claude-3',
                    temperature: 0.1,
                    maxTokens: 1024
                }),
                capabilities: JSON.stringify(['bug-fixing', 'testing', 'security-analysis'])
            },
            {
                name: 'Refactorer',
                type: 'refactorer',
                config: JSON.stringify({
                    model: 'gpt-4',
                    temperature: 0.2,
                    maxTokens: 2048
                }),
                capabilities: JSON.stringify(['refactoring', 'optimization', 'code-review'])
            },
            {
                name: 'Documenter',
                type: 'documenter',
                config: JSON.stringify({
                    model: 'gemini-pro',
                    temperature: 0.4,
                    maxTokens: 3072
                }),
                capabilities: JSON.stringify(['documentation', 'code-explanation', 'tutorials'])
            },
            {
                name: 'Tester',
                type: 'tester',
                config: JSON.stringify({
                    model: 'claude-3',
                    temperature: 0.2,
                    maxTokens: 1536
                }),
                capabilities: JSON.stringify(['test-generation', 'edge-case-analysis', 'coverage-analysis'])
            },
            {
                name: 'Security Analyst',
                type: 'security',
                config: JSON.stringify({
                    model: 'gpt-4',
                    temperature: 0.1,
                    maxTokens: 1024
                }),
                capabilities: JSON.stringify(['security-analysis', 'vulnerability-detection', 'best-practices'])
            }
        ];
        
        for (const agent of defaultAgents) {
            try {
                this.db.prepare(`
                    INSERT OR IGNORE INTO ai_agents (name, type, config, capabilities)
                    VALUES (?, ?, ?, ?)
                `).run(agent.name, agent.type, agent.config, agent.capabilities);
            } catch (error) {
                Logger.warn(`Failed to insert agent ${agent.name}:`, error.message);
            }
        }
        
        Logger.info('Initial data inserted successfully');
    }
    
    // Database operations
    getDb() {
        if (!this.initialized) {
            throw new Error('Database not initialized');
        }
        return this.db;
    }
    
    // Generic query methods
    query(sql, params = []) {
        try {
            const start = Date.now();
            const result = this.db.prepare(sql).all(params);
            const duration = Date.now() - start;
            Logger.database('SELECT', 'multiple', duration);
            return result;
        } catch (error) {
            Logger.error('Database query failed:', { sql, params, error: error.message });
            throw error;
        }
    }
    
    queryOne(sql, params = []) {
        try {
            const start = Date.now();
            const result = this.db.prepare(sql).get(params);
            const duration = Date.now() - start;
            Logger.database('SELECT', 'single', duration);
            return result;
        } catch (error) {
            Logger.error('Database queryOne failed:', { sql, params, error: error.message });
            throw error;
        }
    }
    
    execute(sql, params = []) {
        try {
            const start = Date.now();
            const result = this.db.prepare(sql).run(params);
            const duration = Date.now() - start;
            Logger.database('EXECUTE', 'single', duration);
            return result;
        } catch (error) {
            Logger.error('Database execute failed:', { sql, params, error: error.message });
            throw error;
        }
    }
    
    // Transaction support
    transaction(callback) {
        const transaction = this.db.transaction(callback);
        return transaction;
    }
    
    // Backup database
    async backup(backupPath) {
        try {
            Logger.info(`Creating database backup: ${backupPath}`);
            
            // Ensure backup directory exists
            const backupDir = path.dirname(backupPath);
            if (!fs.existsSync(backupDir)) {
                fs.mkdirSync(backupDir, { recursive: true });
            }
            
            // Create backup
            this.db.backup(backupPath);
            
            Logger.info('Database backup created successfully');
            return backupPath;
        } catch (error) {
            Logger.error('Database backup failed:', error);
            throw error;
        }
    }
    
    // Database statistics
    getStats() {
        try {
            const stats = {
                size: fs.statSync(this.dbPath).size,
                tables: {},
                indexes: {},
                uptime: process.uptime()
            };
            
            // Get table statistics
            const tables = this.query("SELECT name FROM sqlite_master WHERE type='table'");
            for (const table of tables) {
                const count = this.queryOne(`SELECT COUNT(*) as count FROM ${table.name}`);
                stats.tables[table.name] = count.count;
            }
            
            // Get index statistics
            const indexes = this.query("SELECT name FROM sqlite_master WHERE type='index'");
            stats.indexes.count = indexes.length;
            
            return stats;
        } catch (error) {
            Logger.error('Failed to get database stats:', error);
            return null;
        }
    }
    
    // Health check
    healthCheck() {
        try {
            const result = this.queryOne('SELECT 1 as health');
            return {
                healthy: true,
                connected: true,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            Logger.error('Database health check failed:', error);
            return {
                healthy: false,
                connected: false,
                error: error.message,
                timestamp: new Date().toISOString()
            };
        }
    }
    
    // Close database connection
    async close() {
        if (this.db) {
            try {
                this.db.close();
                Logger.info('Database connection closed');
            } catch (error) {
                Logger.error('Error closing database:', error);
            }
        }
    }
}

module.exports = DatabaseManager;
