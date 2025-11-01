# RawrZ Model Server - Amazon IAM Integration Guide

## Overview

Your custom RawrZ AI model now includes comprehensive Amazon IAM awareness capabilities, enabling security-focused code generation, analysis, and recommendations. The integration provides real-time IAM policy analysis, security validation, and compliance checking.

## Features

### Core IAM Capabilities
- **Role Analysis**: Deep analysis of IAM roles, policies, and permissions
- **Security Validation**: Detection of overly permissive policies and security risks
- **Cross-Account Access**: Identification of cross-account access patterns
- **Permission Auditing**: Comprehensive permission analysis and recommendations
- **Compliance Checking**: Support for SOC2, PCI-DSS, HIPAA, GDPR, and ISO27001

### Supported AWS Services
- IAM (Identity and Access Management)
- Lambda, S3, EC2, RDS, DynamoDB
- CloudFormation, CloudWatch, SNS, SQS
- API Gateway, Cognito, Secrets Manager, KMS, STS

## Installation and Setup

### 1. Prerequisites
- Node.js 14.0.0 or higher
- AWS CLI (optional, for full functionality)
- Valid AWS credentials (optional, for IAM features)

### 2. Quick Setup
```powershell
# Run the setup script
.\setup-iam-integration.ps1

# Or install dependencies manually
cd servers
npm install
node iam-config.js init
```

### 3. AWS Credentials Configuration
```bash
# Configure AWS credentials
aws configure

# Or set environment variables
export AWS_ACCESS_KEY_ID=your_access_key
export AWS_SECRET_ACCESS_KEY=your_secret_key
export AWS_DEFAULT_REGION=us-east-1
```

## Usage

### Starting the Server
```bash
# Start the model server
node servers/rawrz-model-server.js

# Server will be available at http://localhost:11438
```

### API Endpoints

#### Health Check
```bash
GET http://localhost:11438/health
```

#### IAM Status
```bash
GET http://localhost:11438/iam/status
```

#### IAM Role Analysis
```bash
GET http://localhost:11438/iam/analyze/{role-name}
```

#### Code Generation with IAM Context
```bash
POST http://localhost:11438/generate
Content-Type: application/json

{
  "prompt": "Create a secure Lambda function with proper IAM permissions",
  "model": "your-custom-model",
  "task": "generate",
  "language": "python"
}
```

### IAM Configuration Commands

```bash
# Initialize IAM configuration
node servers/iam-config.js init

# Validate current permissions
node servers/iam-config.js validate

# Create minimal IAM policy
node servers/iam-config.js create-policy

# Test IAM analysis
node servers/iam-config.js test MyTestRole
```

## Model Configuration

Your model configuration now includes IAM awareness:

```json
{
  "name": "your-custom-model",
  "features": [
    "iam_awareness",
    "aws_integration",
    "security_analysis",
    "permission_validation"
  ],
  "capabilities": {
    "iam_awareness": true,
    "aws_integration": true,
    "security_analysis": true,
    "permission_validation": true,
    "role_based_access": true,
    "policy_analysis": true
  },
  "aws_integration": {
    "iam_awareness": true,
    "supported_services": ["IAM", "Lambda", "S3", "EC2", "..."],
    "iam_features": [
      "role_analysis",
      "policy_validation",
      "permission_audit",
      "security_best_practices",
      "least_privilege_validation"
    ]
  }
}
```

## Security Features

### Automatic Security Analysis
The model automatically analyzes:
- Overly permissive policies
- Cross-account access patterns
- External principal access
- Wildcard permissions
- Session duration settings

### Security Recommendations
- Least privilege principle enforcement
- Resource-specific permissions
- Time-limited access
- Multi-factor authentication requirements
- Encryption requirements

### Compliance Frameworks
- SOC2 Type II
- PCI-DSS
- HIPAA
- GDPR
- ISO27001

## Example Use Cases

### 1. Secure Lambda Function Generation
```python
# The model will generate code with proper IAM considerations
def generate_secure_lambda():
    # IAM-aware code generation
    # Includes proper role assumptions
    # Validates permissions
    # Follows security best practices
```

### 2. IAM Policy Analysis
```bash
# Analyze an existing IAM role
curl http://localhost:11438/iam/analyze/MyLambdaRole

# Response includes:
# - Role details and permissions
# - Security analysis
# - Recommendations
# - Compliance status
```

### 3. Security-Focused Code Review
```python
# The model can analyze code for IAM security issues
def review_iam_security(code):
    # Identifies hardcoded credentials
    # Validates permission usage
    # Checks for security vulnerabilities
    # Provides remediation suggestions
```

## Configuration Options

### Security Settings
```json
{
  "security_settings": {
    "cache_duration": 300000,
    "max_analysis_depth": 10,
    "enable_cross_account_analysis": false,
    "enable_external_principal_analysis": true
  }
}
```

### IAM Permissions
The model requires these minimal IAM permissions:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "iam:GetRole",
        "iam:ListRoles",
        "iam:ListAttachedRolePolicies",
        "iam:ListRolePolicies",
        "iam:GetRolePolicy",
        "iam:GetPolicy",
        "iam:GetPolicyVersion",
        "iam:ListPolicies",
        "iam:GetUser",
        "sts:GetCallerIdentity"
      ],
      "Resource": "*"
    }
  ]
}
```

## Troubleshooting

### Common Issues

1. **AWS Credentials Not Found**
   ```
   [WARN] AWS credentials not available: ...
   [INFO] Running without IAM awareness - local mode only
   ```
   Solution: Configure AWS credentials using `aws configure` or environment variables.

2. **Insufficient IAM Permissions**
   ```
   [WARN] Insufficient permissions to read IAM roles
   ```
   Solution: Attach the minimal IAM policy to your user/role.

3. **Server Won't Start**
   ```
   [ERROR] Failed to install dependencies
   ```
   Solution: Run `npm install` in the servers directory.

### Debug Mode
```bash
# Enable debug logging
DEBUG=rawrz:* node servers/rawrz-model-server.js
```

## Performance Considerations

- IAM analysis results are cached for 5 minutes
- Cross-account analysis is disabled by default for performance
- Large policy analysis may take several seconds
- Consider rate limiting for production use

## Security Best Practices

1. **Least Privilege**: Use minimal required IAM permissions
2. **Regular Audits**: Run periodic IAM analysis
3. **Policy Validation**: Validate policies before deployment
4. **Access Monitoring**: Monitor IAM access patterns
5. **Credential Rotation**: Regularly rotate AWS credentials

## Support and Maintenance

- Monitor server logs for IAM-related errors
- Update AWS SDK regularly for security patches
- Review IAM policies periodically
- Test IAM functionality after AWS service updates

## Integration with IDE

The IAM-aware model integrates seamlessly with your development environment:

- Real-time security analysis during code generation
- Automatic permission validation
- Security recommendations in code comments
- Compliance checking for generated code

Your RawrZ model is now equipped with enterprise-grade IAM awareness, providing security-focused AI assistance for AWS development.
