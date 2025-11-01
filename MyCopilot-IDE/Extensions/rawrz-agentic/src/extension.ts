import * as vscode from 'vscode';
import { AgentOrchestrator } from './agentOrchestrator';

let agentOrchestrator: AgentOrchestrator;

export async function activate(context: vscode.ExtensionContext) {
    console.log('RawrZ Agentic AI extension is now active');

    // Initialize the Agent Orchestrator
    agentOrchestrator = new AgentOrchestrator();

    // Register commands
    const generateCommand = vscode.commands.registerCommand('rawrz.generate', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showErrorMessage('No active editor');
            return;
        }

        const selection = editor.selection;
        const code = editor.document.getText(selection);
        const languageId = editor.document.languageId;

        if (!code) {
            vscode.window.showErrorMessage('No code selected');
            return;
        }

        try {
            vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: 'RawrZ Generating Code...',
                cancellable: false
            }, async (progress) => {
                progress.report({ increment: 0 });

                const result = await agentOrchestrator.generateCode(code, languageId, '', 'generate');

                progress.report({ increment: 100 });

                // Insert the generated code
                editor.edit((editBuilder) => {
                    editBuilder.replace(selection, result);
                });
            });
        } catch (error) {
            vscode.window.showErrorMessage(`Generation failed: ${error}`);
        }
    });

    const explainCommand = vscode.commands.registerCommand('rawrz.explain', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showErrorMessage('No active editor');
            return;
        }

        const selection = editor.selection;
        const code = editor.document.getText(selection);
        const languageId = editor.document.languageId;

        if (!code) {
            vscode.window.showErrorMessage('No code selected');
            return;
        }

        try {
            const explanation = await agentOrchestrator.explainCode(code, languageId);

            // Show explanation in a new document
            const doc = await vscode.workspace.openTextDocument({
                content: explanation,
                language: 'markdown'
            });
            await vscode.window.showTextDocument(doc);
        } catch (error) {
            vscode.window.showErrorMessage(`Explanation failed: ${error}`);
        }
    });

    const refactorCommand = vscode.commands.registerCommand('rawrz.refactor', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showErrorMessage('No active editor');
            return;
        }

        const selection = editor.selection;
        const code = editor.document.getText(selection);
        const languageId = editor.document.languageId;

        if (!code) {
            vscode.window.showErrorMessage('No code selected');
            return;
        }

        try {
            vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: 'RawrZ Refactoring Code...',
                cancellable: false
            }, async (progress) => {
                progress.report({ increment: 0 });

                const result = await agentOrchestrator.refactorCode(code, languageId, '');

                progress.report({ increment: 100 });

                // Replace the selected code
                editor.edit((editBuilder) => {
                    editBuilder.replace(selection, result);
                });
            });
        } catch (error) {
            vscode.window.showErrorMessage(`Refactoring failed: ${error}`);
        }
    });

    const authenticateCommand = vscode.commands.registerCommand('rawrz.authenticate', async () => {
        try {
            await agentOrchestrator.authenticate();
        } catch (error) {
            vscode.window.showErrorMessage(`Authentication failed: ${error}`);
        }
    });

    const setServiceTokenCommand = vscode.commands.registerCommand('rawrz.setServiceToken', async () => {
        const services = await agentOrchestrator.getAvailableAIServices();
        const serviceNames = services.map(s => s.name);

        const selectedService = await vscode.window.showQuickPick(serviceNames, {
            placeHolder: 'Select AI service to configure'
        });

        if (selectedService) {
            const service = services.find(s => s.name === selectedService);
            if (service && service.type === 'api') {
                const token = await vscode.window.showInputBox({
                    prompt: `Enter API key for ${selectedService}`,
                    password: true
                });

                if (token) {
                    try {
                        await agentOrchestrator.setServiceToken(service.id, token);
                    } catch (error) {
                        vscode.window.showErrorMessage(`Failed to set token: ${error}`);
                    }
                }
            }
        }
    });

    const listAIServicesCommand = vscode.commands.registerCommand('rawrz.listAIServices', async () => {
        try {
            const services = await agentOrchestrator.getAvailableAIServices();

            const serviceList = services.map(s =>
                `${s.name} (${s.type}) - ${s.authMethod}`
            ).join('\n');

            const doc = await vscode.workspace.openTextDocument({
                content: `# Available AI Services\n\n${serviceList}`,
                language: 'markdown'
            });
            await vscode.window.showTextDocument(doc);
        } catch (error) {
            vscode.window.showErrorMessage(`Failed to list services: ${error}`);
        }
    });

    // Add commands to subscriptions
    context.subscriptions.push(
        generateCommand,
        explainCommand,
        refactorCommand,
        authenticateCommand,
        setServiceTokenCommand,
        listAIServicesCommand
    );
}

export function deactivate() {
    if (agentOrchestrator && agentOrchestrator['puppeteerSystem']) {
        // Cleanup puppeteering system
        agentOrchestrator['puppeteerSystem'].stop();
    }
}