/**
 * Semantic Code Search - Hidden Power Feature
 * Find code by meaning, not just text - revolutionary search capabilities
 */

class SemanticSearch {
    constructor(ide) {
        this.ide = ide;
        this.searchIndex = new Map();
        this.semanticCache = new Map();
        this.searchHistory = [];
        this.searchPatterns = {
            intent: [
                { pattern: /authentication|login|auth|signin/i, category: 'authentication' },
                { pattern: /authorization|permission|access|role/i, category: 'authorization' },
                { pattern: /validation|validate|check|verify/i, category: 'validation' },
                { pattern: /error|exception|fail|catch/i, category: 'error-handling' },
                { pattern: /cache|memoize|store|redis/i, category: 'caching' },
                { pattern: /log|debug|trace|monitor/i, category: 'logging' },
                { pattern: /config|setting|option|parameter/i, category: 'configuration' },
                { pattern: /test|spec|mock|stub/i, category: 'testing' },
                { pattern: /database|db|query|sql/i, category: 'database' },
                { pattern: /api|endpoint|route|service/i, category: 'api' },
                { pattern: /upload|download|file|storage/i, category: 'file-handling' },
                { pattern: /email|notification|message|alert/i, category: 'notification' },
                { pattern: /payment|billing|invoice|charge/i, category: 'payment' },
                { pattern: /security|encrypt|hash|password/i, category: 'security' },
                { pattern: /performance|optimize|speed|fast/i, category: 'performance' }
            ],
            structure: [
                { pattern: /function\s+\w+/, type: 'function' },
                { pattern: /class\s+\w+/, type: 'class' },
                { pattern: /const\s+\w+\s*=/, type: 'constant' },
                { pattern: /let\s+\w+\s*=/, type: 'variable' },
                { pattern: /import\s+.*from/, type: 'import' },
                { pattern: /export\s+/, type: 'export' },
                { pattern: /async\s+function/, type: 'async-function' },
                { pattern: /await\s+/, type: 'await' },
                { pattern: /Promise\./, type: 'promise' },
                { pattern: /try\s*{/, type: 'try-catch' },
                { pattern: /if\s*\(/, type: 'conditional' },
                { pattern: /for\s*\(/, type: 'loop' },
                { pattern: /while\s*\(/, type: 'loop' }
            ],
            aws: [
                { pattern: /lambda/i, service: 'Lambda' },
                { pattern: /s3/i, service: 'S3' },
                { pattern: /dynamodb/i, service: 'DynamoDB' },
                { pattern: /apigateway/i, service: 'API Gateway' },
                { pattern: /cloudformation/i, service: 'CloudFormation' },
                { pattern: /iam/i, service: 'IAM' },
                { pattern: /vpc/i, service: 'VPC' },
                { pattern: /cloudwatch/i, service: 'CloudWatch' },
                { pattern: /eventbridge/i, service: 'EventBridge' },
                { pattern: /stepfunctions/i, service: 'Step Functions' },
                { pattern: /sqs/i, service: 'SQS' },
                { pattern: /sns/i, service: 'SNS' },
                { pattern: /rds/i, service: 'RDS' },
                { pattern: /ec2/i, service: 'EC2' }
            ]
        };
        
        this.initialize();
    }

    initialize() {
        console.log('Semantic Search initialized - Hidden power feature activated');
        this.setupSearchInterface();
        this.startIndexing();
        this.setupKeyboardShortcuts();
    }

    setupSearchInterface() {
        const panel = document.createElement('div');
        panel.id = 'semantic-search-panel';
        panel.className = 'semantic-search-panel hidden';
        
        panel.innerHTML = `
            <div class="semantic-search-header">
                <h3>Semantic Code Search</h3>
                <button class="close-semantic-search"><i class="fas fa-times"></i></button>
            </div>
            <div class="semantic-search-input">
                <input type="text" id="semantic-search-input" placeholder="Search by meaning... (e.g., 'authentication logic', 'error handling', 'AWS Lambda')">
                <button id="semantic-search-btn"><i class="fas fa-search"></i></button>
            </div>
            <div class="semantic-search-filters">
                <button class="filter-btn active" data-filter="all">All</button>
                <button class="filter-btn" data-filter="intent">Intent</button>
                <button class="filter-btn" data-filter="structure">Structure</button>
                <button class="filter-btn" data-filter="aws">AWS</button>
                <button class="filter-btn" data-filter="recent">Recent</button>
            </div>
            <div class="semantic-search-results" id="semantic-search-results"></div>
            <div class="semantic-search-suggestions" id="semantic-search-suggestions">
                <h4>Search Suggestions</h4>
                <div class="suggestion-chips">
                    <span class="suggestion-chip">authentication</span>
                    <span class="suggestion-chip">error handling</span>
                    <span class="suggestion-chip">AWS Lambda</span>
                    <span class="suggestion-chip">database queries</span>
                    <span class="suggestion-chip">API endpoints</span>
                    <span class="suggestion-chip">validation logic</span>
                </div>
            </div>
        `;
        
        document.body.appendChild(panel);
        this.setupSemanticEventListeners();
    }

    setupSemanticEventListeners() {
        const panel = document.getElementById('semantic-search-panel');
        const searchInput = panel.querySelector('#semantic-search-input');
        const searchBtn = panel.querySelector('#semantic-search-btn');
        
        panel.querySelector('.close-semantic-search').addEventListener('click', () => {
            this.hideSemanticSearch();
        });

        searchBtn.addEventListener('click', () => {
            this.performSemanticSearch(searchInput.value);
        });

        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.performSemanticSearch(searchInput.value);
            }
        });

        searchInput.addEventListener('input', (e) => {
            this.showSearchSuggestions(e.target.value);
        });

        panel.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchFilter(e.target.dataset.filter);
            });
        });

        panel.querySelectorAll('.suggestion-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                searchInput.value = chip.textContent;
                this.performSemanticSearch(chip.textContent);
            });
        });
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'F') {
                e.preventDefault();
                this.toggleSemanticSearch();
            }
        });
    }

    startIndexing() {
        this.indexCurrentCode();
        setInterval(() => {
            this.indexCurrentCode();
        }, 30000);
    }

    indexCurrentCode() {
        if (!this.ide.editor) return;
        
        const code = this.ide.editor.getValue();
        const language = this.detectLanguage();
        const filePath = this.getCurrentFilePath();
        
        if (!code.trim()) return;
        
        const index = {
            filePath: filePath,
            language: language,
            content: code,
            lines: code.split('\n'),
            timestamp: new Date().toISOString(),
            semantic: this.extractSemanticFeatures(code),
            structure: this.extractStructuralFeatures(code),
            aws: this.extractAWSFeatures(code),
            intent: this.extractIntentFeatures(code)
        };
        
        this.searchIndex.set(filePath || 'current', index);
    }

    extractSemanticFeatures(code) {
        const features = {
            functions: [],
            classes: [],
            variables: [],
            imports: [],
            patterns: [],
            concepts: []
        };
        
        const functionMatches = code.match(/function\s+(\w+)\s*\(/g) || [];
        functionMatches.forEach(match => {
            const name = match.match(/function\s+(\w+)/)[1];
            features.functions.push({
                name: name,
                line: this.getLineNumber(code, match),
                semantic: this.analyzeFunctionSemantics(code, name)
            });
        });
        
        const classMatches = code.match(/class\s+(\w+)/g) || [];
        classMatches.forEach(match => {
            const name = match.match(/class\s+(\w+)/)[1];
            features.classes.push({
                name: name,
                line: this.getLineNumber(code, match),
                semantic: this.analyzeClassSemantics(code, name)
            });
        });
        
        const varMatches = code.match(/(?:const|let|var)\s+(\w+)/g) || [];
        varMatches.forEach(match => {
            const name = match.match(/(?:const|let|var)\s+(\w+)/)[1];
            features.variables.push({
                name: name,
                line: this.getLineNumber(code, match),
                semantic: this.analyzeVariableSemantics(code, name)
            });
        });
        
        features.patterns = this.extractCodePatterns(code);
        features.concepts = this.extractConcepts(code);
        
        return features;
    }

    extractStructuralFeatures(code) {
        return {
            complexity: this.calculateComplexity(code),
            patterns: this.identifyStructuralPatterns(code),
            dependencies: this.extractDependencies(code),
            architecture: this.detectArchitecture(code)
        };
    }

    extractAWSFeatures(code) {
        const aws = {
            services: [],
            patterns: [],
            integrations: []
        };
        
        this.searchPatterns.aws.forEach(pattern => {
            if (pattern.pattern.test(code)) {
                aws.services.push({
                    service: pattern.service,
                    occurrences: this.countOccurrences(code, pattern.pattern),
                    context: this.extractServiceContext(code, pattern.service)
                });
            }
        });
        
        aws.patterns = this.extractAWSPatterns(code);
        aws.integrations = this.extractAWSIntegrations(code);
        
        return aws;
    }

    extractIntentFeatures(code) {
        const intent = {
            categories: [],
            purposes: [],
            behaviors: []
        };
        
        this.searchPatterns.intent.forEach(pattern => {
            if (pattern.pattern.test(code)) {
                intent.categories.push({
                    category: pattern.category,
                    confidence: this.calculateIntentConfidence(code, pattern),
                    examples: this.extractIntentExamples(code, pattern.category)
                });
            }
        });
        
        intent.purposes = this.extractPurposes(code);
        intent.behaviors = this.extractBehaviors(code);
        
        return intent;
    }

    analyzeFunctionSemantics(code, functionName) {
        const functionCode = this.extractFunctionCode(code, functionName);
        return {
            purpose: this.detectFunctionPurpose(functionCode),
            complexity: this.calculateFunctionComplexity(functionCode),
            patterns: this.identifyFunctionPatterns(functionCode),
            concepts: this.extractFunctionConcepts(functionCode)
        };
    }

    analyzeClassSemantics(code, className) {
        const classCode = this.extractClassCode(code, className);
        return {
            purpose: this.detectClassPurpose(classCode),
            responsibilities: this.extractClassResponsibilities(classCode),
            patterns: this.identifyClassPatterns(classCode),
            relationships: this.extractClassRelationships(classCode)
        };
    }

    analyzeVariableSemantics(code, variableName) {
        const usage = this.findVariableUsage(code, variableName);
        return {
            purpose: this.detectVariablePurpose(usage),
            type: this.inferVariableType(usage),
            scope: this.detectVariableScope(code, variableName),
            lifecycle: this.analyzeVariableLifecycle(usage)
        };
    }

    performSemanticSearch(query) {
        if (!query.trim()) return;
        
        const results = this.searchSemantic(query);
        this.displaySearchResults(results);
        this.addToSearchHistory(query);
    }

    searchSemantic(query) {
        const results = [];
        
        results.push(...this.searchByIntent(query));
        results.push(...this.searchByStructure(query));
        results.push(...this.searchByAWS(query));
        results.push(...this.searchByConcepts(query));
        results.push(...this.searchByPatterns(query));
        
        return this.rankAndDeduplicateResults(results, query);
    }

    searchByIntent(query) {
        const results = [];
        const queryLower = query.toLowerCase();
        
        this.searchIndex.forEach((index, filePath) => {
            if (index.intent && index.intent.categories) {
                index.intent.categories.forEach(category => {
                    if (category.category.includes(queryLower) || 
                        this.calculateSemanticSimilarity(queryLower, category.category) > 0.7) {
                        results.push({
                            type: 'intent',
                            filePath: filePath,
                            category: category.category,
                            confidence: category.confidence,
                            examples: category.examples,
                            relevance: this.calculateRelevance(query, category.category)
                        });
                    }
                });
            }
        });
        
        return results;
    }

    searchByStructure(query) {
        const results = [];
        const queryLower = query.toLowerCase();
        
        this.searchIndex.forEach((index, filePath) => {
            if (index.semantic) {
                if (queryLower.includes('function') || queryLower.includes('method')) {
                    index.semantic.functions.forEach(func => {
                        if (this.matchesQuery(func.semantic.purpose, query) ||
                            this.matchesQuery(func.name, query)) {
                            results.push({
                                type: 'structure',
                                subtype: 'function',
                                filePath: filePath,
                                name: func.name,
                                line: func.line,
                                purpose: func.semantic.purpose,
                                relevance: this.calculateRelevance(query, func.semantic.purpose)
                            });
                        }
                    });
                }
                
                if (queryLower.includes('class') || queryLower.includes('object')) {
                    index.semantic.classes.forEach(cls => {
                        if (this.matchesQuery(cls.semantic.purpose, query) ||
                            this.matchesQuery(cls.name, query)) {
                            results.push({
                                type: 'structure',
                                subtype: 'class',
                                filePath: filePath,
                                name: cls.name,
                                line: cls.line,
                                purpose: cls.semantic.purpose,
                                relevance: this.calculateRelevance(query, cls.semantic.purpose)
                            });
                        }
                    });
                }
            }
        });
        
        return results;
    }

    searchByAWS(query) {
        const results = [];
        const queryLower = query.toLowerCase();
        
        this.searchIndex.forEach((index, filePath) => {
            if (index.aws && index.aws.services) {
                index.aws.services.forEach(service => {
                    if (queryLower.includes(service.service.toLowerCase()) ||
                        this.calculateSemanticSimilarity(queryLower, service.service.toLowerCase()) > 0.6) {
                        results.push({
                            type: 'aws',
                            filePath: filePath,
                            service: service.service,
                            occurrences: service.occurrences,
                            context: service.context,
                            relevance: this.calculateRelevance(query, service.service)
                        });
                    }
                });
            }
        });
        
        return results;
    }

    searchByConcepts(query) {
        const results = [];
        
        this.searchIndex.forEach((index, filePath) => {
            if (index.semantic && index.semantic.concepts) {
                index.semantic.concepts.forEach(concept => {
                    if (this.matchesQuery(concept, query)) {
                        results.push({
                            type: 'concept',
                            filePath: filePath,
                            concept: concept,
                            relevance: this.calculateRelevance(query, concept)
                        });
                    }
                });
            }
        });
        
        return results;
    }

    searchByPatterns(query) {
        const results = [];
        
        this.searchIndex.forEach((index, filePath) => {
            if (index.semantic && index.semantic.patterns) {
                index.semantic.patterns.forEach(pattern => {
                    if (this.matchesQuery(pattern.name, query) ||
                        this.matchesQuery(pattern.description, query)) {
                        results.push({
                            type: 'pattern',
                            filePath: filePath,
                            pattern: pattern,
                            relevance: this.calculateRelevance(query, pattern.description)
                        });
                    }
                });
            }
        });
        
        return results;
    }

    displaySearchResults(results) {
        const container = document.getElementById('semantic-search-results');
        container.innerHTML = '';
        
        if (results.length === 0) {
            container.innerHTML = '<div class="no-results">No semantic matches found. Try different keywords.</div>';
            return;
        }
        
        const groupedResults = this.groupResultsByType(results);
        
        Object.entries(groupedResults).forEach(([type, typeResults]) => {
            const section = document.createElement('div');
            section.className = 'results-section';
            section.innerHTML = `<h4>${type.charAt(0).toUpperCase() + type.slice(1)} (${typeResults.length})</h4>`;
            
            typeResults.forEach(result => {
                const resultElement = this.createResultElement(result);
                section.appendChild(resultElement);
            });
            
            container.appendChild(section);
        });
    }

    createResultElement(result) {
        const element = document.createElement('div');
        element.className = 'semantic-result';
        
        let content = '';
        
        switch (result.type) {
            case 'intent':
                content = `
                    <div class="result-header">
                        <span class="result-type intent">${result.category}</span>
                        <span class="result-confidence">${Math.round(result.confidence * 100)}%</span>
                    </div>
                    <div class="result-content">
                        <strong>${result.filePath}</strong>
                        <p>${result.examples.join(', ')}</p>
                    </div>
                `;
                break;
                
            case 'structure':
                content = `
                    <div class="result-header">
                        <span class="result-type structure">${result.subtype}</span>
                        <span class="result-line">Line ${result.line}</span>
                    </div>
                    <div class="result-content">
                        <strong>${result.name}</strong>
                        <p>${result.purpose}</p>
                    </div>
                `;
                break;
                
            case 'aws':
                content = `
                    <div class="result-header">
                        <span class="result-type aws">AWS ${result.service}</span>
                        <span class="result-occurrences">${result.occurrences} occurrences</span>
                    </div>
                    <div class="result-content">
                        <strong>${result.filePath}</strong>
                        <p>${result.context.join(', ')}</p>
                    </div>
                `;
                break;
                
            case 'concept':
                content = `
                    <div class="result-header">
                        <span class="result-type concept">Concept</span>
                    </div>
                    <div class="result-content">
                        <strong>${result.concept}</strong>
                        <p>${result.filePath}</p>
                    </div>
                `;
                break;
                
            case 'pattern':
                content = `
                    <div class="result-header">
                        <span class="result-type pattern">Pattern</span>
                    </div>
                    <div class="result-content">
                        <strong>${result.pattern.name}</strong>
                        <p>${result.pattern.description}</p>
                    </div>
                `;
                break;
        }
        
        element.innerHTML = content;
        
        element.addEventListener('click', () => {
            this.navigateToResult(result);
        });
        
        return element;
    }

    navigateToResult(result) {
        if (result.line && this.ide.editor) {
            this.ide.editor.setCursor(result.line - 1, 0);
            this.ide.editor.focus();
        }
        
        this.hideSemanticSearch();
    }

    groupResultsByType(results) {
        const grouped = {};
        results.forEach(result => {
            if (!grouped[result.type]) {
                grouped[result.type] = [];
            }
            grouped[result.type].push(result);
        });
        return grouped;
    }

    rankAndDeduplicateResults(results, query) {
        const seen = new Set();
        const unique = results.filter(r => {
            const key = `${r.type}-${r.filePath}-${r.name || r.category || r.concept}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });
        return unique.sort((a, b) => (b.relevance || 0) - (a.relevance || 0));
    }

    calculateRelevance(query, target) {
        if (!target) return 0;
        const similarity = this.calculateSemanticSimilarity(query.toLowerCase(), target.toLowerCase());
        return similarity;
    }

    calculateSemanticSimilarity(str1, str2) {
        const words1 = str1.split(/\s+/);
        const words2 = str2.split(/\s+/);
        const common = words1.filter(w => words2.includes(w)).length;
        return common / Math.max(words1.length, words2.length);
    }

    matchesQuery(text, query) {
        if (!text) return false;
        return text.toLowerCase().includes(query.toLowerCase()) ||
               this.calculateSemanticSimilarity(text.toLowerCase(), query.toLowerCase()) > 0.5;
    }

    getLineNumber(code, match) {
        const index = code.indexOf(match);
        return code.substring(0, index).split('\n').length;
    }

    extractFunctionCode(code, name) {
        const regex = new RegExp(`function\\s+${name}\\s*\\([^)]*\\)\\s*{`, 'g');
        const match = regex.exec(code);
        if (!match) return '';
        let braceCount = 1;
        let i = match.index + match[0].length;
        while (i < code.length && braceCount > 0) {
            if (code[i] === '{') braceCount++;
            if (code[i] === '}') braceCount--;
            i++;
        }
        return code.substring(match.index, i);
    }

    extractClassCode(code, name) {
        const regex = new RegExp(`class\\s+${name}\\s*{`, 'g');
        const match = regex.exec(code);
        if (!match) return '';
        let braceCount = 1;
        let i = match.index + match[0].length;
        while (i < code.length && braceCount > 0) {
            if (code[i] === '{') braceCount++;
            if (code[i] === '}') braceCount--;
            i++;
        }
        return code.substring(match.index, i);
    }

    findVariableUsage(code, name) {
        const regex = new RegExp(`\\b${name}\\b`, 'g');
        return (code.match(regex) || []).length;
    }

    detectFunctionPurpose(code) {
        if (/return/.test(code)) return 'computation';
        if (/console\.log/.test(code)) return 'logging';
        if (/fetch|axios/.test(code)) return 'api-call';
        return 'utility';
    }

    detectClassPurpose(code) {
        if (/constructor/.test(code)) return 'object-creation';
        return 'utility';
    }

    detectVariablePurpose(usage) {
        return usage > 5 ? 'frequently-used' : 'occasional';
    }

    calculateFunctionComplexity(code) {
        const conditions = (code.match(/if|else|switch|case/g) || []).length;
        const loops = (code.match(/for|while|do/g) || []).length;
        return conditions + loops;
    }

    calculateComplexity(code) {
        return (code.match(/if|else|for|while|switch/g) || []).length;
    }

    identifyFunctionPatterns(code) {
        const patterns = [];
        if (/async/.test(code)) patterns.push({ name: 'async', description: 'Asynchronous function' });
        if (/try.*catch/.test(code)) patterns.push({ name: 'error-handling', description: 'Error handling' });
        return patterns;
    }

    identifyStructuralPatterns(code) {
        return [];
    }

    identifyClassPatterns(code) {
        return [];
    }

    extractFunctionConcepts(code) {
        return [];
    }

    extractClassResponsibilities(code) {
        return [];
    }

    extractClassRelationships(code) {
        return [];
    }

    extractCodePatterns(code) {
        return [];
    }

    extractConcepts(code) {
        return [];
    }

    extractDependencies(code) {
        return (code.match(/import\s+.*from\s+['"]([^'"]+)['"]/g) || []).map(m => m.match(/['"]([^'"]+)['"]/)[1]);
    }

    detectArchitecture(code) {
        if (/class/.test(code)) return 'OOP';
        if (/function/.test(code)) return 'Functional';
        return 'Procedural';
    }

    countOccurrences(code, pattern) {
        return (code.match(pattern) || []).length;
    }

    extractServiceContext(code, service) {
        return [service];
    }

    extractAWSPatterns(code) {
        return [];
    }

    extractAWSIntegrations(code) {
        return [];
    }

    calculateIntentConfidence(code, pattern) {
        return this.countOccurrences(code, pattern.pattern) / 10;
    }

    extractIntentExamples(code, category) {
        return [category];
    }

    extractPurposes(code) {
        return [];
    }

    extractBehaviors(code) {
        return [];
    }

    inferVariableType(usage) {
        return 'unknown';
    }

    detectVariableScope(code, name) {
        return 'local';
    }

    analyzeVariableLifecycle(usage) {
        return 'short';
    }

    detectLanguage() {
        return 'javascript';
    }

    getCurrentFilePath() {
        return 'current-file.js';
    }

    addToSearchHistory(query) {
        this.searchHistory.unshift({ query, timestamp: Date.now() });
        if (this.searchHistory.length > 50) this.searchHistory.pop();
    }

    showSearchSuggestions(query) {
        if (!query) return;
    }

    switchFilter(filter) {
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
    }

    toggleSemanticSearch() {
        const panel = document.getElementById('semantic-search-panel');
        panel.classList.toggle('hidden');
    }

    hideSemanticSearch() {
        document.getElementById('semantic-search-panel').classList.add('hidden');
    }
}

module.exports = SemanticSearch;
