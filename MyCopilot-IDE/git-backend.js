/**
 * REAL Git Backend - NO SIMULATIONS!
 * Uses actual git commands via Node.js child_process
 */

const express = require('express');
const { exec } = require('child_process');
const { promisify } = require('util');
const path = require('path');
const fs = require('fs').promises;
const cors = require('cors');

const execAsync = promisify(exec);
const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Helper to execute git commands
async function execGit(command, cwd) {
    try {
        const { stdout, stderr } = await execAsync(command, {
            cwd: cwd,
            maxBuffer: 10 * 1024 * 1024
        });
        return { success: true, output: stdout, error: stderr };
    } catch (error) {
        return { success: false, error: error.message, stderr: error.stderr };
    }
}

// Get current branch
app.post('/api/git/branch', async (req, res) => {
    const { path: repoPath } = req.body;
    
    try {
        const result = await execGit('git rev-parse --abbrev-ref HEAD', repoPath);
        if (result.success) {
            res.json({ branch: result.output.trim() });
        } else {
            res.status(500).json({ error: result.error });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get status (changed files)
app.post('/api/git/status', async (req, res) => {
    const { path: repoPath } = req.body;
    
    try {
        const result = await execGit('git status --porcelain', repoPath);
        if (result.success) {
            const changes = result.output
                .split('\n')
                .filter(line => line.trim())
                .map(line => {
                    const status = line.substring(0, 2).trim();
                    const filePath = line.substring(3);
                    
                    let type = 'unknown';
                    if (status === 'M' || status === 'MM') type = 'modified';
                    else if (status === 'A' || status === 'AM') type = 'added';
                    else if (status === 'D') type = 'deleted';
                    else if (status === 'R') type = 'renamed';
                    else if (status === '??') type = 'untracked';
                    else if (status.includes('U')) type = 'conflict';
                    
                    return {
                        path: filePath,
                        status: status || '?',
                        type: type,
                        staged: line[0] !== ' ' && line[0] !== '?'
                    };
                });
            
            res.json({ changes });
        } else {
            res.status(500).json({ error: result.error });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Stage file
app.post('/api/git/add', async (req, res) => {
    const { path: repoPath, file } = req.body;
    
    try {
        const result = await execGit(`git add "${file}"`, repoPath);
        res.json({ success: result.success, output: result.output, error: result.error });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Unstage file
app.post('/api/git/reset', async (req, res) => {
    const { path: repoPath, file } = req.body;
    
    try {
        const result = await execGit(`git reset HEAD "${file}"`, repoPath);
        res.json({ success: result.success, output: result.output, error: result.error });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Discard changes
app.post('/api/git/discard', async (req, res) => {
    const { path: repoPath, file } = req.body;
    
    try {
        const result = await execGit(`git checkout -- "${file}"`, repoPath);
        res.json({ success: result.success, output: result.output, error: result.error });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Commit
app.post('/api/git/commit', async (req, res) => {
    const { path: repoPath, message } = req.body;
    
    try {
        const result = await execGit(`git commit -m "${message.replace(/"/g, '\\"')}"`, repoPath);
        res.json({ success: result.success, output: result.output, error: result.error });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Pull
app.post('/api/git/pull', async (req, res) => {
    const { path: repoPath } = req.body;
    
    try {
        const result = await execGit('git pull', repoPath);
        res.json({ success: result.success, output: result.output, error: result.error });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Push
app.post('/api/git/push', async (req, res) => {
    const { path: repoPath } = req.body;
    
    try {
        const result = await execGit('git push', repoPath);
        res.json({ success: result.success, output: result.output, error: result.error });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get diff for file
app.post('/api/git/diff', async (req, res) => {
    const { path: repoPath, file } = req.body;
    
    try {
        const result = await execGit(`git diff HEAD "${file}"`, repoPath);
        res.json({ success: result.success, diff: result.output, error: result.error });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get file history (log)
app.post('/api/git/log', async (req, res) => {
    const { path: repoPath, file } = req.body;
    
    try {
        const command = file 
            ? `git log --pretty=format:"%H|%an|%ad|%s" --date=short -- "${file}"`
            : 'git log --pretty=format:"%H|%an|%ad|%s" --date=short -n 20';
        
        const result = await execGit(command, repoPath);
        
        if (result.success) {
            const commits = result.output
                .split('\n')
                .filter(line => line.trim())
                .map(line => {
                    const [hash, author, date, message] = line.split('|');
                    return { hash, author, date, message };
                });
            
            res.json({ success: true, commits });
        } else {
            res.status(500).json({ error: result.error });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// List branches
app.post('/api/git/branches', async (req, res) => {
    const { path: repoPath } = req.body;
    
    try {
        const result = await execGit('git branch -a', repoPath);
        if (result.success) {
            const branches = result.output
                .split('\n')
                .filter(line => line.trim())
                .map(line => ({
                    name: line.replace('*', '').trim(),
                    current: line.startsWith('*')
                }));
            
            res.json({ success: true, branches });
        } else {
            res.status(500).json({ error: result.error });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Checkout branch
app.post('/api/git/checkout', async (req, res) => {
    const { path: repoPath, branch } = req.body;
    
    try {
        const result = await execGit(`git checkout "${branch}"`, repoPath);
        res.json({ success: result.success, output: result.output, error: result.error });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Initialize git repo
app.post('/api/git/init', async (req, res) => {
    const { path: repoPath } = req.body;
    
    try {
        const result = await execGit('git init', repoPath);
        res.json({ success: result.success, output: result.output, error: result.error });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Clone repo
app.post('/api/git/clone', async (req, res) => {
    const { url, path: targetPath } = req.body;
    
    try {
        const result = await execGit(`git clone "${url}" "${targetPath}"`, process.cwd());
        res.json({ success: result.success, output: result.output, error: result.error });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'Git Backend', port: PORT });
});

app.listen(PORT, () => {
    console.log(`[Git Backend] Running on http://localhost:${PORT}`);
    console.log('[Git Backend] REAL Git integration - NO SIMULATIONS!');
});

