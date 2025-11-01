// Validate the new template literal syntax
let files = {};

function loadFiles() {
    files = {
        "index.html": `<!DOCTYPE html>
<html>
<head>
    <title>My App</title>
</head>
<body>
    <h1>Hello World!</h1>
    <script src="script.js"></script>
</body>
</html>`,
        "hello.py": `#!/usr/bin/env python3

def main():
    print("Hello from Python!")

if __name__ == "__main__":
    main()`,
        "hello.js": `console.log('Hello from JavaScript!');

function greet(name) {
    return \`Hello, \${name}!\`;
}`,
        "styles.css": `body {
    font-family: Arial, sans-serif;
    margin: 0;
    padding: 20px;
    background-color: #f0f0f0;
}

h1 {
    color: #333;
    text-align: center;
}`,
        "README.md": `# My App

This is my awesome application!`
    };
    console.log(`[SECURE-IDE] Loaded ${Object.keys(files).length} files`);
    return true;
}

// Test the function
try {
    loadFiles();
    console.log("✅ Syntax validation passed!");
    console.log("Files loaded:", Object.keys(files));
} catch (error) {
    console.error("❌ Syntax error:", error.message);
}
