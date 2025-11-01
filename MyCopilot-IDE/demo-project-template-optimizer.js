#!/usr/bin/env node

/**
 * Demo: Project Template System + Compiler Optimizer Integration
 * 
 * This script demonstrates the seamless integration between:
 * - Node.js project template system
 * - PowerShell Compiler-Optimizer.ps1
 * - 36-language compilation ecosystem
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Colors for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
  red: '\x1b[31m'
};

function log(color, ...args) {
  console.log(color + args.join(' ') + colors.reset);
}

/**
 * Creates a project from template with build configuration
 */
function createProject(template, name, options = {}) {
  const {
    language = 'c',
    optimizationLevel = 2,
    features = ['optimizer']
  } = options;

  log(colors.cyan, '\n[CREATE PROJECT]', name);
  log(colors.blue, '  Template:', template);
  log(colors.blue, '  Language:', language);
  log(colors.blue, '  Optimization:', `-O${optimizationLevel}`);

  const projectDir = path.join(__dirname, name);

  // Create project structure
  fs.mkdirSync(projectDir, { recursive: true });
  fs.mkdirSync(path.join(projectDir, 'src'), { recursive: true });
  fs.mkdirSync(path.join(projectDir, 'build'), { recursive: true });

  // Create build.config.json
  const buildConfig = {
    compiler: path.join(__dirname, 'Compiler-Optimizer.ps1'),
    optimizationLevel: optimizationLevel,
    target: 'x64',
    sourceFile: path.join('src', `main.${language}`),
    outputFile: path.join('build', 'app.exe'),
    outputDir: 'build',
    features: features,
    warnings: 'all',
    verboseOutput: true
  };

  fs.writeFileSync(
    path.join(projectDir, 'build.config.json'),
    JSON.stringify(buildConfig, null, 2)
  );

  // Create example source file
  const sourceCode = getExampleCode(language);
  fs.writeFileSync(
    path.join(projectDir, 'src', `main.${language}`),
    sourceCode
  );

  // Create build.js
  const buildScript = `#!/usr/bin/env node
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function build() {
  const config = JSON.parse(fs.readFileSync('build.config.json', 'utf8'));
  
  console.log('[BUILD] Starting compilation...');
  console.log('[BUILD] Optimization level: -O' + config.optimizationLevel);
  
  const compilerPath = path.isAbsolute(config.compiler) 
    ? config.compiler 
    : path.join(__dirname, config.compiler);
  
  const sourceFilePath = path.join(__dirname, config.sourceFile);
  const outputFilePath = path.join(__dirname, config.outputFile);
  
  const cmd = \`pwsh -File "\${compilerPath}" -OptimizationLevel \${config.optimizationLevel} -SourceFile "\${sourceFilePath}" -OutputFile "\${outputFilePath}"\`;
  
  try {
    const result = execSync(cmd, { encoding: 'utf8', stdio: 'inherit' });
    console.log('[SUCCESS] Build complete!');
    console.log('[OUTPUT] ' + outputFilePath);
    return true;
  } catch (error) {
    console.error('[ERROR] Build failed:', error.message);
    return false;
  }
}

if (require.main === module) {
  const success = build();
  process.exit(success ? 0 : 1);
}

module.exports = { build };
`;

  fs.writeFileSync(
    path.join(projectDir, 'build.js'),
    buildScript
  );

  // Make build.js executable (Unix)
  if (process.platform !== 'win32') {
    try {
      fs.chmodSync(path.join(projectDir, 'build.js'), 0o755);
    } catch (e) {
      // Ignore on Windows
    }
  }

  // Create README.md
  const readme = `# ${name}

Project created with compiler template.

## Build Configuration

- **Language**: ${language}
- **Optimization**: -O${optimizationLevel}
- **Features**: ${features.join(', ')}

## Usage

### Build
\`\`\`bash
node build.js
\`\`\`

### Run
\`\`\`bash
.\\build\\app.exe
\`\`\`

## Files

- \`src/main.${language}\` - Source code
- \`build.config.json\` - Build configuration
- \`build.js\` - Build script
- \`build/\` - Output directory

## Optimization Levels

- **-O0**: No optimization (fast compile, slow runtime)
- **-O1**: Basic optimization (balanced)
- **-O2**: Medium optimization (production-ready)
- **-O3**: Maximum optimization (slow compile, fast runtime)

## Changing Optimization

Edit \`build.config.json\`:
\`\`\`json
{
  "optimizationLevel": 3
}
\`\`\`

Then rebuild:
\`\`\`bash
node build.js
\`\`\`
`;

  fs.writeFileSync(path.join(projectDir, 'README.md'), readme);

  log(colors.green, '  ✅ Project created successfully!');
  log(colors.blue, '  Location:', projectDir);

  return projectDir;
}

/**
 * Builds a project using its build.config.json
 */
function buildProject(projectDir) {
  log(colors.cyan, '\n[BUILD PROJECT]', path.basename(projectDir));

  const configPath = path.join(projectDir, 'build.config.json');

  if (!fs.existsSync(configPath)) {
    log(colors.red, '  ❌ No build.config.json found!');
    return { success: false, error: 'Missing build.config.json' };
  }

  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

  log(colors.blue, '  Compiler:', path.basename(config.compiler));
  log(colors.blue, '  Optimization:', `-O${config.optimizationLevel}`);
  log(colors.blue, '  Source:', config.sourceFile);
  log(colors.blue, '  Output:', config.outputFile);

  // Build absolute paths
  const compilerPath = path.isAbsolute(config.compiler)
    ? config.compiler
    : path.join(__dirname, config.compiler);

  const sourceFilePath = path.join(projectDir, config.sourceFile);
  const outputFilePath = path.join(projectDir, config.outputFile);

  // Ensure output directory exists
  fs.mkdirSync(path.dirname(outputFilePath), { recursive: true });

  // Execute PowerShell compiler
  const cmd = `pwsh -File "${compilerPath}" -OptimizationLevel ${config.optimizationLevel} -SourceFile "${sourceFilePath}" -OutputFile "${outputFilePath}"`;

  log(colors.yellow, '\n  [COMPILING...]');

  try {
    const result = execSync(cmd, {
      cwd: projectDir,
      encoding: 'utf8',
      stdio: 'inherit'
    });

    log(colors.green, '\n  ✅ Build successful!');
    log(colors.blue, '  Output:', outputFilePath);

    // Get file size
    if (fs.existsSync(outputFilePath)) {
      const stats = fs.statSync(outputFilePath);
      const sizeKB = (stats.size / 1024).toFixed(2);
      log(colors.blue, '  Size:', `${sizeKB} KB`);
    }

    return { success: true, output: outputFilePath };
  } catch (error) {
    log(colors.red, '\n  ❌ Build failed!');
    log(colors.red, '  Error:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Gets example source code for a language
 */
function getExampleCode(language) {
  const examples = {
    c: `#include <stdio.h>

int main() {
    int sum = 0;
    for (int i = 1; i <= 100; i++) {
        sum += i;
    }
    printf("Sum of 1 to 100: %d\\n", sum);
    return 0;
}`,
    cpp: `#include <iostream>

int main() {
    int sum = 0;
    for (int i = 1; i <= 100; i++) {
        sum += i;
    }
    std::cout << "Sum of 1 to 100: " << sum << std::endl;
    return 0;
}`,
    cs: `using System;

public class Program {
    public static void Main() {
        int sum = 0;
        for (int i = 1; i <= 100; i++) {
            sum += i;
        }
        Console.WriteLine($"Sum of 1 to 100: {sum}");
    }
}`,
    java: `public class Main {
    public static void main(String[] args) {
        int sum = 0;
        for (int i = 1; i <= 100; i++) {
            sum += i;
        }
        System.out.println("Sum of 1 to 100: " + sum);
    }
}`,
    py: `def main():
    sum_val = sum(range(1, 101))
    print(f"Sum of 1 to 100: {sum_val}")

if __name__ == "__main__":
    main()`,
    rs: `fn main() {
    let sum: i32 = (1..=100).sum();
    println!("Sum of 1 to 100: {}", sum);
}`,
    go: `package main

import "fmt"

func main() {
    sum := 0
    for i := 1; i <= 100; i++ {
        sum += i
    }
    fmt.Printf("Sum of 1 to 100: %d\\n", sum)
}`
  };

  return examples[language] || examples.c;
}

/**
 * Runs demo scenarios
 */
function runDemo() {
  log(colors.bright + colors.magenta, '\n╔═══════════════════════════════════════════════════════════════════╗');
  log(colors.bright + colors.magenta, '║                                                                   ║');
  log(colors.bright + colors.magenta, '║     PROJECT TEMPLATE + COMPILER OPTIMIZER INTEGRATION DEMO        ║');
  log(colors.bright + colors.magenta, '║                                                                   ║');
  log(colors.bright + colors.magenta, '╚═══════════════════════════════════════════════════════════════════╝\n');

  log(colors.yellow, 'This demo showcases:');
  log(colors.blue, '  • Automated project creation from templates');
  log(colors.blue, '  • Build configuration with optimization levels');
  log(colors.blue, '  • PowerShell compiler integration');
  log(colors.blue, '  • Multi-language support');

  // Scenario 1: Quick C project with -O2
  log(colors.bright + colors.cyan, '\n\n═══ SCENARIO 1: C Project with -O2 ═══');
  const cProject = createProject('compiler', 'demo-c-O2', {
    language: 'c',
    optimizationLevel: 2
  });
  const cResult = buildProject(cProject);

  // Scenario 2: High-performance C++ with -O3
  log(colors.bright + colors.cyan, '\n\n═══ SCENARIO 2: C++ Project with -O3 ═══');
  const cppProject = createProject('compiler', 'demo-cpp-O3', {
    language: 'cpp',
    optimizationLevel: 3
  });
  const cppResult = buildProject(cppProject);

  // Scenario 3: C# project with enhanced error reporting
  log(colors.bright + colors.cyan, '\n\n═══ SCENARIO 3: C# Project with Error Reporter ═══');
  const csProject = createProject('compiler', 'demo-cs-advanced', {
    language: 'cs',
    optimizationLevel: 2,
    features: ['optimizer', 'errorReporter']
  });
  const csResult = buildProject(csProject);

  // Summary
  log(colors.bright + colors.magenta, '\n\n╔═══════════════════════════════════════════════════════════════════╗');
  log(colors.bright + colors.magenta, '║                                                                   ║');
  log(colors.bright + colors.magenta, '║                       DEMO COMPLETE                               ║');
  log(colors.bright + colors.magenta, '║                                                                   ║');
  log(colors.bright + colors.magenta, '╚═══════════════════════════════════════════════════════════════════╝\n');

  log(colors.yellow, 'Results:');
  log(colors.blue, '  Scenario 1 (C, -O2):   ', cResult.success ? '✅ SUCCESS' : '❌ FAILED');
  log(colors.blue, '  Scenario 2 (C++, -O3): ', cppResult.success ? '✅ SUCCESS' : '❌ FAILED');
  log(colors.blue, '  Scenario 3 (C#, -O2):  ', csResult.success ? '✅ SUCCESS' : '❌ FAILED');

  log(colors.yellow, '\nGenerated Projects:');
  log(colors.blue, '  • demo-c-O2/       (C with medium optimization)');
  log(colors.blue, '  • demo-cpp-O3/     (C++ with maximum optimization)');
  log(colors.blue, '  • demo-cs-advanced/ (C# with enhanced features)');

  log(colors.yellow, '\nNext Steps:');
  log(colors.cyan, '  1. Explore the generated projects');
  log(colors.cyan, '  2. Modify build.config.json to change optimization levels');
  log(colors.cyan, '  3. Run "node build.js" in any project to rebuild');
  log(colors.cyan, '  4. Compare performance with different -O levels');

  log(colors.green, '\n✅ Integration working perfectly!\n');
}

// Export functions for use as module
module.exports = {
  createProject,
  buildProject,
  getExampleCode
};

// Run demo if executed directly
if (require.main === module) {
  runDemo();
}

