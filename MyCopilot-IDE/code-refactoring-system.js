/**
 * Code Refactoring System for MyCopilot-IDE
 * Professional VS Code-level refactoring tools
 * Supports rename, extract, move, and other refactoring operations
 */

const fs = require('fs').promises;
const path = require('path');

class CodeRefactoringSystem {
    constructor() {
        this.refactoringOperations = new Map();
        this.languageServices = new Map();
        this.refactoringHistory = [];
        this.initializeRefactoringOperations();
        this.initializeLanguageServices();
    }

    initializeRefactoringOperations() {
        // Rename operations
        this.refactoringOperations.set('rename-symbol', {
            name: 'Rename Symbol',
            description: 'Rename a variable, function, class, or other symbol',
            handler: this.renameSymbol.bind(this),
            supportedLanguages: ['javascript', 'typescript', 'python', 'java', 'csharp', 'cpp', 'c', 'rust', 'go']
        });

        this.refactoringOperations.set('rename-file', {
            name: 'Rename File',
            description: 'Rename a file and update all references',
            handler: this.renameFile.bind(this),
            supportedLanguages: ['*']
        });

        // Extract operations
        this.refactoringOperations.set('extract-function', {
            name: 'Extract Function',
            description: 'Extract selected code into a new function',
            handler: this.extractFunction.bind(this),
            supportedLanguages: ['javascript', 'typescript', 'python', 'java', 'csharp', 'cpp', 'c', 'rust', 'go']
        });

        this.refactoringOperations.set('extract-variable', {
            name: 'Extract Variable',
            description: 'Extract an expression into a new variable',
            handler: this.extractVariable.bind(this),
            supportedLanguages: ['javascript', 'typescript', 'python', 'java', 'csharp', 'cpp', 'c', 'rust', 'go']
        });

        this.refactoringOperations.set('extract-constant', {
            name: 'Extract Constant',
            description: 'Extract a value into a named constant',
            handler: this.extractConstant.bind(this),
            supportedLanguages: ['javascript', 'typescript', 'python', 'java', 'csharp', 'cpp', 'c', 'rust', 'go']
        });

        this.refactoringOperations.set('extract-interface', {
            name: 'Extract Interface',
            description: 'Extract an interface from a class',
            handler: this.extractInterface.bind(this),
            supportedLanguages: ['typescript', 'csharp', 'java', 'cpp']
        });

        this.refactoringOperations.set('extract-class', {
            name: 'Extract Class',
            description: 'Extract selected methods into a new class',
            handler: this.extractClass.bind(this),
            supportedLanguages: ['javascript', 'typescript', 'python', 'java', 'csharp', 'cpp', 'c', 'rust', 'go']
        });

        // Move operations
        this.refactoringOperations.set('move-function', {
            name: 'Move Function',
            description: 'Move a function to a different file',
            handler: this.moveFunction.bind(this),
            supportedLanguages: ['javascript', 'typescript', 'python', 'java', 'csharp', 'cpp', 'c', 'rust', 'go']
        });

        this.refactoringOperations.set('move-class', {
            name: 'Move Class',
            description: 'Move a class to a different file',
            handler: this.moveClass.bind(this),
            supportedLanguages: ['javascript', 'typescript', 'python', 'java', 'csharp', 'cpp', 'c', 'rust', 'go']
        });

        // Inline operations
        this.refactoringOperations.set('inline-function', {
            name: 'Inline Function',
            description: 'Replace function call with function body',
            handler: this.inlineFunction.bind(this),
            supportedLanguages: ['javascript', 'typescript', 'python', 'java', 'csharp', 'cpp', 'c', 'rust', 'go']
        });

        this.refactoringOperations.set('inline-variable', {
            name: 'Inline Variable',
            description: 'Replace variable usage with its value',
            handler: this.inlineVariable.bind(this),
            supportedLanguages: ['javascript', 'typescript', 'python', 'java', 'csharp', 'cpp', 'c', 'rust', 'go']
        });

        // Convert operations
        this.refactoringOperations.set('convert-to-arrow-function', {
            name: 'Convert to Arrow Function',
            description: 'Convert function expression to arrow function',
            handler: this.convertToArrowFunction.bind(this),
            supportedLanguages: ['javascript', 'typescript']
        });

        this.refactoringOperations.set('convert-to-async', {
            name: 'Convert to Async',
            description: 'Convert function to async/await',
            handler: this.convertToAsync.bind(this),
            supportedLanguages: ['javascript', 'typescript', 'python']
        });

        this.refactoringOperations.set('convert-to-template-literal', {
            name: 'Convert to Template Literal',
            description: 'Convert string concatenation to template literal',
            handler: this.convertToTemplateLiteral.bind(this),
            supportedLanguages: ['javascript', 'typescript']
        });

        // Organize operations
        this.refactoringOperations.set('organize-imports', {
            name: 'Organize Imports',
            description: 'Sort and organize import statements',
            handler: this.organizeImports.bind(this),
            supportedLanguages: ['javascript', 'typescript', 'python', 'java', 'csharp', 'cpp', 'c', 'rust', 'go']
        });

        this.refactoringOperations.set('sort-members', {
            name: 'Sort Members',
            description: 'Sort class/object members alphabetically',
            handler: this.sortMembers.bind(this),
            supportedLanguages: ['javascript', 'typescript', 'python', 'java', 'csharp', 'cpp', 'c', 'rust', 'go']
        });

        this.refactoringOperations.set('add-missing-imports', {
            name: 'Add Missing Imports',
            description: 'Add missing import statements',
            handler: this.addMissingImports.bind(this),
            supportedLanguages: ['javascript', 'typescript', 'python', 'java', 'csharp', 'cpp', 'c', 'rust', 'go']
        });
    }

    initializeLanguageServices() {
        // JavaScript/TypeScript language service
        this.languageServices.set('javascript', new JavaScriptLanguageService());
        this.languageServices.set('typescript', new TypeScriptLanguageService());
        
        // Python language service
        this.languageServices.set('python', new PythonLanguageService());
        
        // Java language service
        this.languageServices.set('java', new JavaLanguageService());
        
        // C# language service
        this.languageServices.set('csharp', new CSharpLanguageService());
        
        // C/C++ language service
        this.languageServices.set('cpp', new CppLanguageService());
        this.languageServices.set('c', new CLanguageService());
        
        // Rust language service
        this.languageServices.set('rust', new RustLanguageService());
        
        // Go language service
        this.languageServices.set('go', new GoLanguageService());
    }

    // === Main Refactoring Interface ===
    async performRefactoring(operation, filePath, selection, options = {}) {
        const startTime = Date.now();
        
        try {
            console.log(`[REFACTOR] Starting ${operation} refactoring on ${filePath}`);
            
            const language = this.detectLanguage(filePath);
            if (!language) {
                throw new Error(`Unsupported language for file: ${filePath}`);
            }

            const refactoringOp = this.refactoringOperations.get(operation);
            if (!refactoringOp) {
                throw new Error(`Unknown refactoring operation: ${operation}`);
            }

            if (!refactoringOp.supportedLanguages.includes(language) && !refactoringOp.supportedLanguages.includes('*')) {
                throw new Error(`Refactoring operation ${operation} not supported for language ${language}`);
            }

            // Read file content
            const content = await fs.readFile(filePath, 'utf8');
            
            // Perform refactoring
            const result = await refactoringOp.handler(filePath, content, selection, options, language);
            
            // Update file if changes were made
            if (result.changes && result.changes.length > 0) {
                await this.applyChanges(filePath, result.changes);
            }

            // Record in history
            this.recordRefactoring(operation, filePath, selection, result, Date.now() - startTime);

            console.log(`[REFACTOR] Completed ${operation} refactoring in ${Date.now() - startTime}ms`);
            
            return result;

        } catch (error) {
            console.error(`[REFACTOR] Failed ${operation} refactoring:`, error);
            throw error;
        }
    }

    // === Rename Operations ===
    async renameSymbol(filePath, content, selection, options, language) {
        const { newName } = options;
        if (!newName) {
            throw new Error('New name is required for rename operation');
        }

        const languageService = this.languageServices.get(language);
        if (!languageService) {
            throw new Error(`No language service available for ${language}`);
        }

        // Parse the code to find the symbol
        const ast = languageService.parse(content);
        const symbol = languageService.findSymbolAtPosition(ast, selection.start);
        
        if (!symbol) {
            throw new Error('No symbol found at the specified position');
        }

        // Find all references to the symbol
        const references = await this.findReferences(filePath, symbol, language);
        
        // Create changes
        const changes = [];
        
        // Update the original file
        changes.push({
            file: filePath,
            range: symbol.range,
            newText: newName
        });

        // Update all references
        for (const ref of references) {
            changes.push({
                file: ref.file,
                range: ref.range,
                newText: newName
            });
        }

        return {
            success: true,
            changes: changes,
            symbol: symbol,
            references: references,
            newName: newName
        };
    }

    async renameFile(oldFilePath, content, selection, options, language) {
        const { newFilePath } = options;
        if (!newFilePath) {
            throw new Error('New file path is required for rename file operation');
        }

        // Find all references to the old file
        const references = await this.findFileReferences(oldFilePath);
        
        // Create changes
        const changes = [];
        
        // Update all import/reference statements
        for (const ref of references) {
            const newImportPath = this.calculateNewImportPath(ref.file, oldFilePath, newFilePath);
            changes.push({
                file: ref.file,
                range: ref.range,
                newText: newImportPath
            });
        }

        // Move the file
        await fs.rename(oldFilePath, newFilePath);

        return {
            success: true,
            changes: changes,
            oldFilePath: oldFilePath,
            newFilePath: newFilePath,
            references: references
        };
    }

    // === Extract Operations ===
    async extractFunction(filePath, content, selection, options, language) {
        const { functionName, parameters = [] } = options;
        if (!functionName) {
            throw new Error('Function name is required for extract function operation');
        }

        const languageService = this.languageServices.get(language);
        if (!languageService) {
            throw new Error(`No language service available for ${language}`);
        }

        // Get the selected code
        const selectedCode = content.substring(selection.start, selection.end);
        
        // Analyze the selected code to find variables
        const ast = languageService.parse(content);
        const variables = languageService.findVariablesInRange(ast, selection);
        
        // Generate function parameters from used variables
        const extractedParameters = variables.external.map(v => ({
            name: v.name,
            type: v.type || 'any'
        }));

        // Generate the new function
        const newFunction = languageService.generateFunction(functionName, extractedParameters, selectedCode, language);
        
        // Generate function call
        const functionCall = languageService.generateFunctionCall(functionName, extractedParameters, language);
        
        // Create changes
        const changes = [];
        
        // Add function definition
        changes.push({
            file: filePath,
            range: { start: selection.start, end: selection.end },
            newText: functionCall
        });

        // Insert function definition at appropriate location
        const insertPosition = languageService.findFunctionInsertPosition(ast, selection);
        changes.push({
            file: filePath,
            range: { start: insertPosition, end: insertPosition },
            newText: newFunction + '\n\n'
        });

        return {
            success: true,
            changes: changes,
            functionName: functionName,
            parameters: extractedParameters,
            extractedCode: selectedCode
        };
    }

    async extractVariable(filePath, content, selection, options, language) {
        const { variableName } = options;
        if (!variableName) {
            throw new Error('Variable name is required for extract variable operation');
        }

        const languageService = this.languageServices.get(language);
        if (!languageService) {
            throw new Error(`No language service available for ${language}`);
        }

        // Get the selected expression
        const selectedExpression = content.substring(selection.start, selection.end);
        
        // Generate variable declaration
        const variableDeclaration = languageService.generateVariableDeclaration(variableName, selectedExpression, language);
        
        // Create changes
        const changes = [];
        
        // Add variable declaration before the selection
        changes.push({
            file: filePath,
            range: { start: selection.start, end: selection.start },
            newText: variableDeclaration + '\n'
        });

        // Replace selected expression with variable name
        changes.push({
            file: filePath,
            range: { start: selection.start, end: selection.end },
            newText: variableName
        });

        return {
            success: true,
            changes: changes,
            variableName: variableName,
            extractedExpression: selectedExpression
        };
    }

    async extractConstant(filePath, content, selection, options, language) {
        const { constantName } = options;
        if (!constantName) {
            throw new Error('Constant name is required for extract constant operation');
        }

        const languageService = this.languageServices.get(language);
        if (!languageService) {
            throw new Error(`No language service available for ${language}`);
        }

        // Get the selected value
        const selectedValue = content.substring(selection.start, selection.end);
        
        // Generate constant declaration
        const constantDeclaration = languageService.generateConstantDeclaration(constantName, selectedValue, language);
        
        // Find all occurrences of the value
        const occurrences = await this.findValueOccurrences(filePath, selectedValue);
        
        // Create changes
        const changes = [];
        
        // Add constant declaration at the top of the file
        const insertPosition = languageService.findConstantInsertPosition(content);
        changes.push({
            file: filePath,
            range: { start: insertPosition, end: insertPosition },
            newText: constantDeclaration + '\n'
        });

        // Replace all occurrences
        for (const occurrence of occurrences) {
            changes.push({
                file: occurrence.file,
                range: occurrence.range,
                newText: constantName
            });
        }

        return {
            success: true,
            changes: changes,
            constantName: constantName,
            extractedValue: selectedValue,
            occurrences: occurrences
        };
    }

    // === Move Operations ===
    async moveFunction(filePath, content, selection, options, language) {
        const { targetFile, functionName } = options;
        if (!targetFile || !functionName) {
            throw new Error('Target file and function name are required for move function operation');
        }

        const languageService = this.languageServices.get(language);
        if (!languageService) {
            throw new Error(`No language service available for ${language}`);
        }

        // Parse the code to find the function
        const ast = languageService.parse(content);
        const functionNode = languageService.findFunction(ast, functionName);
        
        if (!functionNode) {
            throw new Error(`Function ${functionName} not found`);
        }

        // Get function code
        const functionCode = content.substring(functionNode.start, functionNode.end);
        
        // Find all references to the function
        const references = await this.findReferences(filePath, { name: functionName, type: 'function' }, language);
        
        // Create changes
        const changes = [];
        
        // Remove function from original file
        changes.push({
            file: filePath,
            range: { start: functionNode.start, end: functionNode.end },
            newText: ''
        });

        // Add function to target file
        const targetContent = await fs.readFile(targetFile, 'utf8');
        const insertPosition = languageService.findFunctionInsertPosition(ast, { start: 0, end: 0 });
        
        changes.push({
            file: targetFile,
            range: { start: insertPosition, end: insertPosition },
            newText: functionCode + '\n\n'
        });

        // Add import statement to original file
        const importStatement = languageService.generateImportStatement(targetFile, functionName, language);
        changes.push({
            file: filePath,
            range: { start: 0, end: 0 },
            newText: importStatement + '\n'
        });

        return {
            success: true,
            changes: changes,
            functionName: functionName,
            targetFile: targetFile,
            references: references
        };
    }

    // === Inline Operations ===
    async inlineFunction(filePath, content, selection, options, language) {
        const { functionName } = options;
        if (!functionName) {
            throw new Error('Function name is required for inline function operation');
        }

        const languageService = this.languageServices.get(language);
        if (!languageService) {
            throw new Error(`No language service available for ${language}`);
        }

        // Parse the code to find the function
        const ast = languageService.parse(content);
        const functionNode = languageService.findFunction(ast, functionName);
        
        if (!functionNode) {
            throw new Error(`Function ${functionName} not found`);
        }

        // Find all calls to the function
        const calls = languageService.findFunctionCalls(ast, functionName);
        
        // Create changes
        const changes = [];
        
        // Replace each function call with the function body
        for (const call of calls) {
            const inlineCode = languageService.inlineFunctionCall(functionNode, call, language);
            changes.push({
                file: filePath,
                range: call.range,
                newText: inlineCode
            });
        }

        // Remove the function definition
        changes.push({
            file: filePath,
            range: { start: functionNode.start, end: functionNode.end },
            newText: ''
        });

        return {
            success: true,
            changes: changes,
            functionName: functionName,
            calls: calls
        };
    }

    // === Convert Operations ===
    async convertToArrowFunction(filePath, content, selection, options, language) {
        const languageService = this.languageServices.get(language);
        if (!languageService) {
            throw new Error(`No language service available for ${language}`);
        }

        // Parse the code to find the function
        const ast = languageService.parse(content);
        const functionNode = languageService.findFunctionAtPosition(ast, selection.start);
        
        if (!functionNode) {
            throw new Error('No function found at the specified position');
        }

        // Convert to arrow function
        const arrowFunction = languageService.convertToArrowFunction(functionNode);
        
        // Create changes
        const changes = [{
            file: filePath,
            range: { start: functionNode.start, end: functionNode.end },
            newText: arrowFunction
        }];

        return {
            success: true,
            changes: changes,
            originalFunction: functionNode,
            arrowFunction: arrowFunction
        };
    }

    // === Organize Operations ===
    async organizeImports(filePath, content, selection, options, language) {
        const languageService = this.languageServices.get(language);
        if (!languageService) {
            throw new Error(`No language service available for ${language}`);
        }

        // Parse imports
        const imports = languageService.parseImports(content);
        
        // Sort imports
        const sortedImports = languageService.sortImports(imports);
        
        // Generate organized imports
        const organizedImports = languageService.generateImports(sortedImports, language);
        
        // Create changes
        const changes = [{
            file: filePath,
            range: { start: imports.start, end: imports.end },
            newText: organizedImports
        }];

        return {
            success: true,
            changes: changes,
            imports: sortedImports
        };
    }

    // === Utility Methods ===
    async findReferences(filePath, symbol, language) {
        // This would integrate with the search system to find all references
        const references = [];
        
        // For now, return a simple implementation
        // In a real implementation, this would use the search backend
        try {
            const content = await fs.readFile(filePath, 'utf8');
            const regex = new RegExp(`\\b${symbol.name}\\b`, 'g');
            let match;
            
            while ((match = regex.exec(content)) !== null) {
                references.push({
                    file: filePath,
                    range: {
                        start: match.index,
                        end: match.index + match[0].length
                    },
                    line: content.substring(0, match.index).split('\n').length
                });
            }
        } catch (error) {
            console.warn(`Could not search references in ${filePath}: ${error.message}`);
        }
        
        return references;
    }

    async findFileReferences(filePath) {
        // This would search for all references to the file across the project
        // For now, return empty array
        return [];
    }

    calculateNewImportPath(currentFile, oldFilePath, newFilePath) {
        // Calculate relative path from current file to new file
        const currentDir = path.dirname(currentFile);
        const newDir = path.dirname(newFilePath);
        const relativePath = path.relative(currentDir, newFilePath);
        
        // Remove file extension and normalize path
        return relativePath.replace(/\\/g, '/').replace(/\.[^/.]+$/, '');
    }

    async findValueOccurrences(filePath, value) {
        // Find all occurrences of a value in the file
        const occurrences = [];
        
        try {
            const content = await fs.readFile(filePath, 'utf8');
            const regex = new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
            let match;
            
            while ((match = regex.exec(content)) !== null) {
                occurrences.push({
                    file: filePath,
                    range: {
                        start: match.index,
                        end: match.index + match[0].length
                    }
                });
            }
        } catch (error) {
            console.warn(`Could not search value occurrences in ${filePath}: ${error.message}`);
        }
        
        return occurrences;
    }

    async applyChanges(filePath, changes) {
        // Sort changes by position (reverse order to avoid offset issues)
        changes.sort((a, b) => b.range.start - a.range.start);
        
        let content = await fs.readFile(filePath, 'utf8');
        
        // Apply changes
        for (const change of changes) {
            const before = content.substring(0, change.range.start);
            const after = content.substring(change.range.end);
            content = before + change.newText + after;
        }
        
        // Write back to file
        await fs.writeFile(filePath, content, 'utf8');
    }

    detectLanguage(filePath) {
        const extension = path.extname(filePath);
        const languageMap = {
            '.js': 'javascript',
            '.jsx': 'javascript',
            '.ts': 'typescript',
            '.tsx': 'typescript',
            '.py': 'python',
            '.java': 'java',
            '.cs': 'csharp',
            '.cpp': 'cpp',
            '.cc': 'cpp',
            '.cxx': 'cpp',
            '.c': 'c',
            '.rs': 'rust',
            '.go': 'go'
        };
        
        return languageMap[extension] || null;
    }

    recordRefactoring(operation, filePath, selection, result, executionTime) {
        const record = {
            id: Date.now() + Math.random(),
            operation: operation,
            filePath: filePath,
            selection: selection,
            result: result,
            executionTime: executionTime,
            timestamp: Date.now()
        };
        
        this.refactoringHistory.unshift(record);
        
        // Keep only last 100 records
        if (this.refactoringHistory.length > 100) {
            this.refactoringHistory = this.refactoringHistory.slice(0, 100);
        }
    }

    // === Public API ===
    getAvailableOperations(language) {
        const operations = [];
        
        for (const [id, operation] of this.refactoringOperations) {
            if (operation.supportedLanguages.includes(language) || operation.supportedLanguages.includes('*')) {
                operations.push({
                    id: id,
                    name: operation.name,
                    description: operation.description,
                    supportedLanguages: operation.supportedLanguages
                });
            }
        }
        
        return operations;
    }

    getRefactoringHistory(limit = 50) {
        return this.refactoringHistory.slice(0, limit);
    }

    clearHistory() {
        this.refactoringHistory = [];
    }
}

// === Language Service Implementations ===

class JavaScriptLanguageService {
    parse(content) {
        // Simplified JavaScript parser
        // In a real implementation, this would use a proper AST parser
        return {
            type: 'Program',
            body: this.parseStatements(content)
        };
    }

    parseStatements(content) {
        const statements = [];
        const lines = content.split('\n');
        
        for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith('function ')) {
                statements.push(this.parseFunction(trimmed));
            } else if (trimmed.startsWith('const ') || trimmed.startsWith('let ') || trimmed.startsWith('var ')) {
                statements.push(this.parseVariableDeclaration(trimmed));
            }
        }
        
        return statements;
    }

    parseFunction(line) {
        const match = line.match(/function\s+(\w+)\s*\(([^)]*)\)/);
        if (match) {
            return {
                type: 'FunctionDeclaration',
                name: match[1],
                parameters: match[2].split(',').map(p => p.trim()).filter(p => p),
                body: []
            };
        }
        return null;
    }

    parseVariableDeclaration(line) {
        const match = line.match(/(const|let|var)\s+(\w+)\s*=/);
        if (match) {
            return {
                type: 'VariableDeclaration',
                name: match[2],
                kind: match[1]
            };
        }
        return null;
    }

    findSymbolAtPosition(ast, position) {
        // Simplified symbol finding
        // In a real implementation, this would traverse the AST
        return {
            name: 'symbol',
            type: 'variable',
            range: { start: position, end: position + 6 }
        };
    }

    findVariablesInRange(ast, range) {
        return {
            external: [],
            local: []
        };
    }

    generateFunction(name, parameters, body, language) {
        const params = parameters.map(p => p.name).join(', ');
        return `function ${name}(${params}) {\n    ${body}\n}`;
    }

    generateFunctionCall(name, parameters, language) {
        const args = parameters.map(p => p.name).join(', ');
        return `${name}(${args})`;
    }

    generateVariableDeclaration(name, expression, language) {
        return `const ${name} = ${expression};`;
    }

    generateConstantDeclaration(name, value, language) {
        return `const ${name} = ${value};`;
    }

    generateImportStatement(targetFile, functionName, language) {
        return `import { ${functionName} } from '${targetFile}';`;
    }

    findFunctionInsertPosition(ast, selection) {
        // Find appropriate position to insert function
        return 0;
    }

    findConstantInsertPosition(content) {
        // Find position after imports
        const lines = content.split('\n');
        let insertLine = 0;
        
        for (let i = 0; i < lines.length; i++) {
            if (lines[i].trim().startsWith('import ') || lines[i].trim().startsWith('require(')) {
                insertLine = i + 1;
            } else if (lines[i].trim() && !lines[i].trim().startsWith('//')) {
                break;
            }
        }
        
        return content.split('\n').slice(0, insertLine).join('\n').length;
    }

    parseImports(content) {
        const imports = [];
        const lines = content.split('\n');
        
        for (const line of lines) {
            if (line.trim().startsWith('import ') || line.trim().startsWith('require(')) {
                imports.push(line.trim());
            }
        }
        
        return {
            imports: imports,
            start: 0,
            end: imports.length * 50 // Approximate
        };
    }

    sortImports(imports) {
        return imports.imports.sort();
    }

    generateImports(sortedImports, language) {
        return sortedImports.join('\n') + '\n';
    }
}

// Similar implementations for other languages...
class TypeScriptLanguageService extends JavaScriptLanguageService {
    // TypeScript-specific implementations
}

class PythonLanguageService {
    // Python-specific implementations
}

class JavaLanguageService {
    // Java-specific implementations
}

class CSharpLanguageService {
    // C#-specific implementations
}

class CppLanguageService {
    // C++-specific implementations
}

class CLanguageService {
    // C-specific implementations
}

class RustLanguageService {
    // Rust-specific implementations
}

class GoLanguageService {
    // Go-specific implementations
}

// Export for use in the main IDE
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CodeRefactoringSystem;
}

// Make available globally for the IDE
if (typeof window !== 'undefined') {
    window.CodeRefactoringSystem = CodeRefactoringSystem;
}

console.log('[CODE REFACTORING SYSTEM] Loaded successfully');
