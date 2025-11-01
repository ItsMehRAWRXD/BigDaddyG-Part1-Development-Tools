#!/usr/bin/env node

/**
 * IAM Configuration Helper for RawrZ Model Server
 * Provides utilities for AWS IAM setup and validation
 */

const AWS = require('aws-sdk');
const fs = require('fs');
const path = require('path');

class IAMConfigHelper {
    constructor() {
        this.iam = new AWS.IAM();
        this.sts = new AWS.STS();
        this.configPath = path.join(__dirname, 'iam-config.json');
    }

    async initialize() {
        try {
            console.log('[INFO] Initializing IAM configuration...');
            
            // Check AWS credentials
            const identity = await this.sts.getCallerIdentity().promise();
            console.log(`[SUCCESS] AWS credentials validated for account: ${identity.Account}`);
            console.log(`[INFO] User/Role: ${identity.Arn}`);
            
            // Load or create configuration
            const config = await this.loadOrCreateConfig(identity);
            
            // Validate IAM permissions
            await this.validateIAMPermissions();
            
            console.log('[SUCCESS] IAM configuration initialized successfully');
            return config;
            
        } catch (error) {
            console.error('[ERROR] Failed to initialize IAM configuration:', error.message);
            throw error;
        }
    }

    async loadOrCreateConfig(identity) {
        let config;
        
        if (fs.existsSync(this.configPath)) {
            config = JSON.parse(fs.readFileSync(this.configPath, 'utf8'));
            console.log('[INFO] Loaded existing IAM configuration');
        } else {
            config = {
                account_id: identity.Account,
                user_arn: identity.Arn,
                user_id: identity.UserId,
                created_at: new Date().toISOString(),
                iam_permissions: {
                    read_roles: false,
                    read_policies: false,
                    analyze_permissions: false
                },
                security_settings: {
                    cache_duration: 300000, // 5 minutes
                    max_analysis_depth: 10,
                    enable_cross_account_analysis: false,
                    enable_external_principal_analysis: true
                }
            };
            
            fs.writeFileSync(this.configPath, JSON.stringify(config, null, 2));
            console.log('[INFO] Created new IAM configuration');
        }
        
        return config;
    }

    async validateIAMPermissions() {
        console.log('[INFO] Validating IAM permissions...');
        
        const permissions = {
            read_roles: false,
            read_policies: false,
            analyze_permissions: false
        };

        try {
            // Test role reading permissions
            await this.iam.listRoles({ MaxItems: 1 }).promise();
            permissions.read_roles = true;
            console.log('[SUCCESS] Role reading permissions validated');
        } catch (error) {
            console.warn('[WARN] Insufficient permissions to read IAM roles:', error.message);
        }

        try {
            // Test policy reading permissions
            await this.iam.listPolicies({ MaxItems: 1 }).promise();
            permissions.read_policies = true;
            console.log('[SUCCESS] Policy reading permissions validated');
        } catch (error) {
            console.warn('[WARN] Insufficient permissions to read IAM policies:', error.message);
        }

        try {
            // Test user/role analysis permissions
            await this.iam.getUser().promise();
            permissions.analyze_permissions = true;
            console.log('[SUCCESS] Permission analysis capabilities validated');
        } catch (error) {
            console.warn('[WARN] Insufficient permissions for detailed analysis:', error.message);
        }

        // Update configuration
        const config = JSON.parse(fs.readFileSync(this.configPath, 'utf8'));
        config.iam_permissions = permissions;
        config.last_validated = new Date().toISOString();
        fs.writeFileSync(this.configPath, JSON.stringify(config, null, 2));

        return permissions;
    }

    async createMinimalIAMPolicy() {
        const policy = {
            Version: '2012-10-17',
            Statement: [
                {
                    Effect: 'Allow',
                    Action: [
                        'iam:GetRole',
                        'iam:ListRoles',
                        'iam:ListAttachedRolePolicies',
                        'iam:ListRolePolicies',
                        'iam:GetRolePolicy',
                        'iam:GetPolicy',
                        'iam:GetPolicyVersion',
                        'iam:ListPolicies',
                        'iam:GetUser',
                        'sts:GetCallerIdentity'
                    ],
                    Resource: '*'
                }
            ]
        };

        const policyPath = path.join(__dirname, 'rawrz-iam-policy.json');
        fs.writeFileSync(policyPath, JSON.stringify(policy, null, 2));
        
        console.log(`[INFO] Minimal IAM policy created: ${policyPath}`);
        console.log('[INFO] Attach this policy to your IAM user/role for full functionality');
        
        return policyPath;
    }

    async testIAMAnalysis(roleName = 'test-role') {
        try {
            console.log(`[INFO] Testing IAM analysis with role: ${roleName}`);
            
            // This will fail if the role doesn't exist, but that's expected for testing
            await this.iam.getRole({ RoleName: roleName }).promise();
            console.log('[SUCCESS] IAM analysis test passed');
            return true;
        } catch (error) {
            if (error.code === 'NoSuchEntity') {
                console.log('[INFO] Test role does not exist (expected for testing)');
                return true;
            } else {
                console.error('[ERROR] IAM analysis test failed:', error.message);
                return false;
            }
        }
    }

    getConfig() {
        if (fs.existsSync(this.configPath)) {
            return JSON.parse(fs.readFileSync(this.configPath, 'utf8'));
        }
        return null;
    }

    updateSecuritySettings(settings) {
        const config = this.getConfig();
        if (config) {
            config.security_settings = { ...config.security_settings, ...settings };
            config.last_updated = new Date().toISOString();
            fs.writeFileSync(this.configPath, JSON.stringify(config, null, 2));
            console.log('[SUCCESS] Security settings updated');
        }
    }
}

// CLI interface
if (require.main === module) {
    const helper = new IAMConfigHelper();
    
    const command = process.argv[2];
    
    switch (command) {
        case 'init':
            helper.initialize()
                .then(() => process.exit(0))
                .catch(() => process.exit(1));
            break;
            
        case 'validate':
            helper.validateIAMPermissions()
                .then(() => process.exit(0))
                .catch(() => process.exit(1));
            break;
            
        case 'create-policy':
            helper.createMinimalIAMPolicy()
                .then(() => process.exit(0))
                .catch(() => process.exit(1));
            break;
            
        case 'test':
            const roleName = process.argv[3];
            helper.testIAMAnalysis(roleName)
                .then(() => process.exit(0))
                .catch(() => process.exit(1));
            break;
            
        default:
            console.log('Usage: node iam-config.js [init|validate|create-policy|test] [role-name]');
            console.log('');
            console.log('Commands:');
            console.log('  init          - Initialize IAM configuration');
            console.log('  validate      - Validate current IAM permissions');
            console.log('  create-policy - Create minimal IAM policy file');
            console.log('  test [role]   - Test IAM analysis functionality');
            process.exit(1);
    }
}

module.exports = IAMConfigHelper;
