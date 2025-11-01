const { IAMClient, CreatePolicyCommand, AttachUserPolicyCommand, ListAttachedUserPoliciesCommand } = require('@aws-sdk/client-iam');

async function fixBedrockPermissions() {
    const client = new IAMClient({ region: 'us-east-1' });
    const userName = 'amazon-q-user';
    const policyName = 'BedrockInvokeModelPolicy';
    
    const policyDocument = {
        Version: '2012-10-17',
        Statement: [{
            Effect: 'Allow',
            Action: 'bedrock:InvokeModel',
            Resource: 'arn:aws:bedrock:us-east-1::foundation-model/anthropic.claude-3-haiku-20240307-v1:0'
        }]
    };

    try {
        // Create policy
        const createPolicyCommand = new CreatePolicyCommand({
            PolicyName: policyName,
            PolicyDocument: JSON.stringify(policyDocument),
            Description: 'Allow invoking Claude models in Bedrock'
        });
        
        const policy = await client.send(createPolicyCommand);
        console.log('Policy created:', policy.Policy.Arn);

        // Attach to user
        const attachCommand = new AttachUserPolicyCommand({
            UserName: userName,
            PolicyArn: policy.Policy.Arn
        });
        
        await client.send(attachCommand);
        console.log('Policy attached to user:', userName);
        
    } catch (error) {
        if (error.name === 'EntityAlreadyExistsException') {
            // Policy exists, try to attach it
            const policyArn = `arn:aws:iam::405780148905:policy/${policyName}`;
            const attachCommand = new AttachUserPolicyCommand({
                UserName: userName,
                PolicyArn: policyArn
            });
            
            await client.send(attachCommand);
            console.log('Existing policy attached to user:', userName);
        } else {
            console.error('Error:', error.message);
        }
    }
}

fixBedrockPermissions();