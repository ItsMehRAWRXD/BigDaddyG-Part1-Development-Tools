const { BedrockRuntimeClient, InvokeModelCommand } = require("@aws-sdk/client-bedrock-runtime");

async function quickBedrock(message) {
    const client = new BedrockRuntimeClient({ region: 'us-east-1' });
    const command = new InvokeModelCommand({
        modelId: 'anthropic.claude-3-sonnet-20240229-v1:0',
        body: JSON.stringify({
            anthropic_version: "bedrock-2023-05-31",
            max_tokens: 1024,
            messages: [{ role: "user", content: message }]
        })
    });
    const response = await client.send(command);
    return JSON.parse(new TextDecoder().decode(response.body)).content[0].text;
}

module.exports = { quickBedrock };