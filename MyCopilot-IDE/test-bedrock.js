const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');

async function testBedrock() {
    try {
        const client = new BedrockRuntimeClient({ region: 'us-east-1' });
        
        const command = new InvokeModelCommand({
            modelId: 'anthropic.claude-3-haiku-20240307-v1:0',
            contentType: 'application/json',
            accept: 'application/json',
            body: JSON.stringify({
                anthropic_version: "bedrock-2023-05-31",
                max_tokens: 100,
                messages: [{ role: "user", content: "Hello, test connection" }]
            })
        });

        const response = await client.send(command);
        const result = JSON.parse(new TextDecoder().decode(response.body));
        console.log('SUCCESS:', result.content[0].text);
    } catch (error) {
        console.log('ERROR:', error.message);
        console.log('Code:', error.name);
    }
}

testBedrock();