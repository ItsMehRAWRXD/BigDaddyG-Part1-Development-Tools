/**
 * Project Templates System
 * Quick project scaffolding with templates
 */

class ProjectTemplates {
    constructor() {
        this.templates = [];
        this.init();
    }

    init() {
        console.log('[ProjectTemplates] Initializing project templates...');
        this.loadTemplates();
    }

    loadTemplates() {
        this.templates = [
            {
                id: 'web-html',
                name: 'HTML5 Web Project',
                description: 'Basic HTML5, CSS, and JavaScript website',
                category: 'Web',
                files: {
                    'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Web Project</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <h1>Welcome to Your Project!</h1>
    <script src="script.js"></script>
</body>
</html>`,
                    'styles.css': `* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    line-height: 1.6;
    color: #333;
    padding: 20px;
}

h1 {
    color: #007acc;
}`,
                    'script.js': `// Your JavaScript code here
console.log('Project initialized!');

document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded');
});`
                }
            },
            {
                id: 'web-react',
                name: 'React App',
                description: 'React application with modern setup',
                category: 'Web',
                files: {
                    'package.json': `{
  "name": "my-react-app",
  "version": "1.0.0",
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  }
}`,
                    'src/App.jsx': `import React from 'react';
import './App.css';

function App() {
  return (
    <div className="App">
      <h1>Welcome to React!</h1>
    </div>
  );
}

export default App;`,
                    'src/App.css': `.App {
  text-align: center;
  padding: 20px;
}

h1 {
  color: #61dafb;
}`,
                    'src/index.jsx': `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);`,
                    'public/index.html': `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>React App</title>
</head>
<body>
    <div id="root"></div>
</body>
</html>`
                }
            },
            {
                id: 'node-express',
                name: 'Node.js Express Server',
                description: 'Express.js REST API server',
                category: 'Backend',
                files: {
                    'package.json': `{
  "name": "express-server",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5"
  }
}`,
                    'server.js': `const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.json({ message: 'Welcome to the API!' });
});

app.get('/api/health', (req, res) => {
    res.json({ status: 'OK' });
});

app.listen(PORT, () => {
    console.log(\`Server running on port \${PORT}\`);
});`,
                    '.env.example': `PORT=3000
NODE_ENV=development`,
                    'README.md': `# Express Server

## Setup
\`\`\`bash
npm install
npm start
\`\`\``
                }
            },
            {
                id: 'python-flask',
                name: 'Python Flask API',
                description: 'Flask REST API with Python',
                category: 'Backend',
                files: {
                    'app.py': `from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route('/')
def home():
    return jsonify({'message': 'Welcome to Flask API!'})

@app.route('/api/health')
def health():
    return jsonify({'status': 'OK'})

if __name__ == '__main__':
    app.run(debug=True, port=5000)`,
                    'requirements.txt': `Flask==2.3.0
flask-cors==4.0.0`,
                    'README.md': `# Flask API

## Setup
\`\`\`bash
pip install -r requirements.txt
python app.py
\`\`\``
                }
            },
            {
                id: 'powershell-module',
                name: 'PowerShell Module',
                description: 'PowerShell module template',
                category: 'PowerShell',
                files: {
                    'MyModule.psm1': `# MyModule
# PowerShell module

function Get-MyData {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory=$true)]
        [string]$Name
    )
    
    Write-Output "Hello, $Name!"
}

Export-ModuleMember -Function Get-MyData`,
                    'MyModule.psd1': `@{
    ModuleVersion = '1.0.0'
    GUID = '12345678-1234-1234-1234-123456789012'
    Author = 'Your Name'
    Description = 'My PowerShell Module'
    PowerShellVersion = '5.1'
    FunctionsToExport = @('Get-MyData')
}`,
                    'README.md': `# MyModule

## Installation
\`\`\`powershell
Import-Module .\\MyModule.psm1
Get-MyData -Name "World"
\`\`\``
                }
            }
        ];

        console.log(`[ProjectTemplates] Loaded ${this.templates.length} templates`);
    }

    showTemplateSelector() {
        const modal = document.createElement('div');
        modal.className = 'template-selector-modal';
        modal.id = 'templateSelectorModal';
        modal.innerHTML = `
            <div class="template-modal-overlay"></div>
            <div class="template-modal-content">
                <div class="template-header">
                    <h2>New Project from Template</h2>
                    <button class="template-close" onclick="window.projectTemplates.closeSelector()">×</button>
                </div>
                <div class="template-body">
                    <div class="template-search">
                        <input type="text" id="templateSearch" placeholder="Search templates..." onkeyup="window.projectTemplates.filterTemplates()" />
                    </div>
                    <div class="template-list" id="templateList"></div>
                </div>
            </div>

            <style>
                .template-selector-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    z-index: 10000;
                }

                .template-modal-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.8);
                }

                .template-modal-content {
                    position: absolute;
                    top: 10%;
                    left: 15%;
                    right: 15%;
                    bottom: 10%;
                    background: #1e1e1e;
                    border: 1px solid #454545;
                    border-radius: 4px;
                    display: flex;
                    flex-direction: column;
                }

                .template-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 16px;
                    background: #252526;
                    border-bottom: 1px solid #3c3c3c;
                }

                .template-header h2 {
                    margin: 0;
                    color: #ccc;
                    font-size: 16px;
                }

                .template-close {
                    background: none;
                    border: none;
                    color: #ccc;
                    font-size: 24px;
                    cursor: pointer;
                    padding: 0;
                    width: 30px;
                    height: 30px;
                }

                .template-close:hover {
                    background: #3c3c3c;
                    border-radius: 3px;
                }

                .template-body {
                    flex: 1;
                    overflow: auto;
                    padding: 20px;
                }

                .template-search {
                    margin-bottom: 20px;
                }

                .template-search input {
                    width: 100%;
                    padding: 10px 16px;
                    background: #3c3c3c;
                    border: 1px solid #555;
                    border-radius: 4px;
                    color: #d4d4d4;
                    font-size: 14px;
                }

                .template-list {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
                    gap: 16px;
                }

                .template-card {
                    background: #252526;
                    border: 1px solid #3c3c3c;
                    border-radius: 4px;
                    padding: 20px;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .template-card:hover {
                    border-color: #007acc;
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0, 122, 204, 0.2);
                }

                .template-category {
                    display: inline-block;
                    padding: 4px 8px;
                    background: #0e639c;
                    color: #fff;
                    border-radius: 3px;
                    font-size: 11px;
                    margin-bottom: 12px;
                }

                .template-name {
                    font-size: 16px;
                    font-weight: 600;
                    color: #d4d4d4;
                    margin-bottom: 8px;
                }

                .template-description {
                    font-size: 13px;
                    color: #858585;
                    line-height: 1.4;
                }
            </style>
        `;

        document.body.appendChild(modal);
        this.renderTemplates();

        modal.querySelector('.template-modal-overlay').addEventListener('click', () => {
            this.closeSelector();
        });
    }

    renderTemplates(filter = '') {
        const listDiv = document.getElementById('templateList');
        if (!listDiv) return;

        const filtered = this.templates.filter(t => 
            !filter || 
            t.name.toLowerCase().includes(filter.toLowerCase()) ||
            t.description.toLowerCase().includes(filter.toLowerCase()) ||
            t.category.toLowerCase().includes(filter.toLowerCase())
        );

        listDiv.innerHTML = filtered.map(template => `
            <div class="template-card" onclick="window.projectTemplates.selectTemplate('${template.id}')">
                <div class="template-category">${template.category}</div>
                <div class="template-name">${template.name}</div>
                <div class="template-description">${template.description}</div>
            </div>
        `).join('');
    }

    filterTemplates() {
        const search = document.getElementById('templateSearch');
        if (search) {
            this.renderTemplates(search.value);
        }
    }

    selectTemplate(id) {
        const template = this.templates.find(t => t.id === id);
        if (!template) return;

        this.closeSelector();
        this.createProjectFromTemplate(template);
    }

    async createProjectFromTemplate(template) {
        // Ask for project location
        const projectPath = prompt(`Enter project folder path:\n(e.g., D:\\Projects\\MyNewProject)`);
        if (!projectPath) return;

        try {
            // Create project directory
            if (window.electronAPI && window.electronAPI.createDirectory) {
                const result = await window.electronAPI.createDirectory(projectPath);
                if (!result.success) {
                    throw new Error(result.error || 'Failed to create directory');
                }
            }

            // Create all files
            for (const [filePath, content] of Object.entries(template.files)) {
                const fullPath = `${projectPath}\\${filePath.replace(/\//g, '\\\\')}`;
                
                // Create subdirectories if needed
                const dirPath = fullPath.substring(0, fullPath.lastIndexOf('\\'));
                if (dirPath !== projectPath) {
                    if (window.electronAPI && window.electronAPI.createDirectory) {
                        await window.electronAPI.createDirectory(dirPath);
                    }
                }

                // Write file
                if (window.electronAPI && window.electronAPI.writeFile) {
                    await window.electronAPI.writeFile(fullPath, content);
                }
            }

            // Open project
            if (window.multiRootWorkspace) {
                await window.multiRootWorkspace.addWorkspace(projectPath);
            }

            if (window.errorHandler) {
                window.errorHandler.showSuccess(`Project created: ${template.name}`);
            }

            console.log(`[ProjectTemplates] Created project from template: ${template.id}`);

        } catch (error) {
            console.error('[ProjectTemplates] Error creating project:', error);
            if (window.errorHandler) {
                window.errorHandler.showError(`Failed to create project: ${error.message}`);
            }
        }
    }

    closeSelector() {
        const modal = document.getElementById('templateSelectorModal');
        if (modal) {
            modal.remove();
        }
    }
}

// Create global instance
window.projectTemplates = new ProjectTemplates();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ProjectTemplates;
}

console.log('[ProjectTemplates] Project templates system ready');

