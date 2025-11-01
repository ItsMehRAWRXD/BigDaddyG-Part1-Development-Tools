# Fix AWS Bedrock Permissions

## Problem
User `amazon-q-user` lacks permission to invoke Bedrock models.

## Solution Steps

### 1. AWS Console Method (Recommended)
1. Go to AWS IAM Console
2. Find user `amazon-q-user`
3. Click "Add permissions" → "Attach policies directly"
4. Create new policy with this JSON:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "bedrock:InvokeModel",
      "Resource": "arn:aws:bedrock:us-east-1::foundation-model/anthropic.claude-3-haiku-20240307-v1:0"
    }
  ]
}
```

### 2. AWS CLI Method
```bash
# Create policy
aws iam create-policy --policy-name BedrockInvokeModelPolicy --policy-document file://bedrock-policy.json

# Attach to user
aws iam attach-user-policy --user-name amazon-q-user --policy-arn arn:aws:iam::405780148905:policy/BedrockInvokeModelPolicy
```

### 3. Test Connection
```bash
node test-bedrock.js
```

## Files Created
- `bedrock-policy.json` - IAM policy document
- `test-bedrock.js` - Test script (already exists)