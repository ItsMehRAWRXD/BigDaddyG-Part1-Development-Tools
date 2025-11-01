/**
 * Refactoring Tools for MyCopilot-IDE
 * Essential refactoring capabilities for code improvement
 */

class RefactoringTools {
    constructor() {
        this.history = [];
        this.maxHistorySize = 50;
    }

    // Extract method from selected code
    extract = {
        method: (code, startLine, endLine, methodName, parameters = []) => {
            const lines = code.split('\n');
            const selectedCode = lines.slice(startLine - 1, endLine).join('\n');
            const indent = this.getIndentation(selectedCode);
            
            // Generate method signature
            const paramStr = parameters.join(', ');
            const methodSignature = `${indent}function ${methodName}(${paramStr}) {\n`;
            const methodBody = selectedCode.split('\n').map(line => 
                line.replace(new RegExp(`^${indent}`), indent + '    ')
            ).join('\n');
            const methodEnd = `\n${indent}}`;
            
            const newMethod = methodSignature + methodBody + methodEnd;
            
            // Replace selected code with method call
            const methodCall = `${indent}${methodName}(${paramStr});`;
            const newLines = [...lines];
            newLines.splice(startLine - 1, endLine - startLine + 1, methodCall);
            
            // Add method definition at end of class/function
            const insertPosition = this.findMethodInsertPosition(lines);
            newLines.splice(insertPosition, 0, '', newMethod);
            
            return {
                success: true,
                newCode: newLines.join('\n'),
                extractedMethod: newMethod,
                methodCall: methodCall
            };
        },

        variable: (code, startLine, endLine, variableName) => {
            const lines = code.split('\n');
            const selectedCode = lines.slice(startLine - 1, endLine).join('\n');
            const indent = this.getIndentation(selectedCode);
            
            const variableDeclaration = `${indent}const ${variableName} = ${selectedCode.trim()};`;
            const newLines = [...lines];
            
            // Replace selected code with variable name
            newLines.splice(startLine - 1, endLine - startLine + 1, `${indent}${variableName}`);
            
            // Add variable declaration before the usage
            newLines.splice(startLine - 1, 0, variableDeclaration);
            
            return {
                success: true,
                newCode: newLines.join('\n'),
                variableDeclaration: variableDeclaration
            };
        }
    };

    // Rename symbol across codebase
    rename = (code, oldName, newName, options = {}) => {
        const { caseSensitive = true, wholeWord = true } = options;
        
        let regex;
        if (wholeWord) {
            regex = caseSensitive 
                ? new RegExp(`\\b${oldName}\\b`, 'g')
                : new RegExp(`\\b${oldName}\\b`, 'gi');
        } else {
            regex = caseSensitive 
                ? new RegExp(oldName, 'g')
                : new RegExp(oldName, 'gi');
        }
        
        const newCode = code.replace(regex, newName);
        const matches = [...code.matchAll(regex)];
        
        return {
            success: true,
            newCode: newCode,
            oldName: oldName,
            newName: newName,
            matchesFound: matches.length,
            replacements: matches.map(match => ({
                line: code.substring(0, match.index).split('\n').length,
                column: match.index - code.lastIndexOf('\n', match.index),
                text: match[0]
            }))
        };
    };

    // Inline variable usage
    inline = {
        variable: (code, variableName) => {
            const lines = code.split('\n');
            const newLines = [];
            let variableValue = null;
            
            for (let i = 0; i < lines.length; i++) {
                const line = lines[i];
                const declarationMatch = line.match(new RegExp(`(const|let|var)\\s+${variableName}\\s*=\\s*(.+);?`));
                
                if (declarationMatch) {
                    variableValue = declarationMatch[2].trim();
                    // Skip this line (remove variable declaration)
                    continue;
                } else {
                    // Replace variable usage with its value
                    const newLine = line.replace(new RegExp(`\\b${variableName}\\b`, 'g'), variableValue || variableName);
                    newLines.push(newLine);
                }
            }
            
            return {
                success: true,
                newCode: newLines.join('\n'),
                variableName: variableName,
                variableValue: variableValue
            };
        }
    };

    // Move method to different location
    move = {
        method: (code, methodName, targetClass = null, options = {}) => {
            const lines = code.split('\n');
            const methodLines = this.findMethodLines(lines, methodName);
            
            if (!methodLines) {
                return { success: false, error: `Method ${methodName} not found` };
            }
            
            const methodCode = lines.slice(methodLines.start, methodLines.end + 1);
            
            // Remove method from original location
            const newLines = [...lines];
            newLines.splice(methodLines.start, methodLines.end - methodLines.start + 1);
            
            // Add method to target location
            const insertPosition = targetClass 
                ? this.findClassInsertPosition(newLines, targetClass)
                : newLines.length;
            
            newLines.splice(insertPosition, 0, '', ...methodCode);
            
            return {
                success: true,
                newCode: newLines.join('\n'),
                methodName: methodName,
                targetClass: targetClass
            };
        }
    };

    // Safe delete - prevents deletion of used symbols
    safeDelete = (code, symbolName) => {
        const usageCount = this.countSymbolUsage(code, symbolName);
        
        if (usageCount > 1) {
            return {
                success: false,
                error: `Cannot delete ${symbolName}: used ${usageCount} times`,
                usageCount: usageCount
            };
        }
        
        // Safe to delete
        const newCode = this.removeSymbolDeclaration(code, symbolName);
        
        return {
            success: true,
            newCode: newCode,
            symbolName: symbolName,
            deleted: true
        };
    };

    // Undo last refactoring
    undo = () => {
        if (this.history.length === 0) {
            return { success: false, error: 'No changes to undo' };
        }
        
        const lastChange = this.history.pop();
        
        return {
            success: true,
            restoredCode: lastChange.originalCode,
            change: lastChange
        };
    };

    // Add change to history
    addToHistory = (change) => {
        this.history.push({
            ...change,
            timestamp: Date.now()
        });
        
        if (this.history.length > this.maxHistorySize) {
            this.history.shift();
        }
    };

    // Utility methods
    getIndentation = (code) => {
        const match = code.match(/^(\s*)/);
        return match ? match[1] : '';
    };

    findMethodLines = (lines, methodName) => {
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            if (line.includes(`function ${methodName}`) || line.includes(`${methodName}(`)) {
                let endLine = i;
                
                // Find method end
                let braceCount = 0;
                let inMethod = false;
                
                for (let j = i; j < lines.length; j++) {
                    const currentLine = lines[j];
                    
                    if (currentLine.includes('{')) {
                        braceCount++;
                        inMethod = true;
                    }
                    if (currentLine.includes('}')) {
                        braceCount--;
                    }
                    
                    if (inMethod && braceCount === 0) {
                        endLine = j;
                        break;
                    }
                }
                
                return { start: i, end: endLine };
            }
        }
        return null;
    };

    findMethodInsertPosition = (lines) => {
        // Find end of class or function
        let lastBrace = -1;
        for (let i = lines.length - 1; i >= 0; i--) {
            if (lines[i].trim() === '}') {
                lastBrace = i;
                break;
            }
        }
        return lastBrace >= 0 ? lastBrace : lines.length;
    };

    findClassInsertPosition = (lines, className) => {
        for (let i = 0; i < lines.length; i++) {
            if (lines[i].includes(`class ${className}`)) {
                // Find end of class
                let braceCount = 0;
                let inClass = false;
                
                for (let j = i; j < lines.length; j++) {
                    const line = lines[j];
                    
                    if (line.includes('{')) {
                        braceCount++;
                        inClass = true;
                    }
                    if (line.includes('}')) {
                        braceCount--;
                    }
                    
                    if (inClass && braceCount === 0) {
                        return j;
                    }
                }
                break;
            }
        }
        return lines.length;
    };

    countSymbolUsage = (code, symbolName) => {
        const regex = new RegExp(`\\b${symbolName}\\b`, 'g');
        return (code.match(regex) || []).length;
    };

    removeSymbolDeclaration = (code, symbolName) => {
        const lines = code.split('\n');
        const newLines = [];
        
        for (const line of lines) {
            if (!line.match(new RegExp(`(const|let|var|function)\\s+${symbolName}\\b`))) {
                newLines.push(line);
            }
        }
        
        return newLines.join('\n');
    };
}

// Create global instance
const refactor = new RefactoringTools();

// Export for use in the main IDE
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { RefactoringTools, refactor };
}

// Make available globally for the IDE
if (typeof window !== 'undefined') {
    window.RefactoringTools = RefactoringTools;
    window.refactor = refactor;
}

console.log('[REFACTORING TOOLS] Loaded successfully');
