# AWS Bedrock Permissions Fix

## Problem
The user `amazon-q-user` is not authorized to perform `bedrock:InvokeModel` action.

## Solution Steps

### Option 1: AWS Console (Recommended)

1. **Login to AWS Console**
   - Go to https://console.aws.amazon.com
   - Login with admin credentials

2. **Navigate to IAM**
   - Go to IAM service
   - Click "Users" in the left sidebar
   - Find and click on `amazon-q-user`

3. **Attach Policy**
   - Click "Add permissions" button
   - Select "Attach policies directly"
   - Search for "Bedrock" or create a new policy

4. **Create Custom Policy (if needed)**
   - Click "Create policy"
   - Go to JSON tab
   - Paste the contents of `bedrock-permissions-fix.json`
   - Name it "BedrockInvokeModelPolicy"
   - Create policy

5. **Attach to User**
   - Go back to `amazon-q-user`
   - Add permissions → Attach policies directly
   - Select "BedrockInvokeModelPolicy"
   - Add permissions

### Option 2: AWS CLI (if you have admin access)

```bash
# Create the policy
aws iam create-policy \
  --policy-name BedrockInvokeModelPolicy \
  --policy-document file://bedrock-permissions-fix.json

# Get the policy ARN (from the output above)
# Then attach to user
aws iam attach-user-policy \
  --user-name amazon-q-user \
  --policy-arn arn:aws:iam::405780148905:policy/BedrockInvokeModelPolicy
```

### Option 3: Use AWS Managed Policy

If available, you can attach the AWS managed policy:
- `AmazonBedrockFullAccess` (if you want full access)
- Or create a custom policy with minimal permissions

## Test the Fix

After applying permissions, test with:
```bash
node test-bedrock.js
```

## Required Permissions

The policy grants:
- `bedrock:InvokeModel` - to invoke foundation models
- `bedrock:InvokeModelWithResponseStream` - for streaming responses
- Resource: `*` - access to all Bedrock models

## Notes

- The user `amazon-q-user` currently lacks IAM permissions to create policies
- You need admin access to attach policies to users
- The policy is scoped to Bedrock operations only for security
